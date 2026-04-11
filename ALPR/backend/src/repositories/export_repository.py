from __future__ import annotations

import json
from datetime import UTC, datetime, timedelta
from pathlib import Path

from lib.security_policy import is_sensitive_metadata_key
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
                    json.dumps(self._sanitize_filters(job.filters_snapshot)),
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
                    json.dumps(self._sanitize_filters(job.filters_snapshot)),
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

    def purge_older_than_days(self, *, days: int, now: datetime | None = None) -> int:
        current_time = now or datetime.now(UTC)
        cutoff = current_time - timedelta(days=days)

        with get_connection() as connection:
            rows = connection.execute(
                """
                SELECT id, result_file_path
                FROM export_jobs
                WHERE
                    created_at < ?
                    OR (expires_at IS NOT NULL AND expires_at < ?)
                """,
                (cutoff.isoformat(), cutoff.isoformat()),
            ).fetchall()
            cursor = connection.execute(
                """
                DELETE FROM export_jobs
                WHERE
                    created_at < ?
                    OR (expires_at IS NOT NULL AND expires_at < ?)
                """,
                (cutoff.isoformat(), cutoff.isoformat()),
            )
            connection.commit()

        for row in rows:
            file_path = row["result_file_path"]
            if not file_path:
                continue
            path = Path(file_path)
            if path.exists():
                path.unlink(missing_ok=True)

        return int(cursor.rowcount or 0)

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

    def _sanitize_filters(self, filters: dict[str, str]) -> dict[str, str]:
        sanitized: dict[str, str] = {}
        for key, value in filters.items():
            normalized_key = key.strip()[:64]
            if not normalized_key:
                continue
            if is_sensitive_metadata_key(normalized_key):
                continue
            normalized_value = str(value).strip()
            if not normalized_value:
                continue
            sanitized[normalized_key] = normalized_value[:128]
        return sanitized
