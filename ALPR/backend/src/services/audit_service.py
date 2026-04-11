from __future__ import annotations

import json
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from uuid import uuid4

from lib.security_policy import is_sensitive_metadata_key
from repositories.sqlite_store import get_connection


@dataclass(slots=True)
class AuditEvent:
    id: str
    action_type: str
    summary: str
    created_at: datetime
    metadata: dict[str, str]


class InMemoryAuditService:
    def __init__(self) -> None:
        pass

    def record(
        self,
        action_type: str,
        summary: str,
        metadata: dict[str, str] | None = None,
    ) -> None:
        event_id = str(uuid4())
        created_at = datetime.now().astimezone().isoformat()
        sanitized_metadata = self._sanitize_metadata(metadata)
        with get_connection() as connection:
            connection.execute(
                """
                INSERT INTO audit_events (
                    id,
                    action_type,
                    summary,
                    created_at,
                    metadata_json
                ) VALUES (?, ?, ?, ?, ?)
                """,
                (
                    event_id,
                    action_type,
                    summary,
                    created_at,
                    json.dumps(sanitized_metadata),
                ),
            )
            connection.commit()

    def list_events(self) -> list[AuditEvent]:
        with get_connection() as connection:
            rows = connection.execute(
                """
                SELECT id, action_type, summary, created_at, metadata_json
                FROM audit_events
                ORDER BY created_at ASC
                """
            ).fetchall()

        return [
            AuditEvent(
                id=row["id"],
                action_type=row["action_type"],
                summary=row["summary"],
                created_at=datetime.fromisoformat(row["created_at"]),
                metadata=json.loads(row["metadata_json"]),
            )
            for row in rows
        ]

    def clear(self) -> None:
        with get_connection() as connection:
            connection.execute("DELETE FROM audit_events")
            connection.commit()

    def purge_older_than_days(self, *, days: int, now: datetime | None = None) -> int:
        cutoff = (now or datetime.now(UTC)) - timedelta(days=days)
        with get_connection() as connection:
            cursor = connection.execute(
                "DELETE FROM audit_events WHERE created_at < ?",
                (cutoff.isoformat(),),
            )
            connection.commit()
            return int(cursor.rowcount or 0)

    def _sanitize_metadata(self, metadata: dict[str, str] | None) -> dict[str, str]:
        if metadata is None:
            return {}

        sanitized: dict[str, str] = {}
        for key, value in metadata.items():
            normalized_key = key.strip()[:64]
            if not normalized_key:
                continue
            if is_sensitive_metadata_key(normalized_key):
                sanitized[normalized_key] = "[REDACTED]"
                continue
            sanitized[normalized_key] = str(value).strip()[:256]
        return sanitized
