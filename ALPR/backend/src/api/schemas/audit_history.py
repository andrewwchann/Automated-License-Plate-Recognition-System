from __future__ import annotations

from pydantic import BaseModel


class AuditActorSummary(BaseModel):
    id: str | None = None
    email: str | None = None
    displayName: str | None = None


class AuditLogEntry(BaseModel):
    id: str
    actor: AuditActorSummary | None = None
    actionType: str
    targetType: str
    targetId: str | None = None
    summary: str
    before: dict[str, str] | None = None
    after: dict[str, str] | None = None
    changeSummary: list[dict[str, str]] | None = None
    redactionApplied: bool = False
    redactionNote: str | None = None
    createdAt: str


class AuditLogPage(BaseModel):
    items: list[AuditLogEntry]
    page: int
    pageSize: int
    total: int


class RegistryVersionSummary(BaseModel):
    id: str
    jurisdictionId: str
    createdAt: str
    initiatedBy: AuditActorSummary | None = None
    summary: str


class RegistryVersionDetail(RegistryVersionSummary):
    diff: list[dict[str, str]]
    metadata: dict[str, str] = {}
    redactionApplied: bool = False
    redactionNote: str | None = None


class RegistryVersionPage(BaseModel):
    items: list[RegistryVersionSummary]
    page: int
    pageSize: int
    total: int
