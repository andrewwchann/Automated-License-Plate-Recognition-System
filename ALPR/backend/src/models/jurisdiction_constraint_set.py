from __future__ import annotations

from dataclasses import dataclass, field
from datetime import UTC, datetime


@dataclass(slots=True)
class JurisdictionConstraintSet:
    id: str
    jurisdiction_id: str
    allowed_characters: list[str]
    forbidden_substitution_groups: list[list[str]]
    sync_status: str
    version: int
    effective_at: datetime = field(default_factory=lambda: datetime.now(UTC))
    updated_by: str = "system@alpr.local"
