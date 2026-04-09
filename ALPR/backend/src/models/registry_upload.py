from __future__ import annotations

from dataclasses import dataclass, field
from datetime import UTC, datetime

from models.registry_upload_row_result import RegistryUploadRowResult


@dataclass(slots=True)
class RegistryUpload:
    id: str
    jurisdiction_id: str
    mode: str
    status: str
    uploaded_by: str
    source_file_name: str
    row_count: int
    accepted_count: int
    rejected_count: int
    duplicate_resolution_summary: str
    row_results: list[RegistryUploadRowResult] = field(default_factory=list)
    created_at: datetime = field(default_factory=lambda: datetime.now(UTC))
    updated_at: datetime = field(default_factory=lambda: datetime.now(UTC))
