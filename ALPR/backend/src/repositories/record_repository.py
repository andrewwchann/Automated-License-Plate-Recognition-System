from __future__ import annotations

from datetime import UTC, datetime, timedelta

from models.authorized_plate_record import AuthorizedPlateRecord
from models.enforcement_record import EnforcementRecord
from repositories.registry_repository import InMemoryRegistryRepository


class RecordRepository:
    def __init__(self, registry_repository: InMemoryRegistryRepository) -> None:
        self._registry_repository = registry_repository
        self._enforcement_records = self._seed_enforcement_records()

    def list_registry_records(
        self,
        jurisdiction_id: str | None = None,
    ) -> list[AuthorizedPlateRecord]:
        if jurisdiction_id:
            return self._registry_repository.list_records(jurisdiction_id)

        all_records: list[AuthorizedPlateRecord] = []
        for candidate_jurisdiction in [
            "1ecde7a2-7f95-42e3-9cdb-0f590ffea28a",
            "2f29359b-5f38-4436-a88b-b0f798cbebd6",
        ]:
            all_records.extend(self._registry_repository.list_records(candidate_jurisdiction))
        return all_records

    def get_registry_record(self, record_id: str) -> AuthorizedPlateRecord | None:
        for record in self.list_registry_records():
            if record.id == record_id:
                return record
        return None

    def list_enforcement_records(self) -> list[EnforcementRecord]:
        return list(self._enforcement_records)

    def get_enforcement_record(self, record_id: str) -> EnforcementRecord | None:
        return next(
            (record for record in self._enforcement_records if record.id == record_id),
            None,
        )

    def _seed_enforcement_records(self) -> list[EnforcementRecord]:
        now = datetime.now(UTC)
        return [
            EnforcementRecord(
                id="enf-001",
                record_type="SCAN_EVENT",
                recognized_plate="ABC123",
                normalized_plate="ABC123",
                status="AUTHORIZED",
                captured_at=now - timedelta(hours=1),
                confidence=0.97,
                location=None,
                jurisdiction_id="1ecde7a2-7f95-42e3-9cdb-0f590ffea28a",
                evidence_metadata={"camera": "north-gate"},
                redaction_applied=True,
            ),
            EnforcementRecord(
                id="enf-002",
                record_type="POTENTIAL_VIOLATION",
                recognized_plate="ZZZ999",
                normalized_plate="ZZZ999",
                status="REVIEW_PENDING",
                captured_at=now - timedelta(minutes=30),
                confidence=0.92,
                location="Lot B",
                jurisdiction_id="1ecde7a2-7f95-42e3-9cdb-0f590ffea28a",
                evidence_metadata={"camera": "east-drive"},
                redaction_applied=False,
            ),
        ]
