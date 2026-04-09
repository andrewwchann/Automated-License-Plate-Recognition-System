from __future__ import annotations

from uuid import uuid4

from api.schemas.constraint_rules import ConstraintSetInput, ConstraintSetResponse
from models.jurisdiction_constraint_set import JurisdictionConstraintSet
from repositories.constraint_repository import InMemoryConstraintRepository
from repositories.registry_repository import InMemoryRegistryRepository
from services.audit_service import InMemoryAuditService


class ConstraintRuleService:
    def __init__(
        self,
        repository: InMemoryConstraintRepository,
        registry_repository: InMemoryRegistryRepository,
        audit_service: InMemoryAuditService,
    ) -> None:
        self._repository = repository
        self._registry_repository = registry_repository
        self._audit_service = audit_service

    def reset_state(self) -> None:
        self._repository.reset_state()

    def get_constraints(self, jurisdiction_id: str) -> ConstraintSetResponse | None:
        if not self._jurisdiction_exists(jurisdiction_id):
            return None
        constraint_set = self._repository.get_constraint_set(jurisdiction_id)
        if constraint_set is None:
            return None
        return self._to_response(constraint_set)

    def save_constraints(
        self,
        jurisdiction_id: str,
        payload: ConstraintSetInput,
        updated_by: str,
    ) -> ConstraintSetResponse | None:
        if not self._jurisdiction_exists(jurisdiction_id):
            return None

        allowed = self._normalize_allowed_characters(payload.allowedCharacters)
        forbidden_groups = self._normalize_forbidden_groups(
            payload.forbiddenSubstitutionGroups,
            allowed,
        )

        current = self._repository.get_constraint_set(jurisdiction_id)
        changed = (
            current is None
            or current.allowed_characters != allowed
            or current.forbidden_substitution_groups != forbidden_groups
        )
        next_version = 1 if current is None else (current.version + 1 if changed else current.version)
        saved = JurisdictionConstraintSet(
            id=str(uuid4()) if current is None or changed else current.id,
            jurisdiction_id=jurisdiction_id,
            allowed_characters=allowed,
            forbidden_substitution_groups=forbidden_groups,
            sync_status="PENDING_SYNC" if changed else current.sync_status,
            version=next_version,
            updated_by=updated_by,
        )
        self._repository.save_constraint_set(saved)
        self._audit_service.record(
            action_type="CONSTRAINT_SET_UPDATED",
            summary="Jurisdiction constraints saved",
            metadata={"jurisdictionId": jurisdiction_id, "version": next_version},
        )
        return self._to_response(saved)

    def _normalize_allowed_characters(self, values: list[str]) -> list[str]:
        if not values:
            raise ValueError("At least one allowed character is required")

        normalized: list[str] = []
        seen: set[str] = set()
        for value in values:
            char = value.strip().upper()
            if len(char) != 1:
                raise ValueError(f"Allowed character '{value}' must be a single character")
            if not char.isalnum():
                raise ValueError(f"Unsupported allowed character '{value}'")
            if char in seen:
                continue
            normalized.append(char)
            seen.add(char)
        return normalized

    def _normalize_forbidden_groups(
        self,
        groups: list[list[str]],
        allowed: list[str],
    ) -> list[list[str]]:
        allowed_set = set(allowed)
        seen_chars: set[str] = set()
        normalized_groups: list[list[str]] = []
        for group in groups:
            if len(group) < 2:
                raise ValueError("Forbidden substitution groups must include at least two characters")

            normalized_group: list[str] = []
            group_seen: set[str] = set()
            for raw_char in group:
                char = raw_char.strip().upper()
                if len(char) != 1:
                    raise ValueError(f"Substitution character '{raw_char}' must be a single character")
                if not char.isalnum():
                    raise ValueError(f"Unsupported substitution character '{raw_char}'")
                if char not in allowed_set:
                    raise ValueError(
                        f"Substitution character '{char}' is not in allowedCharacters"
                    )
                if char in group_seen:
                    continue
                if char in seen_chars:
                    raise ValueError(
                        f"Character '{char}' cannot appear in multiple substitution groups"
                    )
                normalized_group.append(char)
                group_seen.add(char)
                seen_chars.add(char)

            if len(normalized_group) < 2:
                raise ValueError("Forbidden substitution groups must include two unique characters")
            normalized_groups.append(sorted(normalized_group))
        return normalized_groups

    def _jurisdiction_exists(self, jurisdiction_id: str) -> bool:
        return any(
            jurisdiction.id == jurisdiction_id
            for jurisdiction in self._registry_repository.list_jurisdictions()
        )

    def _to_response(self, constraint_set: JurisdictionConstraintSet) -> ConstraintSetResponse:
        return ConstraintSetResponse(
            id=constraint_set.id,
            allowedCharacters=constraint_set.allowed_characters,
            forbiddenSubstitutionGroups=constraint_set.forbidden_substitution_groups,
            syncStatus=constraint_set.sync_status,
            version=constraint_set.version,
        )
