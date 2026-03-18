from __future__ import annotations

from collections import defaultdict
from datetime import datetime
import json
import os
from pathlib import Path

from models.authorized_plate_record import AuthorizedPlateRecord
from models.jurisdiction import Jurisdiction
from models.registry_upload import RegistryUpload
from models.registry_upload_row_result import RegistryUploadRowResult
from models.registry_version import RegistryVersion


class InMemoryRegistryRepository:
    def __init__(self) -> None:
        self._state_file = Path(
            os.environ.get(
                "ALPR_STATE_FILE",
                Path(__file__).resolve().parents[2] / ".data" / "registry_state.json",
            )
        )
        self._jurisdictions = self._seed_jurisdictions()
        self._uploads: dict[str, RegistryUpload] = {}
        self._records_by_jurisdiction: dict[str, dict[str, AuthorizedPlateRecord]]
        self._records_by_jurisdiction = defaultdict(dict)
        self._versions: dict[str, RegistryVersion] = {}
        self._load_state()

    def reset_state(self) -> None:
        self._uploads.clear()
        self._records_by_jurisdiction.clear()
        self._versions.clear()
        self._jurisdictions = self._seed_jurisdictions()
        self._save_state()

    def list_jurisdictions(self) -> list[Jurisdiction]:
        return list(self._jurisdictions.values())

    def save_upload(self, upload: RegistryUpload) -> None:
        self._uploads[upload.id] = upload
        self._save_state()

    def get_upload(self, upload_id: str) -> RegistryUpload | None:
        return self._uploads.get(upload_id)

    def set_records(
        self,
        jurisdiction_id: str,
        records: list[AuthorizedPlateRecord],
    ) -> None:
        self._records_by_jurisdiction[jurisdiction_id] = {
            record.normalized_plate: record for record in records
        }
        self._save_state()

    def upsert_records(self, jurisdiction_id: str, records: list[AuthorizedPlateRecord]) -> None:
        target = self._records_by_jurisdiction[jurisdiction_id]
        for record in records:
            target[record.normalized_plate] = record
        self._save_state()

    def list_records(self, jurisdiction_id: str) -> list[AuthorizedPlateRecord]:
        return list(self._records_by_jurisdiction[jurisdiction_id].values())

    def save_version(self, version: RegistryVersion) -> None:
        self._versions[version.id] = version
        self._save_state()

    def _load_state(self) -> None:
        if not self._state_file.exists():
            return

        try:
            payload = json.loads(self._state_file.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            return

        jurisdictions: dict[str, Jurisdiction] = {}
        for raw in payload.get("jurisdictions", []):
            jurisdiction = Jurisdiction(
                id=raw["id"],
                code=raw["code"],
                name=raw["name"],
                status=raw.get("status", "ACTIVE"),
            )
            jurisdictions[jurisdiction.id] = jurisdiction
        if jurisdictions:
            self._jurisdictions = jurisdictions

        uploads: dict[str, RegistryUpload] = {}
        for raw in payload.get("uploads", []):
            row_results = [
                RegistryUploadRowResult(
                    id=row["id"],
                    upload_id=row["upload_id"],
                    row_reference=row["row_reference"],
                    raw_plate=row["raw_plate"],
                    normalized_plate=row.get("normalized_plate"),
                    status=row["status"],
                    rejection_reason=row.get("rejection_reason"),
                    normalization_changed=row.get("normalization_changed", False),
                    normalized_before=row.get("normalized_before"),
                    normalized_after=row.get("normalized_after"),
                    metadata_snapshot=row.get("metadata_snapshot", {}),
                )
                for row in raw.get("row_results", [])
            ]
            upload = RegistryUpload(
                id=raw["id"],
                jurisdiction_id=raw["jurisdiction_id"],
                mode=raw["mode"],
                status=raw["status"],
                uploaded_by=raw["uploaded_by"],
                source_file_name=raw["source_file_name"],
                row_count=raw["row_count"],
                accepted_count=raw["accepted_count"],
                rejected_count=raw["rejected_count"],
                duplicate_resolution_summary=raw["duplicate_resolution_summary"],
                row_results=row_results,
                created_at=datetime.fromisoformat(raw["created_at"]),
                updated_at=datetime.fromisoformat(raw["updated_at"]),
            )
            uploads[upload.id] = upload
        self._uploads = uploads

        records_by_jurisdiction: dict[str, dict[str, AuthorizedPlateRecord]] = defaultdict(dict)
        for jurisdiction_id, raw_records in payload.get("records_by_jurisdiction", {}).items():
            for raw in raw_records:
                record = AuthorizedPlateRecord(
                    id=raw["id"],
                    jurisdiction_id=raw["jurisdiction_id"],
                    normalized_plate=raw["normalized_plate"],
                    permit_type=raw.get("permit_type"),
                    expiry_date=raw.get("expiry_date"),
                    zone=raw.get("zone"),
                    notes=raw.get("notes"),
                    source_version_id=raw["source_version_id"],
                )
                records_by_jurisdiction[jurisdiction_id][record.normalized_plate] = record
        self._records_by_jurisdiction = records_by_jurisdiction

        versions: dict[str, RegistryVersion] = {}
        for raw in payload.get("versions", []):
            version = RegistryVersion(
                id=raw["id"],
                jurisdiction_id=raw["jurisdiction_id"],
                version_label=raw["version_label"],
                committed_by=raw["committed_by"],
                committed_at=datetime.fromisoformat(raw["committed_at"]),
                source_upload_id=raw["source_upload_id"],
                status=raw["status"],
            )
            versions[version.id] = version
        self._versions = versions

    def _save_state(self) -> None:
        self._state_file.parent.mkdir(parents=True, exist_ok=True)
        payload = {
            "jurisdictions": [
                {
                    "id": jurisdiction.id,
                    "code": jurisdiction.code,
                    "name": jurisdiction.name,
                    "status": jurisdiction.status,
                }
                for jurisdiction in self._jurisdictions.values()
            ],
            "uploads": [
                {
                    "id": upload.id,
                    "jurisdiction_id": upload.jurisdiction_id,
                    "mode": upload.mode,
                    "status": upload.status,
                    "uploaded_by": upload.uploaded_by,
                    "source_file_name": upload.source_file_name,
                    "row_count": upload.row_count,
                    "accepted_count": upload.accepted_count,
                    "rejected_count": upload.rejected_count,
                    "duplicate_resolution_summary": upload.duplicate_resolution_summary,
                    "row_results": [
                        {
                            "id": result.id,
                            "upload_id": result.upload_id,
                            "row_reference": result.row_reference,
                            "raw_plate": result.raw_plate,
                            "normalized_plate": result.normalized_plate,
                            "status": result.status,
                            "rejection_reason": result.rejection_reason,
                            "normalization_changed": result.normalization_changed,
                            "normalized_before": result.normalized_before,
                            "normalized_after": result.normalized_after,
                            "metadata_snapshot": result.metadata_snapshot,
                        }
                        for result in upload.row_results
                    ],
                    "created_at": upload.created_at.isoformat(),
                    "updated_at": upload.updated_at.isoformat(),
                }
                for upload in self._uploads.values()
            ],
            "records_by_jurisdiction": {
                jurisdiction_id: [
                    {
                        "id": record.id,
                        "jurisdiction_id": record.jurisdiction_id,
                        "normalized_plate": record.normalized_plate,
                        "permit_type": record.permit_type,
                        "expiry_date": record.expiry_date,
                        "zone": record.zone,
                        "notes": record.notes,
                        "source_version_id": record.source_version_id,
                    }
                    for record in records.values()
                ]
                for jurisdiction_id, records in self._records_by_jurisdiction.items()
            },
            "versions": [
                {
                    "id": version.id,
                    "jurisdiction_id": version.jurisdiction_id,
                    "version_label": version.version_label,
                    "committed_by": version.committed_by,
                    "committed_at": version.committed_at.isoformat(),
                    "source_upload_id": version.source_upload_id,
                    "status": version.status,
                }
                for version in self._versions.values()
            ],
        }
        temp_file = self._state_file.with_suffix(".tmp")
        temp_file.write_text(json.dumps(payload, indent=2), encoding="utf-8")
        temp_file.replace(self._state_file)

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
