from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime


@dataclass(slots=True)
class RegistryVersion:
    id: str
    jurisdiction_id: str
    version_label: str
    committed_by: str
    committed_at: datetime
    source_upload_id: str
    status: str
