from __future__ import annotations

from api.schemas.records import (
    EnforcementRecordPageResponse,
    EnforcementRecordResponse,
    RegistryFilterOptionsResponse,
    RegistryRecordPageResponse,
    RegistryRecordResponse,
)
from repositories.record_repository import RecordRepository
from services.audit_service import InMemoryAuditService


class RecordReviewService:
    def __init__(self, repository: RecordRepository, audit_service: InMemoryAuditService) -> None:
        self._repository = repository
        self._audit_service = audit_service

    def list_registry_records(
        self,
        *,
        page: int,
        page_size: int,
        search: str | None,
        jurisdiction_id: str | None,
        permit_type: str | None,
        zone: str | None,
        notes: str | None,
        sort_by: str | None,
        sort_direction: str,
    ) -> RegistryRecordPageResponse:
        records = self._repository.list_registry_records(jurisdiction_id)

        if search:
            query = search.strip().upper()
            records = [record for record in records if query in record.normalized_plate]

        if permit_type:
            records = [record for record in records if (record.permit_type or "") == permit_type]

        if zone:
            records = [record for record in records if (record.zone or "") == zone]

        if notes:
            query = notes.strip().lower()
            records = [record for record in records if query in (record.notes or "").lower()]

        reverse = sort_direction.upper() == "DESC"
        if sort_by == "normalizedPlate":
            records = sorted(records, key=lambda item: item.normalized_plate, reverse=reverse)
        elif sort_by == "expiryDate":
            records = sorted(
                records,
                key=lambda item: (
                    item.expiry_date is None,
                    item.expiry_date or "",
                    item.normalized_plate,
                ),
                reverse=reverse,
            )
        else:
            records = sorted(records, key=lambda item: item.id, reverse=reverse)

        total = len(records)
        start = max((page - 1) * page_size, 0)
        end = start + page_size
        paged = records[start:end]

        items = [
            RegistryRecordResponse(
                id=record.id,
                jurisdictionId=record.jurisdiction_id,
                normalizedPlate=record.normalized_plate,
                permitType=record.permit_type,
                expiryDate=record.expiry_date,
                zone=record.zone,
                notes=record.notes,
                updatedAt="2026-03-18T00:00:00Z",
            )
            for record in paged
        ]
        return RegistryRecordPageResponse(items=items, page=page, pageSize=page_size, total=total)

    def get_registry_filter_options(
        self,
        *,
        jurisdiction_id: str | None,
    ) -> RegistryFilterOptionsResponse:
        records = self._repository.list_registry_records(jurisdiction_id)
        permit_types = sorted({record.permit_type for record in records if record.permit_type})
        zones = sorted({record.zone for record in records if record.zone})
        return RegistryFilterOptionsResponse(
            permitTypes=permit_types,
            zones=zones,
        )

    def get_registry_record(self, record_id: str) -> RegistryRecordResponse | None:
        record = self._repository.get_registry_record(record_id)
        if not record:
            return None

        self._audit_service.record(
            action_type="RECORD_DETAIL_VIEWED",
            summary="Registry detail viewed",
            metadata={"recordType": "REGISTRY", "recordId": record_id},
        )
        return RegistryRecordResponse(
            id=record.id,
            jurisdictionId=record.jurisdiction_id,
            normalizedPlate=record.normalized_plate,
            permitType=record.permit_type,
            expiryDate=record.expiry_date,
            zone=record.zone,
            notes=record.notes,
            updatedAt="2026-03-18T00:00:00Z",
        )

    def list_enforcement_records(
        self,
        *,
        page: int,
        page_size: int,
        record_type: str | None,
        search: str | None,
        status: str | None,
        sort_by: str | None,
        sort_direction: str,
    ) -> EnforcementRecordPageResponse:
        records = self._repository.list_enforcement_records()

        if record_type:
            records = [record for record in records if record.record_type == record_type]

        if status:
            records = [record for record in records if record.status == status]

        if search:
            query = search.strip().upper()
            records = [
                record
                for record in records
                if query in record.normalized_plate or query in record.recognized_plate
            ]

        reverse = sort_direction.upper() == "DESC"
        if sort_by == "capturedAt":
            records = sorted(records, key=lambda item: item.captured_at, reverse=reverse)
        else:
            records = sorted(records, key=lambda item: item.id, reverse=reverse)

        total = len(records)
        start = max((page - 1) * page_size, 0)
        end = start + page_size
        paged = records[start:end]

        items = [self._to_enforcement_response(record) for record in paged]
        return EnforcementRecordPageResponse(
            items=items,
            page=page,
            pageSize=page_size,
            total=total,
        )

    def get_enforcement_record(self, record_id: str) -> EnforcementRecordResponse | None:
        record = self._repository.get_enforcement_record(record_id)
        if not record:
            return None

        self._audit_service.record(
            action_type="RECORD_DETAIL_VIEWED",
            summary="Enforcement detail viewed",
            metadata={"recordType": "ENFORCEMENT", "recordId": record_id},
        )
        return self._to_enforcement_response(record)

    def _to_enforcement_response(self, record) -> EnforcementRecordResponse:
        return EnforcementRecordResponse(
            id=record.id,
            recordType=record.record_type,
            recognizedPlate=record.recognized_plate,
            normalizedPlate=record.normalized_plate,
            status=record.status,
            capturedAt=record.captured_at.isoformat(),
            confidence=record.confidence,
            location=None if record.redaction_applied else record.location,
            evidenceMetadata=record.evidence_metadata,
            redactionApplied=record.redaction_applied,
        )
