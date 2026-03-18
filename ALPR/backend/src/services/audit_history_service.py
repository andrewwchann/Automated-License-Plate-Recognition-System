from __future__ import annotations

from datetime import UTC, datetime

from api.schemas.audit_history import (
    AuditActorSummary,
    AuditLogEntry,
    AuditLogPage,
    RegistryVersionDetail,
    RegistryVersionPage,
    RegistryVersionSummary,
)
from repositories.audit_repository import AuditEntryRecord, AuditRepository
from services.audit_service import InMemoryAuditService

_REDACTED = "[REDACTED]"
_RESTRICTED_FIELDS = {"identifier", "notes", "source_file_name", "sourceFileName"}


class AuditHistoryService:
    def __init__(
        self,
        *,
        repository: AuditRepository,
        audit_service: InMemoryAuditService,
    ) -> None:
        self._repository = repository
        self._audit_service = audit_service

    def list_audit_logs(
        self,
        *,
        page: int,
        page_size: int,
        sort_by: str | None,
        sort_direction: str,
        date_from: str | None,
        date_to: str | None,
        actor_user_id: str | None,
        action_type: str | None,
    ) -> AuditLogPage:
        items = self._repository.list_audit_entries()
        start_at, end_at = self._parse_date_range(date_from, date_to)

        if start_at:
            items = [item for item in items if item.created_at >= start_at]
        if end_at:
            items = [item for item in items if item.created_at <= end_at]
        if actor_user_id:
            items = [item for item in items if item.metadata.get("actorUserId") == actor_user_id]
        if action_type:
            normalized_action = action_type.strip().upper()
            if not normalized_action:
                raise ValueError("actionType cannot be empty")
            items = [item for item in items if item.action_type == normalized_action]

        reverse = sort_direction.upper() != "ASC"
        if sort_by == "actionType":
            items = sorted(
                items,
                key=lambda item: (item.action_type, item.created_at),
                reverse=reverse,
            )
        else:
            items = sorted(items, key=lambda item: item.created_at, reverse=reverse)

        total = len(items)
        start = max((page - 1) * page_size, 0)
        page_items = items[start : start + page_size]

        return AuditLogPage(
            items=[
                self._to_audit_entry_response(item, include_detail=False)
                for item in page_items
            ],
            page=page,
            pageSize=page_size,
            total=total,
        )

    def get_audit_log_entry(self, entry_id: str) -> AuditLogEntry | None:
        entry = self._repository.get_audit_entry(entry_id)
        if entry is None:
            return None

        self._audit_service.record(
            action_type="AUDIT_LOG_DETAIL_VIEWED",
            summary="Audit log detail viewed",
            metadata={"entryId": entry_id},
        )
        return self._to_audit_entry_response(entry, include_detail=True)

    def list_registry_versions(
        self,
        *,
        page: int,
        page_size: int,
        sort_by: str | None,
        sort_direction: str,
        jurisdiction_id: str | None,
        date_from: str | None,
        date_to: str | None,
        initiated_by: str | None,
    ) -> RegistryVersionPage:
        versions = self._repository.list_registry_versions(jurisdiction_id)
        start_at, end_at = self._parse_date_range(date_from, date_to)

        if start_at:
            versions = [version for version in versions if version.committed_at >= start_at]
        if end_at:
            versions = [version for version in versions if version.committed_at <= end_at]
        if initiated_by:
            versions = [version for version in versions if version.committed_by == initiated_by]

        reverse = sort_direction.upper() != "ASC"
        if sort_by == "jurisdictionId":
            versions = sorted(
                versions,
                key=lambda item: (item.jurisdiction_id, item.committed_at),
                reverse=reverse,
            )
        else:
            versions = sorted(versions, key=lambda item: item.committed_at, reverse=reverse)

        total = len(versions)
        start = max((page - 1) * page_size, 0)
        page_items = versions[start : start + page_size]

        return RegistryVersionPage(
            items=[self._to_version_summary(item) for item in page_items],
            page=page,
            pageSize=page_size,
            total=total,
        )

    def get_registry_version(self, version_id: str) -> RegistryVersionDetail | None:
        version = self._repository.get_registry_version(version_id)
        if version is None:
            return None

        upload = self._repository.get_upload(version.source_upload_id)
        accepted_rows = (
            len([row for row in upload.row_results if row.status == "ACCEPTED"])
            if upload is not None
            else 0
        )
        records_from_version = self._repository.list_records_for_jurisdiction_version(
            jurisdiction_id=version.jurisdiction_id,
            version_id=version.id,
        )

        metadata = {
            "sourceUploadId": version.source_upload_id,
            "sourceFileName": upload.source_file_name if upload is not None else "",
            "status": version.status,
        }
        redaction_applied = False
        if metadata.get("sourceFileName"):
            metadata["sourceFileName"] = _REDACTED
            redaction_applied = True

        self._audit_service.record(
            action_type="REGISTRY_VERSION_DETAIL_VIEWED",
            summary="Registry version detail viewed",
            metadata={"versionId": version.id},
        )

        summary = self._to_version_summary(version)
        return RegistryVersionDetail(
            **summary.model_dump(mode="python"),
            diff=[
                {"field": "acceptedRows", "value": str(accepted_rows)},
                {"field": "activeRecordsFromVersion", "value": str(records_from_version)},
                {"field": "mode", "value": upload.mode if upload is not None else "UNKNOWN"},
            ],
            metadata=metadata,
            redactionApplied=redaction_applied,
            redactionNote=(
                "Restricted fields were redacted by policy."
                if redaction_applied
                else None
            ),
        )

    def _to_audit_entry_response(
        self,
        entry: AuditEntryRecord,
        *,
        include_detail: bool,
    ) -> AuditLogEntry:
        actor = self._resolve_actor(entry)
        before, after = self._build_before_after(entry)

        redaction_applied = False
        if include_detail and after is not None:
            redaction_applied = self._apply_redaction(after)

        change_summary: list[dict[str, str]] | None = None
        if include_detail:
            change_summary = self._build_change_summary(before, after)

        return AuditLogEntry(
            id=entry.id,
            actor=actor,
            actionType=entry.action_type,
            targetType=entry.target_type,
            targetId=entry.target_id,
            summary=entry.summary,
            before=before if include_detail else None,
            after=after if include_detail else None,
            changeSummary=change_summary if include_detail else None,
            redactionApplied=redaction_applied,
            redactionNote=(
                "Restricted fields were redacted by policy."
                if include_detail and redaction_applied
                else None
            ),
            createdAt=entry.created_at.isoformat(),
        )

    def _resolve_actor(self, entry: AuditEntryRecord) -> AuditActorSummary | None:
        actor_user_id = entry.metadata.get("actorUserId")
        if actor_user_id:
            actor = self._repository.get_user(actor_user_id)
            if actor:
                return AuditActorSummary(
                    id=actor.id,
                    email=actor.email,
                    displayName=actor.display_name,
                )

        actor_email = entry.metadata.get("actorEmail")
        if actor_email:
            actor = self._repository.get_user_by_email(actor_email)
            if actor:
                return AuditActorSummary(
                    id=actor.id,
                    email=actor.email,
                    displayName=actor.display_name,
                )

        return None

    def _to_version_summary(self, version) -> RegistryVersionSummary:
        actor = self._repository.get_user_by_email(version.committed_by)
        actor_summary = (
            AuditActorSummary(id=actor.id, email=actor.email, displayName=actor.display_name)
            if actor is not None
            else AuditActorSummary(
                id=None,
                email=version.committed_by,
                displayName=version.committed_by,
            )
        )

        upload = self._repository.get_upload(version.source_upload_id)
        accepted_rows = (
            len([row for row in upload.row_results if row.status == "ACCEPTED"])
            if upload is not None
            else 0
        )
        return RegistryVersionSummary(
            id=version.id,
            jurisdictionId=version.jurisdiction_id,
            createdAt=version.committed_at.isoformat(),
            initiatedBy=actor_summary,
            summary=(
                f"{version.version_label}: committed {accepted_rows} accepted rows "
                f"as {upload.mode if upload is not None else 'UNKNOWN'}"
            ),
        )

    def _build_before_after(
        self,
        entry: AuditEntryRecord,
    ) -> tuple[dict[str, str] | None, dict[str, str] | None]:
        before: dict[str, str] | None = None
        after: dict[str, str] | None = None

        if "previousRole" in entry.metadata or "newRole" in entry.metadata:
            before = {"role": entry.metadata.get("previousRole", "")}
            after = {"role": entry.metadata.get("newRole", "")}
        elif entry.metadata:
            after = dict(entry.metadata)

        return before, after

    def _build_change_summary(
        self,
        before: dict[str, str] | None,
        after: dict[str, str] | None,
    ) -> list[dict[str, str]]:
        if before is None and after is None:
            return [{"message": "No structured change context available."}]

        summary: list[dict[str, str]] = []
        keys = sorted(set((before or {}).keys()) | set((after or {}).keys()))
        for key in keys:
            summary.append(
                {
                    "field": key,
                    "before": (before or {}).get(key, "-"),
                    "after": (after or {}).get(key, "-"),
                }
            )
        if not summary:
            return [{"message": "No field-level changes available."}]
        return summary

    def _apply_redaction(self, values: dict[str, str]) -> bool:
        changed = False
        for key, value in list(values.items()):
            if key in _RESTRICTED_FIELDS and value:
                values[key] = _REDACTED
                changed = True
        return changed

    def _parse_date_range(
        self,
        date_from: str | None,
        date_to: str | None,
    ) -> tuple[datetime | None, datetime | None]:
        parsed_from = self._parse_datetime(date_from, "dateFrom") if date_from else None
        parsed_to = self._parse_datetime(date_to, "dateTo") if date_to else None
        if parsed_from and parsed_to and parsed_from > parsed_to:
            raise ValueError("dateFrom must be before or equal to dateTo")
        return parsed_from, parsed_to

    def _parse_datetime(self, value: str, field_name: str) -> datetime:
        normalized = value.strip()
        if normalized.endswith("Z"):
            normalized = normalized[:-1] + "+00:00"
        try:
            parsed = datetime.fromisoformat(normalized)
        except ValueError as error:
            raise ValueError(f"Invalid {field_name} value") from error
        if parsed.tzinfo is None:
            return parsed.replace(tzinfo=UTC)
        return parsed
