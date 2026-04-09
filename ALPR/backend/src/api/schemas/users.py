from __future__ import annotations

from typing import Literal

from pydantic import BaseModel


class ManageableUserSummary(BaseModel):
    id: str
    email: str
    displayName: str
    role: Literal["ADMIN", "OPERATOR"]
    status: Literal["ACTIVE", "DISABLED"]


class UserListResponse(BaseModel):
    users: list[ManageableUserSummary]


class UserRoleChangeRequest(BaseModel):
    role: Literal["ADMIN", "OPERATOR"]


class UserRoleChangeResult(BaseModel):
    user: ManageableUserSummary
    effectiveOnNextLogin: bool
    message: str | None = None


class UserCreateRequest(BaseModel):
    email: str
    displayName: str
    role: Literal["ADMIN", "OPERATOR"]
    password: str


class UserCreateResult(BaseModel):
    user: ManageableUserSummary
    message: str | None = None
