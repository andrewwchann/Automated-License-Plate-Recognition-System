from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime


@dataclass(slots=True)
class EnforcementRecord:
    id: str
    record_type: str
    recognized_plate: str
    normalized_plate: str
    status: str
    captured_at: datetime
    confidence: float
    location: str | None
    jurisdiction_id: str | None
    evidence_metadata: dict[str, str]
    redaction_applied: bool
