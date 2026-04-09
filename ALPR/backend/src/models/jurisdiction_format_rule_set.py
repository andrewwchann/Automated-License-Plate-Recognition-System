from __future__ import annotations

from dataclasses import dataclass, field
from datetime import UTC, datetime


@dataclass(slots=True)
class JurisdictionFormatRuleSet:
    id: str
    jurisdiction_id: str
    min_length: int
    max_length: int
    patterns: list[str]
    sync_status: str
    version: int
    effective_at: datetime = field(default_factory=lambda: datetime.now(UTC))
    updated_by: str = "system@alpr.local"
