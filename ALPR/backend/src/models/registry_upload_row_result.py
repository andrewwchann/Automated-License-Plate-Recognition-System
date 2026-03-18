from __future__ import annotations

from dataclasses import dataclass, field


@dataclass(slots=True)
class RegistryUploadRowResult:
    id: str
    upload_id: str
    row_reference: str
    raw_plate: str
    normalized_plate: str | None
    status: str
    rejection_reason: str | None
    normalization_changed: bool
    normalized_before: str | None = None
    normalized_after: str | None = None
    metadata_snapshot: dict[str, str | None] = field(default_factory=dict)
