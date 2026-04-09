from __future__ import annotations

import json
from datetime import datetime

from models.authorized_plate_record import AuthorizedPlateRecord
from models.jurisdiction import Jurisdiction
from models.registry_upload import RegistryUpload
from models.registry_upload_row_result import RegistryUploadRowResult
from models.registry_version import RegistryVersion
from repositories.sqlite_store import get_connection


class InMemoryRegistryRepository:
    def __init__(self) -> None:
        self._seed_jurisdictions_if_missing()

    def reset_state(self) -> None:
        with get_connection() as connection:
            connection.execute("DELETE FROM registry_upload_rows")
            connection.execute("DELETE FROM registry_records")
            connection.execute("DELETE FROM registry_versions")
            connection.execute("DELETE FROM registry_uploads")
            connection.commit()
        self._seed_jurisdictions_if_missing()

    def list_jurisdictions(self) -> list[Jurisdiction]:
        with get_connection() as connection:
            rows = connection.execute(
                "SELECT id, code, name, status FROM jurisdictions ORDER BY code"
            ).fetchall()
        return [
            Jurisdiction(
                id=row["id"],
                code=row["code"],
                name=row["name"],
                status=row["status"],
            )
            for row in rows
        ]

    def save_upload(self, upload: RegistryUpload) -> None:
        with get_connection() as connection:
            connection.execute(
                """
                INSERT OR REPLACE INTO registry_uploads (
                    id,
                    jurisdiction_id,
                    mode,
                    status,
                    uploaded_by,
                    source_file_name,
                    row_count,
                    accepted_count,
                    rejected_count,
                    duplicate_resolution_summary,
                    created_at,
                    updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    upload.id,
                    upload.jurisdiction_id,
                    upload.mode,
                    upload.status,
                    upload.uploaded_by,
                    upload.source_file_name,
                    upload.row_count,
                    upload.accepted_count,
                    upload.rejected_count,
                    upload.duplicate_resolution_summary,
                    upload.created_at.isoformat(),
                    upload.updated_at.isoformat(),
                ),
            )
            connection.execute(
                "DELETE FROM registry_upload_rows WHERE upload_id = ?",
                (upload.id,),
            )
            for result in upload.row_results:
                connection.execute(
                    """
                    INSERT INTO registry_upload_rows (
                        id,
                        upload_id,
                        row_reference,
                        raw_plate,
                        normalized_plate,
                        status,
                        rejection_reason,
                        normalization_changed,
                        normalized_before,
                        normalized_after,
                        metadata_snapshot_json
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        result.id,
                        result.upload_id,
                        result.row_reference,
                        result.raw_plate,
                        result.normalized_plate,
                        result.status,
                        result.rejection_reason,
                        1 if result.normalization_changed else 0,
                        result.normalized_before,
                        result.normalized_after,
                        json.dumps(result.metadata_snapshot),
                    ),
                )
            connection.commit()

    def get_upload(self, upload_id: str) -> RegistryUpload | None:
        with get_connection() as connection:
            upload_row = connection.execute(
                """
                SELECT
                    id,
                    jurisdiction_id,
                    mode,
                    status,
                    uploaded_by,
                    source_file_name,
                    row_count,
                    accepted_count,
                    rejected_count,
                    duplicate_resolution_summary,
                    created_at,
                    updated_at
                FROM registry_uploads
                WHERE id = ?
                """,
                (upload_id,),
            ).fetchone()
            if upload_row is None:
                return None

            row_results = connection.execute(
                """
                SELECT
                    id,
                    upload_id,
                    row_reference,
                    raw_plate,
                    normalized_plate,
                    status,
                    rejection_reason,
                    normalization_changed,
                    normalized_before,
                    normalized_after,
                    metadata_snapshot_json
                FROM registry_upload_rows
                WHERE upload_id = ?
                ORDER BY CAST(row_reference AS INTEGER), row_reference
                """,
                (upload_id,),
            ).fetchall()

        return RegistryUpload(
            id=upload_row["id"],
            jurisdiction_id=upload_row["jurisdiction_id"],
            mode=upload_row["mode"],
            status=upload_row["status"],
            uploaded_by=upload_row["uploaded_by"],
            source_file_name=upload_row["source_file_name"],
            row_count=upload_row["row_count"],
            accepted_count=upload_row["accepted_count"],
            rejected_count=upload_row["rejected_count"],
            duplicate_resolution_summary=upload_row["duplicate_resolution_summary"],
            row_results=[
                RegistryUploadRowResult(
                    id=row["id"],
                    upload_id=row["upload_id"],
                    row_reference=row["row_reference"],
                    raw_plate=row["raw_plate"],
                    normalized_plate=row["normalized_plate"],
                    status=row["status"],
                    rejection_reason=row["rejection_reason"],
                    normalization_changed=bool(row["normalization_changed"]),
                    normalized_before=row["normalized_before"],
                    normalized_after=row["normalized_after"],
                    metadata_snapshot=json.loads(row["metadata_snapshot_json"]),
                )
                for row in row_results
            ],
            created_at=datetime.fromisoformat(upload_row["created_at"]),
            updated_at=datetime.fromisoformat(upload_row["updated_at"]),
        )

    def set_records(
        self,
        jurisdiction_id: str,
        records: list[AuthorizedPlateRecord],
    ) -> None:
        with get_connection() as connection:
            connection.execute(
                "DELETE FROM registry_records WHERE jurisdiction_id = ?",
                (jurisdiction_id,),
            )
            self._insert_or_replace_records(connection, records)
            connection.commit()

    def upsert_records(self, jurisdiction_id: str, records: list[AuthorizedPlateRecord]) -> None:
        with get_connection() as connection:
            self._insert_or_replace_records(connection, records)
            connection.commit()

    def list_records(self, jurisdiction_id: str) -> list[AuthorizedPlateRecord]:
        with get_connection() as connection:
            rows = connection.execute(
                """
                SELECT
                    id,
                    jurisdiction_id,
                    normalized_plate,
                    permit_type,
                    expiry_date,
                    zone,
                    notes,
                    source_version_id
                FROM registry_records
                WHERE jurisdiction_id = ?
                ORDER BY normalized_plate
                """,
                (jurisdiction_id,),
            ).fetchall()
        return [
            AuthorizedPlateRecord(
                id=row["id"],
                jurisdiction_id=row["jurisdiction_id"],
                normalized_plate=row["normalized_plate"],
                permit_type=row["permit_type"],
                expiry_date=row["expiry_date"],
                zone=row["zone"],
                notes=row["notes"],
                source_version_id=row["source_version_id"],
            )
            for row in rows
        ]

    def save_version(self, version: RegistryVersion) -> None:
        with get_connection() as connection:
            connection.execute(
                """
                INSERT OR REPLACE INTO registry_versions (
                    id,
                    jurisdiction_id,
                    version_label,
                    committed_by,
                    committed_at,
                    source_upload_id,
                    status
                ) VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    version.id,
                    version.jurisdiction_id,
                    version.version_label,
                    version.committed_by,
                    version.committed_at.isoformat(),
                    version.source_upload_id,
                    version.status,
                ),
            )
            connection.commit()

    def list_versions(self, jurisdiction_id: str | None = None) -> list[RegistryVersion]:
        with get_connection() as connection:
            if jurisdiction_id:
                rows = connection.execute(
                    """
                    SELECT
                        id,
                        jurisdiction_id,
                        version_label,
                        committed_by,
                        committed_at,
                        source_upload_id,
                        status
                    FROM registry_versions
                    WHERE jurisdiction_id = ?
                    """,
                    (jurisdiction_id,),
                ).fetchall()
            else:
                rows = connection.execute(
                    """
                    SELECT
                        id,
                        jurisdiction_id,
                        version_label,
                        committed_by,
                        committed_at,
                        source_upload_id,
                        status
                    FROM registry_versions
                    """
                ).fetchall()

        return [
            RegistryVersion(
                id=row["id"],
                jurisdiction_id=row["jurisdiction_id"],
                version_label=row["version_label"],
                committed_by=row["committed_by"],
                committed_at=datetime.fromisoformat(row["committed_at"]),
                source_upload_id=row["source_upload_id"],
                status=row["status"],
            )
            for row in rows
        ]

    def get_version(self, version_id: str) -> RegistryVersion | None:
        with get_connection() as connection:
            row = connection.execute(
                """
                SELECT
                    id,
                    jurisdiction_id,
                    version_label,
                    committed_by,
                    committed_at,
                    source_upload_id,
                    status
                FROM registry_versions
                WHERE id = ?
                """,
                (version_id,),
            ).fetchone()
        if row is None:
            return None
        return RegistryVersion(
            id=row["id"],
            jurisdiction_id=row["jurisdiction_id"],
            version_label=row["version_label"],
            committed_by=row["committed_by"],
            committed_at=datetime.fromisoformat(row["committed_at"]),
            source_upload_id=row["source_upload_id"],
            status=row["status"],
        )

    def _insert_or_replace_records(self, connection, records: list[AuthorizedPlateRecord]) -> None:
        for record in records:
            connection.execute(
                """
                INSERT INTO registry_records (
                    id,
                    jurisdiction_id,
                    normalized_plate,
                    permit_type,
                    expiry_date,
                    zone,
                    notes,
                    source_version_id
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT (jurisdiction_id, normalized_plate)
                DO UPDATE SET
                    id = excluded.id,
                    permit_type = excluded.permit_type,
                    expiry_date = excluded.expiry_date,
                    zone = excluded.zone,
                    notes = excluded.notes,
                    source_version_id = excluded.source_version_id
                """,
                (
                    record.id,
                    record.jurisdiction_id,
                    record.normalized_plate,
                    record.permit_type,
                    record.expiry_date,
                    record.zone,
                    record.notes,
                    record.source_version_id,
                ),
            )

    def _seed_jurisdictions_if_missing(self) -> None:
        with get_connection() as connection:
            count = connection.execute("SELECT COUNT(*) FROM jurisdictions").fetchone()[0]
            if count > 0:
                return
            for jurisdiction in self._seed_jurisdictions().values():
                connection.execute(
                    "INSERT INTO jurisdictions (id, code, name, status) VALUES (?, ?, ?, ?)",
                    (
                        jurisdiction.id,
                        jurisdiction.code,
                        jurisdiction.name,
                        jurisdiction.status,
                    ),
                )
            connection.commit()

    def _seed_jurisdictions(self) -> dict[str, Jurisdiction]:
        first = Jurisdiction(
            id="1ecde7a2-7f95-42e3-9cdb-0f590ffea28a",
            code="NORTH",
            name="North Campus Parking Authority",
        )
        second = Jurisdiction(
            id="2f29359b-5f38-4436-a88b-b0f798cbebd6",
            code="SOUTH",
            name="South District Parking Authority",
        )
        return {first.id: first, second.id: second}
