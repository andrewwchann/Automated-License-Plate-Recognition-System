from __future__ import annotations

import csv
import zipfile
from datetime import UTC, datetime, timedelta
from io import StringIO
from pathlib import Path
from time import monotonic
from uuid import uuid4

from api.schemas.exports import (
    ExportDownloadResponse,
    ExportJobResponse,
    ExportListResponse,
    ExportRequest,
)
from models.export_job import ExportDatasetLayout, ExportFormat, ExportJob, ExportStatus, ExportType
from repositories.export_repository import ExportRepository
from repositories.record_repository import RecordRepository
from services.audit_service import InMemoryAuditService


class ExportService:
    def __init__(
        self,
        *,
        repository: ExportRepository,
        record_repository: RecordRepository,
        audit_service: InMemoryAuditService,
    ) -> None:
        self._repository = repository
        self._record_repository = record_repository
        self._audit_service = audit_service
        self._export_dir = Path(__file__).resolve().parents[2] / ".data" / "exports"
        self._export_dir.mkdir(parents=True, exist_ok=True)

    def create_export(self, *, requested_by: str, payload: ExportRequest) -> ExportJobResponse:
        rows = self._load_rows(payload.exportType, payload.filters)
        if not rows["events"] and not rows["violations"] and not payload.allowEmptyExport:
            raise ValueError(
                "No records match the selected filters. Confirm empty export to continue."
            )

        dataset_layout = (
            ExportDatasetLayout.SEPARATE_DATASETS
            if payload.exportType == ExportType.BOTH
            else ExportDatasetLayout.SINGLE_DATASET
        )

        job = ExportJob(
            id=str(uuid4()),
            requested_by=requested_by,
            export_type=payload.exportType,
            export_format=payload.format,
            filters_snapshot=payload.filters,
            status=ExportStatus.PROCESSING,
            dataset_layout=dataset_layout,
        )

        total_rows = len(rows["events"]) + len(rows["violations"])
        if total_rows > 5000:
            job.status = ExportStatus.QUEUED
            self._repository.create_job(job)
            return self._to_job_response(job)

        self._repository.create_job(job)
        self._generate_export(job, rows)
        self._audit_service.record(
            action_type="EXPORT_CREATED",
            summary="Export requested",
            metadata={
                "exportId": job.id,
                "exportType": job.export_type.value,
                "format": job.export_format.value,
            },
        )
        return self._to_job_response(job)

    def list_exports(self, *, requested_by: str) -> ExportListResponse:
        self._process_queued_jobs()
        jobs = [
            self._expire_if_needed(job)
            for job in self._repository.list_jobs(requested_by=requested_by)
        ]
        return ExportListResponse(exports=[self._to_job_response(job) for job in jobs])

    def get_export(self, *, export_id: str, requested_by: str) -> ExportJobResponse | None:
        self._process_queued_jobs()
        job = self._repository.get_job(export_id)
        if job is None or job.requested_by != requested_by:
            return None
        job = self._expire_if_needed(job)
        return self._to_job_response(job)

    def get_download(
        self,
        *,
        export_id: str,
        requested_by: str,
        base_url: str,
    ) -> ExportDownloadResponse | None:
        self._process_queued_jobs()
        job = self._repository.get_job(export_id)
        if job is None or job.requested_by != requested_by:
            return None

        job = self._expire_if_needed(job)
        if job.status != ExportStatus.READY or not job.download_token or not job.expires_at:
            raise ValueError("Export is not ready for download")

        return ExportDownloadResponse(
            downloadUrl=(
                f"{base_url.rstrip('/')}/exports/{job.id}/content?token={job.download_token}"
            ),
            expiresAt=job.expires_at.isoformat(),
        )

    def resolve_download_file(
        self,
        *,
        export_id: str,
        token: str,
        requested_by: str,
    ) -> Path | None:
        job = self._repository.get_job(export_id)
        if job is None or job.requested_by != requested_by:
            return None

        job = self._expire_if_needed(job)
        if (
            job.status != ExportStatus.READY
            or not job.result_file_path
            or job.download_token != token
            or job.expires_at is None
            or job.expires_at <= datetime.now(UTC)
        ):
            raise ValueError("Export is not available for download")

        file_path = Path(job.result_file_path)
        if not file_path.exists():
            raise ValueError("Export file is no longer available")
        return file_path

    def _process_queued_jobs(self) -> None:
        for job in self._repository.list_jobs():
            if job.status != ExportStatus.QUEUED:
                continue
            if (datetime.now(UTC) - job.created_at).total_seconds() < 0.5:
                continue
            rows = self._load_rows(job.export_type, job.filters_snapshot)
            self._generate_export(job, rows)

    def _load_rows(
        self,
        export_type: ExportType,
        filters: dict[str, str],
    ) -> dict[str, list[dict[str, str]]]:
        enforcement_records = self._record_repository.list_enforcement_records()
        filtered_records = self._apply_filters(enforcement_records, filters)

        events: list[dict[str, str]] = []
        violations: list[dict[str, str]] = []
        for record in filtered_records:
            row = {
                "id": record.id,
                "recordType": record.record_type,
                "recognizedPlate": record.recognized_plate,
                "normalizedPlate": record.normalized_plate,
                "status": record.status,
                "capturedAt": record.captured_at.isoformat(),
                "confidence": f"{record.confidence:.2f}",
                "location": "REDACTED"
                if record.redaction_applied or record.location is None
                else record.location,
                "jurisdictionId": record.jurisdiction_id or "",
            }
            if record.record_type == "SCAN_EVENT":
                events.append(row)
            else:
                violations.append(row)

        if export_type == ExportType.EVENTS:
            violations = []
        elif export_type == ExportType.VIOLATIONS:
            events = []
        return {"events": events, "violations": violations}

    def _apply_filters(self, records, filters: dict[str, str]):
        status_filter = filters.get("status", "").strip().upper()
        search_filter = filters.get("search", "").strip().upper()

        filtered = records
        if status_filter:
            filtered = [record for record in filtered if record.status.upper() == status_filter]
        if search_filter:
            filtered = [
                record
                for record in filtered
                if search_filter in record.normalized_plate.upper()
                or search_filter in record.recognized_plate.upper()
            ]
        return filtered

    def _generate_export(self, job: ExportJob, rows: dict[str, list[dict[str, str]]]) -> None:
        started = monotonic()
        try:
            if job.export_type == ExportType.BOTH:
                path = self._write_both(job, rows)
            elif job.export_type == ExportType.EVENTS:
                path = self._write_single(job, rows["events"], "events")
            else:
                path = self._write_single(job, rows["violations"], "violations")

            if monotonic() - started > 5.0 and job.status != ExportStatus.QUEUED:
                job.status = ExportStatus.QUEUED
                self._repository.save_job(job)
                return

            ready_at = datetime.now(UTC)
            job.status = ExportStatus.READY
            job.result_file_path = str(path)
            job.download_token = uuid4().hex
            job.ready_at = ready_at
            job.expires_at = ready_at + timedelta(hours=24)
            job.failure_reason = None
            self._repository.save_job(job)
        except Exception as error:  # pragma: no cover - defensive
            job.status = ExportStatus.FAILED
            job.failure_reason = str(error)
            self._repository.save_job(job)

    def _write_single(self, job: ExportJob, rows: list[dict[str, str]], dataset: str) -> Path:
        extension = "csv" if job.export_format == ExportFormat.CSV else "xlsx"
        path = self._export_dir / f"{job.id}_{dataset}.{extension}"

        if job.export_format == ExportFormat.CSV:
            self._write_csv(path, rows)
        else:
            self._write_xlsx(path, rows, sheet_name=dataset.title())
        return path

    def _write_both(self, job: ExportJob, rows: dict[str, list[dict[str, str]]]) -> Path:
        if job.export_format == ExportFormat.CSV:
            path = self._export_dir / f"{job.id}_both.zip"
            with zipfile.ZipFile(path, mode="w", compression=zipfile.ZIP_DEFLATED) as archive:
                archive.writestr("events.csv", self._build_csv_content(rows["events"]))
                archive.writestr("violations.csv", self._build_csv_content(rows["violations"]))
            return path

        path = self._export_dir / f"{job.id}_both.xlsx"
        self._write_xlsx(path, rows["events"], sheet_name="Events", first_sheet=True)
        self._write_xlsx(path, rows["violations"], sheet_name="Violations", append=True)
        return path

    def _write_csv(self, path: Path, rows: list[dict[str, str]]) -> None:
        path.write_text(self._build_csv_content(rows), encoding="utf-8")

    def _build_csv_content(self, rows: list[dict[str, str]]) -> str:
        output = StringIO()
        fieldnames = [
            "id",
            "recordType",
            "recognizedPlate",
            "normalizedPlate",
            "status",
            "capturedAt",
            "confidence",
            "location",
            "jurisdictionId",
        ]
        writer = csv.DictWriter(output, fieldnames=fieldnames)
        writer.writeheader()
        for row in rows:
            writer.writerow(row)
        return output.getvalue()

    def _write_xlsx(
        self,
        path: Path,
        rows: list[dict[str, str]],
        *,
        sheet_name: str,
        first_sheet: bool = False,
        append: bool = False,
    ) -> None:
        from openpyxl import Workbook, load_workbook  # type: ignore[import-untyped]

        headers = [
            "id",
            "recordType",
            "recognizedPlate",
            "normalizedPlate",
            "status",
            "capturedAt",
            "confidence",
            "location",
            "jurisdictionId",
        ]

        if append and path.exists():
            workbook = load_workbook(path)
            worksheet = workbook.create_sheet(title=sheet_name)
        else:
            workbook = Workbook()
            worksheet = workbook.active
            worksheet.title = sheet_name
            if not first_sheet and sheet_name != "Sheet":
                worksheet.title = sheet_name

        worksheet.append(headers)
        for row in rows:
            worksheet.append([row.get(header, "") for header in headers])
        workbook.save(path)

    def _expire_if_needed(self, job: ExportJob) -> ExportJob:
        if job.status != ExportStatus.READY or job.expires_at is None:
            return job
        if job.expires_at > datetime.now(UTC):
            return job
        job.status = ExportStatus.EXPIRED
        self._repository.save_job(job)
        return job

    def _to_job_response(self, job: ExportJob) -> ExportJobResponse:
        return ExportJobResponse(
            id=job.id,
            exportType=job.export_type,
            format=job.export_format,
            status=job.status,
            createdAt=job.created_at.isoformat(),
            readyAt=job.ready_at.isoformat() if job.ready_at else None,
            expiresAt=job.expires_at.isoformat() if job.expires_at else None,
            failureReason=job.failure_reason,
            datasetLayout=job.dataset_layout,
        )
