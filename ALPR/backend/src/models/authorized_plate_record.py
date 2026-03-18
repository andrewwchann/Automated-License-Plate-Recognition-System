from __future__ import annotations

from dataclasses import dataclass


@dataclass(slots=True)
class AuthorizedPlateRecord:
    id: str
    jurisdiction_id: str
    normalized_plate: str
    permit_type: str | None
    expiry_date: str | None
    zone: str | None
    notes: str | None
    source_version_id: str
