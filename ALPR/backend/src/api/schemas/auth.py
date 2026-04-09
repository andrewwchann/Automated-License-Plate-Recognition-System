from __future__ import annotations

from enum import StrEnum

from pydantic import BaseModel, Field


class LoginRequest(BaseModel):
    identifier: str = Field(min_length=1)
    password: str = Field(min_length=1)


class Role(StrEnum):
    ADMIN = "ADMIN"
    OPERATOR = "OPERATOR"


class SessionStatus(StrEnum):
    ACTIVE = "ACTIVE"
    DENIED_NON_ADMIN = "DENIED_NON_ADMIN"


class UserSummary(BaseModel):
    id: str
    email: str
    displayName: str
    status: str
    mfaEnabled: bool


class LoginResponse(BaseModel):
    user: UserSummary
    role: Role
    sessionStatus: SessionStatus
    redirectTo: str | None = None
