from __future__ import annotations

from collections import defaultdict

from models.authorized_plate_record import AuthorizedPlateRecord
from models.jurisdiction import Jurisdiction
from models.registry_upload import RegistryUpload
from models.registry_version import RegistryVersion


class InMemoryRegistryRepository:
    def __init__(self) -> None:
        self._jurisdictions = self._seed_jurisdictions()
        self._uploads: dict[str, RegistryUpload] = {}
        self._records_by_jurisdiction: dict[str, dict[str, AuthorizedPlateRecord]]
        self._records_by_jurisdiction = defaultdict(dict)
        self._versions: dict[str, RegistryVersion] = {}

    def reset_state(self) -> None:
        self._uploads.clear()
        self._records_by_jurisdiction.clear()
        self._versions.clear()
        self._jurisdictions = self._seed_jurisdictions()

    def list_jurisdictions(self) -> list[Jurisdiction]:
        return list(self._jurisdictions.values())

    def save_upload(self, upload: RegistryUpload) -> None:
        self._uploads[upload.id] = upload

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

    def upsert_records(self, jurisdiction_id: str, records: list[AuthorizedPlateRecord]) -> None:
        target = self._records_by_jurisdiction[jurisdiction_id]
        for record in records:
            target[record.normalized_plate] = record

    def list_records(self, jurisdiction_id: str) -> list[AuthorizedPlateRecord]:
        return list(self._records_by_jurisdiction[jurisdiction_id].values())

    def save_version(self, version: RegistryVersion) -> None:
        self._versions[version.id] = version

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
