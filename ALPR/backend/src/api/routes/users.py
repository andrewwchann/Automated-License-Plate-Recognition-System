from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, Header
from fastapi.responses import JSONResponse

from api.dependencies.services import get_user_role_service
from api.schemas.users import UserCreateRequest, UserRoleChangeRequest
from models.user_account import UserRole
from services.user_role_service import UserRoleService

router = APIRouter(prefix="/users", tags=["Users"])
UserRoleServiceDep = Annotated[UserRoleService, Depends(get_user_role_service)]


@router.get("")
def list_users(service: UserRoleServiceDep) -> JSONResponse:
    result = service.list_users()
    return JSONResponse(status_code=200, content=result.model_dump(mode="json"))


@router.post("")
def create_user(
    payload: UserCreateRequest,
    service: UserRoleServiceDep,
    acting_user_id: Annotated[str | None, Header(alias="X-Acting-User-Id")] = None,
) -> JSONResponse:
    if not acting_user_id:
        return JSONResponse(status_code=400, content={"detail": "Missing acting user context"})

    try:
        result = service.create_user(
            email=payload.email,
            display_name=payload.displayName,
            role=UserRole(payload.role),
            password=payload.password,
            acting_user_id=acting_user_id,
        )
    except ValueError as error:
        detail = str(error)
        if "already exists" in detail:
            return JSONResponse(status_code=409, content={"detail": detail})
        return JSONResponse(status_code=400, content={"detail": detail})

    return JSONResponse(status_code=201, content=result.model_dump(mode="json"))


@router.patch("/{user_id}/role")
def change_user_role(
    user_id: str,
    payload: UserRoleChangeRequest,
    service: UserRoleServiceDep,
    acting_user_id: Annotated[str | None, Header(alias="X-Acting-User-Id")] = None,
) -> JSONResponse:
    if not acting_user_id:
        return JSONResponse(status_code=400, content={"detail": "Missing acting user context"})

    try:
        result = service.change_user_role(
            target_user_id=user_id,
            target_role=UserRole(payload.role),
            acting_user_id=acting_user_id,
        )
    except ValueError as error:
        return JSONResponse(status_code=400, content={"detail": str(error)})

    if result is None:
        return JSONResponse(status_code=404, content={"detail": "User not found"})
    return JSONResponse(status_code=200, content=result.model_dump(mode="json"))
