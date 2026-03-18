from __future__ import annotations

from uuid import uuid4

from api.schemas.format_rules import FormatRuleSetInput, FormatRuleSetResponse
from models.jurisdiction_format_rule_set import JurisdictionFormatRuleSet
from repositories.constraint_repository import InMemoryConstraintRepository
from repositories.format_rule_repository import InMemoryFormatRuleRepository
from repositories.registry_repository import InMemoryRegistryRepository
from services.audit_service import InMemoryAuditService

_ALLOWED_PATTERN_TOKENS = {"L", "D", "-"}


class FormatRuleService:
    def __init__(
        self,
        repository: InMemoryFormatRuleRepository,
        constraint_repository: InMemoryConstraintRepository,
        registry_repository: InMemoryRegistryRepository,
        audit_service: InMemoryAuditService,
    ) -> None:
        self._repository = repository
        self._constraint_repository = constraint_repository
        self._registry_repository = registry_repository
        self._audit_service = audit_service

    def reset_state(self) -> None:
        self._repository.reset_state()

    def get_format_rules(self, jurisdiction_id: str) -> FormatRuleSetResponse | None:
        if not self._jurisdiction_exists(jurisdiction_id):
            return None
        format_rules = self._repository.get_format_rules(jurisdiction_id)
        if format_rules is None:
            return None
        return self._to_response(format_rules)

    def save_format_rules(
        self,
        jurisdiction_id: str,
        payload: FormatRuleSetInput,
        updated_by: str,
    ) -> FormatRuleSetResponse | None:
        if not self._jurisdiction_exists(jurisdiction_id):
            return None

        min_length, max_length = self._validate_length_range(payload.minLength, payload.maxLength)
        patterns = self._validate_patterns(payload.patterns, min_length, max_length)
        self._validate_constraint_conflicts(jurisdiction_id, patterns)

        current = self._repository.get_format_rules(jurisdiction_id)
        changed = (
            current is None
            or current.min_length != min_length
            or current.max_length != max_length
            or current.patterns != patterns
        )
        next_version = 1 if current is None else (current.version + 1 if changed else current.version)
        saved = JurisdictionFormatRuleSet(
            id=str(uuid4()) if current is None or changed else current.id,
            jurisdiction_id=jurisdiction_id,
            min_length=min_length,
            max_length=max_length,
            patterns=patterns,
            sync_status="PENDING_SYNC" if changed else current.sync_status,
            version=next_version,
            updated_by=updated_by,
        )
        self._repository.save_format_rules(saved)
        self._audit_service.record(
            action_type="FORMAT_RULE_SET_UPDATED",
            summary="Jurisdiction format rules saved",
            metadata={"jurisdictionId": jurisdiction_id, "version": next_version},
        )
        return self._to_response(saved)

    def _validate_length_range(self, min_length: int, max_length: int) -> tuple[int, int]:
        if min_length < 1 or max_length < 1:
            raise ValueError("Length range must be at least 1")
        if min_length > max_length:
            raise ValueError("minLength must be less than or equal to maxLength")
        return min_length, max_length

    def _validate_patterns(
        self,
        patterns: list[str],
        min_length: int,
        max_length: int,
    ) -> list[str]:
        normalized_patterns = [
            pattern.strip().upper()
            for pattern in patterns
            if pattern and pattern.strip()
        ]
        if len(normalized_patterns) > 10:
            raise ValueError("No more than 10 patterns are allowed")

        deduped: list[str] = []
        seen: set[str] = set()
        for pattern in normalized_patterns:
            invalid_tokens = [token for token in pattern if token not in _ALLOWED_PATTERN_TOKENS]
            if invalid_tokens:
                raise ValueError(
                    f"Pattern '{pattern}' contains unsupported tokens: {', '.join(sorted(set(invalid_tokens)))}"
                )
            normalized_length = sum(1 for token in pattern if token in {"L", "D"})
            if normalized_length < min_length or normalized_length > max_length:
                raise ValueError(
                    f"Pattern '{pattern}' conflicts with configured length range {min_length}-{max_length}"
                )
            if pattern in seen:
                continue
            deduped.append(pattern)
            seen.add(pattern)
        return deduped

    def _validate_constraint_conflicts(self, jurisdiction_id: str, patterns: list[str]) -> None:
        constraint_set = self._constraint_repository.get_constraint_set(jurisdiction_id)
        if constraint_set is None:
            return
        allowed_set = set(constraint_set.allowed_characters)
        has_letters = any(char.isalpha() for char in allowed_set)
        has_digits = any(char.isdigit() for char in allowed_set)

        for pattern in patterns:
            if "L" in pattern and not has_letters:
                raise ValueError("Pattern conflicts with active constraints: no letters are allowed")
            if "D" in pattern and not has_digits:
                raise ValueError("Pattern conflicts with active constraints: no digits are allowed")

    def _jurisdiction_exists(self, jurisdiction_id: str) -> bool:
        return any(
            jurisdiction.id == jurisdiction_id
            for jurisdiction in self._registry_repository.list_jurisdictions()
        )

    def _to_response(self, rule_set: JurisdictionFormatRuleSet) -> FormatRuleSetResponse:
        return FormatRuleSetResponse(
            id=rule_set.id,
            minLength=rule_set.min_length,
            maxLength=rule_set.max_length,
            patterns=rule_set.patterns,
            syncStatus=rule_set.sync_status,
            version=rule_set.version,
        )
