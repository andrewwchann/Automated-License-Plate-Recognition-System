from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, Request
from fastapi.responses import JSONResponse

from api.dependencies.services import get_auth_service
from api.schemas.auth import LoginRequest
from services.auth_service import InMemoryAuthService

router = APIRouter(prefix="/auth", tags=["Auth"])
AuthServiceDep = Annotated[InMemoryAuthService, Depends(get_auth_service)]


@router.post("/login")
def login(
    payload: LoginRequest,
    request: Request,
    auth_service: AuthServiceDep,
) -> JSONResponse:
    source = request.client.host if request.client else "unknown"
    outcome = auth_service.authenticate(payload.identifier, payload.password, source=source)

    if outcome.status_code == 401:
        return JSONResponse(
            status_code=401,
            content={"detail": outcome.message or "Invalid credentials"},
        )

    if outcome.status_code == 403 and outcome.payload is not None:
        return JSONResponse(status_code=403, content=outcome.payload.model_dump(mode="json"))

    if outcome.payload is None or outcome.session_token is None:
        return JSONResponse(
            status_code=503,
            content={"detail": "Authentication service unavailable"},
        )

    content = outcome.payload.model_dump(mode="json")
    json_response = JSONResponse(status_code=200, content=content)
    json_response.set_cookie(
        key="alpr_session",
        value=outcome.session_token,
        httponly=True,
        samesite="lax",
        secure=_is_secure_request(request),
        max_age=8 * 60 * 60,
    )
    return json_response


def _is_secure_request(request: Request) -> bool:
    forwarded_proto = request.headers.get("x-forwarded-proto", "").split(",")[0].strip().lower()
    if forwarded_proto:
        return forwarded_proto == "https"
    return request.url.scheme == "https"
