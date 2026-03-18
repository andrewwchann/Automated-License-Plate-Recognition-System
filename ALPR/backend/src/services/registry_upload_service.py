from __future__ import annotations

import csv
from datetime import UTC, datetime
from io import BytesIO, StringIO
from pathlib import Path
from typing import Any
from uuid import uuid4

from api.schemas.registry_upload import (
    RegistryCommitDecision,
    RegistryCommitResultResponse,
    RegistryCommitStatus,
    RegistryUpdateMode,
    RegistryUploadReviewResponse,
    RegistryUploadRowResultResponse,
    RegistryUploadRowStatus,
    RegistryUploadStatus,
)
from lib.upload_aliases import normalize_row_headers
from models.authorized_plate_record import AuthorizedPlateRecord
from models.registry_upload import RegistryUpload
from models.registry_upload_row_result import RegistryUploadRowResult
from models.registry_version import RegistryVersion
from repositories.registry_repository import InMemoryRegistryRepository
from services.plate_normalization_service import PlateNormalizationService


class RegistryUploadService:
    def __init__(
        self,
        repository: InMemoryRegistryRepository,
        normalization_service: PlateNormalizationService | None = None,
    ) -> None:
        self._repository = repository
        self._normalization_service = normalization_service or PlateNormalizationService()

    def reset_state(self) -> None:
        self._repository.reset_state()

    def create_upload(
        self,
        jurisdiction_id: str,
        mode: RegistryUpdateMode,
        source_file_name: str,
        file_bytes: bytes,
        uploaded_by: str,
    ) -> RegistryUploadReviewResponse:
        extension = Path(source_file_name).suffix.lower()
        if extension not in {".csv", ".xlsx"}:
            raise ValueError("Unsupported file type. Use CSV or XLSX.")

        rows = self._read_rows(extension=extension, file_bytes=file_bytes)
        if len(rows) > 10_000:
            raise OverflowError("Upload exceeds 10,000 row limit.")

        upload_id = str(uuid4())
        row_results: list[RegistryUploadRowResult] = []

        for index, row in enumerate(rows, start=1):
            raw_plate = (row.get("plate") or "").strip()
            plate_result = self._normalization_service.normalize_plate(raw_plate)
            normalized_plate = plate_result.normalized_plate
            permit_type = self._optional_value(row.get("permit_type"))
            expiry_date = self._optional_value(row.get("expiry"))
            zone = self._optional_value(row.get("zone") or row.get("lot"))
            notes = self._optional_value(row.get("notes"))
            metadata_validation_error = self._normalization_service.validate_expiry(expiry_date)

            if plate_result.rejection_reason or metadata_validation_error:
                row_results.append(
                    RegistryUploadRowResult(
                        id=str(uuid4()),
                        upload_id=upload_id,
                        row_reference=f"ROW-{index}",
                        raw_plate=raw_plate,
                        normalized_plate=None,
                        status="REJECTED",
                        rejection_reason=plate_result.rejection_reason or metadata_validation_error,
                        normalization_changed=False,
                        metadata_snapshot={
                            "permitType": permit_type,
                            "expiryDate": expiry_date,
                            "zone": zone,
                            "notes": notes,
                        },
                    )
                )
                continue

            normalization_changed = normalized_plate != raw_plate
            row_results.append(
                RegistryUploadRowResult(
                    id=str(uuid4()),
                    upload_id=upload_id,
                    row_reference=f"ROW-{index}",
                    raw_plate=raw_plate,
                    normalized_plate=normalized_plate,
                    status="ACCEPTED",
                    rejection_reason=None,
                    normalization_changed=normalization_changed,
                    normalized_before=raw_plate if normalization_changed else None,
                    normalized_after=normalized_plate if normalization_changed else None,
                    metadata_snapshot={
                        "permitType": permit_type,
                        "expiryDate": expiry_date,
                        "zone": zone,
                        "notes": notes,
                    },
                )
            )

        duplicate_summary = self._resolve_duplicate_rows(row_results)

        accepted_count = sum(1 for result in row_results if result.status == "ACCEPTED")
        rejected_count = len(row_results) - accepted_count

        upload = RegistryUpload(
            id=upload_id,
            jurisdiction_id=jurisdiction_id,
            mode=mode.value,
            status="REVIEW_READY",
            uploaded_by=uploaded_by,
            source_file_name=source_file_name,
            row_count=len(row_results),
            accepted_count=accepted_count,
            rejected_count=rejected_count,
            duplicate_resolution_summary=duplicate_summary,
            row_results=row_results,
            updated_at=datetime.now(UTC),
        )
        self._repository.save_upload(upload)
        return self._to_review_response(upload)

    def get_upload(self, upload_id: str) -> RegistryUploadReviewResponse | None:
        upload = self._repository.get_upload(upload_id)
        if upload is None:
            return None
        return self._to_review_response(upload)

    def commit_upload(
        self,
        upload_id: str,
        decision: RegistryCommitDecision,
        committed_by: str,
    ) -> RegistryCommitResultResponse | None:
        upload = self._repository.get_upload(upload_id)
        if upload is None:
            return None

        if upload.status == "UNKNOWN":
            return RegistryCommitResultResponse(
                decision=decision,
                status=RegistryCommitStatus.UNKNOWN,
                message="Upload is in UNKNOWN status and requires manual recovery",
            )

        if upload.status in {"COMMITTED", "CANCELLED", "FAILED"}:
            return RegistryCommitResultResponse(
                decision=decision,
                status=RegistryCommitStatus.FAILED,
                message="Upload already finalized and cannot be changed again",
            )

        if decision == RegistryCommitDecision.CANCEL:
            upload.status = "CANCELLED"
            upload.updated_at = datetime.now(UTC)
            self._repository.save_upload(upload)
            return RegistryCommitResultResponse(
                decision=decision,
                status=RegistryCommitStatus.CANCELLED,
                message="Upload cancelled",
            )

        accepted_rows = [result for result in upload.row_results if result.status == "ACCEPTED"]
        if not accepted_rows:
            upload.status = "FAILED"
            upload.updated_at = datetime.now(UTC)
            self._repository.save_upload(upload)
            return RegistryCommitResultResponse(
                decision=decision,
                status=RegistryCommitStatus.FAILED,
                message="No accepted rows to commit",
            )

        version = RegistryVersion(
            id=str(uuid4()),
            jurisdiction_id=upload.jurisdiction_id,
            version_label=f"v{datetime.now(UTC).strftime('%Y%m%d%H%M%S')}",
            committed_by=committed_by,
            committed_at=datetime.now(UTC),
            source_upload_id=upload.id,
            status="ACTIVE",
        )
        self._repository.save_version(version)

        records = [
            AuthorizedPlateRecord(
                id=str(uuid4()),
                jurisdiction_id=upload.jurisdiction_id,
                normalized_plate=result.normalized_plate or "",
                permit_type=result.metadata_snapshot.get("permitType"),
                expiry_date=result.metadata_snapshot.get("expiryDate"),
                zone=result.metadata_snapshot.get("zone"),
                notes=result.metadata_snapshot.get("notes"),
                source_version_id=version.id,
            )
            for result in accepted_rows
        ]

        if upload.mode == RegistryUpdateMode.REPLACE.value:
            self._repository.set_records(upload.jurisdiction_id, records)
        else:
            self._repository.upsert_records(upload.jurisdiction_id, records)

        upload.status = "COMMITTED"
        upload.updated_at = datetime.now(UTC)
        self._repository.save_upload(upload)

        return RegistryCommitResultResponse(
            decision=decision,
            status=RegistryCommitStatus.COMMITTED,
            registryVersionId=version.id,
            message="Commit completed",
        )

    def _read_rows(self, extension: str, file_bytes: bytes) -> list[dict[str, str]]:
        if extension == ".csv":
            text = file_bytes.decode("utf-8")
            reader = csv.DictReader(StringIO(text))
            return [normalize_row_headers(row) for row in reader]

        from openpyxl import load_workbook  # type: ignore[import-untyped]

        workbook = load_workbook(BytesIO(file_bytes), read_only=True)
        sheet = workbook.active
        values = list(sheet.iter_rows(values_only=True))
        if not values:
            return []

        headers = [str(value).strip().lower() if value is not None else "" for value in values[0]]
        rows: list[dict[str, str]] = []
        for row_values in values[1:]:
            row: dict[str, str] = {}
            for index, header in enumerate(headers):
                if index >= len(row_values) or row_values[index] is None:
                    row[header] = ""
                else:
                    row[header] = str(row_values[index])
            rows.append(normalize_row_headers(row))
        return rows

    def _optional_value(self, value: Any) -> str | None:
        if value is None:
            return None
        text = str(value).strip()
        return text or None

    def _resolve_duplicate_rows(self, row_results: list[RegistryUploadRowResult]) -> str:
        latest_row_index_for_plate: dict[str, int] = {}
        for index, result in enumerate(row_results):
            if result.status != "ACCEPTED" or not result.normalized_plate:
                continue
            latest_row_index_for_plate[result.normalized_plate] = index

        duplicates_resolved = 0
        for index, result in enumerate(row_results):
            if result.status != "ACCEPTED" or not result.normalized_plate:
                continue
            if latest_row_index_for_plate[result.normalized_plate] == index:
                continue
            result.status = "REJECTED"
            result.rejection_reason = "Superseded by a later duplicate plate in upload"
            duplicates_resolved += 1

        if duplicates_resolved == 0:
            return "No duplicate normalized plates were found"
        return f"Resolved {duplicates_resolved} duplicate rows using last occurrence"

    def _to_review_response(self, upload: RegistryUpload) -> RegistryUploadReviewResponse:
        status = upload.status
        if status not in {
            RegistryUploadStatus.PARSED.value,
            RegistryUploadStatus.REVIEW_READY.value,
            RegistryUploadStatus.FAILED.value,
            RegistryUploadStatus.UNKNOWN.value,
        }:
            status = RegistryUploadStatus.REVIEW_READY.value

        return RegistryUploadReviewResponse(
            id=upload.id,
            jurisdictionId=upload.jurisdiction_id,
            mode=RegistryUpdateMode(upload.mode),
            status=RegistryUploadStatus(status),
            totalRows=upload.row_count,
            acceptedRows=upload.accepted_count,
            rejectedRows=upload.rejected_count,
            duplicateResolution=upload.duplicate_resolution_summary,
            rowResults=[
                RegistryUploadRowResultResponse(
                    rowReference=result.row_reference,
                    status=RegistryUploadRowStatus(result.status),
                    rawPlate=result.raw_plate,
                    normalizedPlate=result.normalized_plate,
                    permitType=result.metadata_snapshot.get("permitType"),
                    expiryDate=result.metadata_snapshot.get("expiryDate"),
                    zone=result.metadata_snapshot.get("zone"),
                    notes=result.metadata_snapshot.get("notes"),
                    rejectionReason=result.rejection_reason,
                    normalizationChanged=result.normalization_changed,
                    normalizedBefore=result.normalized_before,
                    normalizedAfter=result.normalized_after,
                )
                for result in upload.row_results
            ],
        )
