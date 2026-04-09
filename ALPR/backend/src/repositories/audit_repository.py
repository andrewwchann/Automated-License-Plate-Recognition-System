from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime

from models.registry_upload import RegistryUpload
from models.registry_version import RegistryVersion
from models.user_account import UserAccount
from repositories.registry_repository import InMemoryRegistryRepository
from repositories.user_repository import InMemoryUserRepository
from services.audit_service import AuditEvent, InMemoryAuditService


@dataclass(slots=True)
class AuditEntryRecord:
    id: str
    action_type: str
    target_type: str
    target_id: str | None
    summary: str
    metadata: dict[str, str]
    created_at: datetime


class AuditRepository:
    def __init__(
        self,
        *,
        audit_service: InMemoryAuditService,
        registry_repository: InMemoryRegistryRepository,
        user_repository: InMemoryUserRepository,
    ) -> None:
        self._audit_service = audit_service
        self._registry_repository = registry_repository
        self._user_repository = user_repository

    def list_audit_entries(self) -> list[AuditEntryRecord]:
        return [self._to_audit_entry(event) for event in self._audit_service.list_events()]

    def get_audit_entry(self, entry_id: str) -> AuditEntryRecord | None:
        for event in self._audit_service.list_events():
            if event.id == entry_id:
                return self._to_audit_entry(event)
        return None

    def list_registry_versions(self, jurisdiction_id: str | None = None) -> list[RegistryVersion]:
        return self._registry_repository.list_versions(jurisdiction_id)

    def get_registry_version(self, version_id: str) -> RegistryVersion | None:
        return self._registry_repository.get_version(version_id)

    def get_upload(self, upload_id: str) -> RegistryUpload | None:
        return self._registry_repository.get_upload(upload_id)

    def list_records_for_jurisdiction_version(
        self,
        *,
        jurisdiction_id: str,
        version_id: str,
    ) -> int:
        records = self._registry_repository.list_records(jurisdiction_id)
        return len([record for record in records if record.source_version_id == version_id])

    def get_user(self, user_id: str) -> UserAccount | None:
        return self._user_repository.get_user_by_id(user_id)

    def get_user_by_email(self, email: str) -> UserAccount | None:
        return self._user_repository.get_user_by_email(email)

    def _to_audit_entry(self, event: AuditEvent) -> AuditEntryRecord:
        target_type = event.metadata.get("targetType") or self._infer_target_type(event.action_type)
        target_id = event.metadata.get("targetId") or event.metadata.get("recordId")
        return AuditEntryRecord(
            id=event.id,
            action_type=event.action_type,
            target_type=target_type,
            target_id=target_id,
            summary=event.summary,
            metadata=event.metadata,
            created_at=event.created_at,
        )

    def _infer_target_type(self, action_type: str) -> str:
        if "AUTH" in action_type:
            return "AUTH"
        if "ROLE" in action_type or "USER" in action_type:
            return "USER"
        if "FORMAT" in action_type or "CONSTRAINT" in action_type:
            return "JURISDICTION_RULE"
        if "REGISTRY" in action_type or "RECORD" in action_type:
            return "REGISTRY"
        return "SYSTEM"
