from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
from enum import StrEnum


class SessionClientType(StrEnum):
    ADMIN_WEB = "ADMIN_WEB"


@dataclass(slots=True)
class AuthSession:
    id: str
    user_id: str
    issued_at: datetime
    expires_at: datetime
    client_type: SessionClientType
    client_metadata: dict[str, str]
