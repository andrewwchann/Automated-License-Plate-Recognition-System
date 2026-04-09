from __future__ import annotations

import json
from datetime import datetime

from models.export_job import ExportDatasetLayout, ExportFormat, ExportJob, ExportStatus, ExportType
from repositories.sqlite_store import get_connection


class ExportRepository:
    def create_job(self, job: ExportJob) -> None:
        with get_connection() as connection:
            connection.execute(
                """
                INSERT INTO export_jobs (
                    id,
                    requested_by,
                    export_type,
                    export_format,
                    filters_snapshot_json,
                    status,
                    dataset_layout,
                    result_file_path,
                    download_token,
                    ready_at,
                    expires_at,
                    failure_reason,
                    created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    job.id,
                    job.requested_by,
                    job.export_type.value,
                    job.export_format.value,
                    json.dumps(job.filters_snapshot),
                    job.status.value,
                    job.dataset_layout.value,
                    job.result_file_path,
                    job.download_token,
                    job.ready_at.isoformat() if job.ready_at else None,
                    job.expires_at.isoformat() if job.expires_at else None,
                    job.failure_reason,
                    job.created_at.isoformat(),
                ),
            )
            connection.commit()

    def save_job(self, job: ExportJob) -> None:
        with get_connection() as connection:
            connection.execute(
                """
                UPDATE export_jobs
                SET
                    requested_by = ?,
                    export_type = ?,
                    export_format = ?,
                    filters_snapshot_json = ?,
                    status = ?,
                    dataset_layout = ?,
                    result_file_path = ?,
                    download_token = ?,
                    ready_at = ?,
                    expires_at = ?,
                    failure_reason = ?
                WHERE id = ?
                """,
                (
                    job.requested_by,
                    job.export_type.value,
                    job.export_format.value,
                    json.dumps(job.filters_snapshot),
                    job.status.value,
                    job.dataset_layout.value,
                    job.result_file_path,
                    job.download_token,
                    job.ready_at.isoformat() if job.ready_at else None,
                    job.expires_at.isoformat() if job.expires_at else None,
                    job.failure_reason,
                    job.id,
                ),
            )
            connection.commit()

    def get_job(self, export_id: str) -> ExportJob | None:
        with get_connection() as connection:
            row = connection.execute(
                "SELECT * FROM export_jobs WHERE id = ?",
                (export_id,),
            ).fetchone()
        if row is None:
            return None
        return self._from_row(row)

    def list_jobs(self, requested_by: str | None = None) -> list[ExportJob]:
        with get_connection() as connection:
            if requested_by:
                rows = connection.execute(
                    "SELECT * FROM export_jobs WHERE requested_by = ? ORDER BY created_at DESC",
                    (requested_by,),
                ).fetchall()
            else:
                rows = connection.execute(
                    "SELECT * FROM export_jobs ORDER BY created_at DESC"
                ).fetchall()
        return [self._from_row(row) for row in rows]

    def _from_row(self, row) -> ExportJob:
        return ExportJob(
            id=row["id"],
            requested_by=row["requested_by"],
            export_type=ExportType(row["export_type"]),
            export_format=ExportFormat(row["export_format"]),
            filters_snapshot=json.loads(row["filters_snapshot_json"]),
            status=ExportStatus(row["status"]),
            dataset_layout=ExportDatasetLayout(row["dataset_layout"]),
            result_file_path=row["result_file_path"],
            download_token=row["download_token"],
            ready_at=datetime.fromisoformat(row["ready_at"]) if row["ready_at"] else None,
            expires_at=datetime.fromisoformat(row["expires_at"]) if row["expires_at"] else None,
            failure_reason=row["failure_reason"],
            created_at=datetime.fromisoformat(row["created_at"]),
        )
