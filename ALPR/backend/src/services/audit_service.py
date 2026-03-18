from __future__ import annotations

from dataclasses import dataclass
from datetime import UTC, datetime


@dataclass(slots=True)
class AuditEvent:
    action_type: str
    summary: str
    created_at: datetime
    metadata: dict[str, str]


class InMemoryAuditService:
    def __init__(self) -> None:
        self._events: list[AuditEvent] = []

    def record(
        self,
        action_type: str,
        summary: str,
        metadata: dict[str, str] | None = None,
    ) -> None:
        self._events.append(
            AuditEvent(
                action_type=action_type,
                summary=summary,
                created_at=datetime.now(UTC),
                metadata=metadata or {},
            )
        )

    def list_events(self) -> list[AuditEvent]:
        return list(self._events)

    def clear(self) -> None:
        self._events.clear()
