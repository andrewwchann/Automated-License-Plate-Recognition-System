from __future__ import annotations

from pydantic import BaseModel


class RegistryRecordResponse(BaseModel):
    id: str
    jurisdictionId: str
    normalizedPlate: str
    permitType: str | None = None
    expiryDate: str | None = None
    zone: str | None = None
    notes: str | None = None
    updatedAt: str


class RegistryRecordPageResponse(BaseModel):
    items: list[RegistryRecordResponse]
    page: int
    pageSize: int
    total: int


class RegistryFilterOptionsResponse(BaseModel):
    permitTypes: list[str]
    zones: list[str]


class EnforcementRecordResponse(BaseModel):
    id: str
    recordType: str
    recognizedPlate: str
    normalizedPlate: str
    status: str
    capturedAt: str
    confidence: float
    location: str | None = None
    evidenceMetadata: dict[str, str]
    redactionApplied: bool


class EnforcementRecordPageResponse(BaseModel):
    items: list[EnforcementRecordResponse]
    page: int
    pageSize: int
    total: int
