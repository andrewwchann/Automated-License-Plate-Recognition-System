from __future__ import annotations

from enum import StrEnum

from pydantic import BaseModel


class RegistryUpdateMode(StrEnum):
    REPLACE = "REPLACE"
    MERGE = "MERGE"


class RegistryUploadRowStatus(StrEnum):
    ACCEPTED = "ACCEPTED"
    REJECTED = "REJECTED"


class RegistryUploadStatus(StrEnum):
    PARSED = "PARSED"
    REVIEW_READY = "REVIEW_READY"
    FAILED = "FAILED"
    UNKNOWN = "UNKNOWN"


class RegistryUploadRowResultResponse(BaseModel):
    rowReference: str
    status: RegistryUploadRowStatus
    rawPlate: str
    normalizedPlate: str | None
    permitType: str | None = None
    expiryDate: str | None = None
    zone: str | None = None
    notes: str | None = None
    rejectionReason: str | None = None
    normalizationChanged: bool
    normalizedBefore: str | None = None
    normalizedAfter: str | None = None


class RegistryUploadReviewResponse(BaseModel):
    id: str
    jurisdictionId: str
    mode: RegistryUpdateMode
    status: RegistryUploadStatus
    totalRows: int
    acceptedRows: int
    rejectedRows: int
    duplicateResolution: str
    rowResults: list[RegistryUploadRowResultResponse]


class RegistryCommitDecision(StrEnum):
    COMMIT_ACCEPTED_ROWS = "COMMIT_ACCEPTED_ROWS"
    CANCEL = "CANCEL"


class RegistryCommitRequest(BaseModel):
    decision: RegistryCommitDecision


class RegistryCommitStatus(StrEnum):
    COMMITTED = "COMMITTED"
    CANCELLED = "CANCELLED"
    FAILED = "FAILED"
    UNKNOWN = "UNKNOWN"


class RegistryCommitResultResponse(BaseModel):
    decision: RegistryCommitDecision
    status: RegistryCommitStatus
    registryVersionId: str | None = None
    message: str | None = None
