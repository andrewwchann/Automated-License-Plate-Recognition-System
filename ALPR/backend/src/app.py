from __future__ import annotations

import logging
from time import monotonic

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.requests import Request
from fastapi.responses import JSONResponse, Response

from api.dependencies.services import (
    get_audit_service,
    get_data_governance_service,
    get_security_policy_service,
)
from api.routes.audit_history import router as audit_history_router
from api.routes.auth import router as auth_router
from api.routes.exports import router as exports_router
from api.routes.jurisdiction_constraints import router as jurisdiction_constraints_router
from api.routes.jurisdiction_format_rules import router as jurisdiction_format_rules_router
from api.routes.jurisdictions import router as jurisdictions_router
from api.routes.records import router as records_router
from api.routes.registry_uploads import router as registry_upload_router
from api.routes.users import router as users_router
from lib.security_policy import is_local_host

logger = logging.getLogger("alpr.security")
_LOGGED_ADMIN_PATH_PREFIXES = (
    "/users",
    "/registry",
    "/enforcement",
    "/audit-logs",
    "/exports",
    "/jurisdictions",
    "/constraints",
    "/format-rules",
)

app = FastAPI(title="ALPR Backend", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5173", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(auth_router)
app.include_router(jurisdictions_router)
app.include_router(jurisdiction_constraints_router)
app.include_router(jurisdiction_format_rules_router)
app.include_router(registry_upload_router)
app.include_router(records_router)
app.include_router(users_router)
app.include_router(audit_history_router)
app.include_router(exports_router)


@app.middleware("http")
async def security_and_access_middleware(request: Request, call_next) -> Response:
    policy = get_security_policy_service()
    if _should_block_insecure_request(request=request, enforce_tls=policy.enforce_tls):
        return JSONResponse(
            status_code=426,
            content={"detail": "HTTPS is required for this endpoint"},
        )

    started = monotonic()
    status_code = 500
    try:
        response = await call_next(request)
        status_code = response.status_code
    except Exception:
        _record_access_event(request=request, status_code=status_code, elapsed_ms=started)
        raise

    _record_access_event(request=request, status_code=status_code, elapsed_ms=started)
    _enforce_governance_policies_if_due(now=started)
    return response


@app.on_event("startup")
def enforce_governance_on_startup() -> None:
    get_data_governance_service().enforce_policies()


@app.get("/health", tags=["system"])
def health() -> dict[str, str]:
    return {"status": "ok"}


_last_policy_run = 0.0


def _enforce_governance_policies_if_due(*, now: float) -> None:
    global _last_policy_run
    policy = get_security_policy_service()
    if now - _last_policy_run < float(policy.maintenance_interval_seconds):
        return
    get_data_governance_service().enforce_policies()
    _last_policy_run = now


def _record_access_event(*, request: Request, status_code: int, elapsed_ms: float) -> None:
    if request.url.path == "/health":
        return

    duration_ms = int((monotonic() - elapsed_ms) * 1000)
    metadata = {
        "method": request.method,
        "path": request.url.path,
        "statusCode": str(status_code),
        "durationMs": str(duration_ms),
        "sourceIp": request.client.host if request.client else "unknown",
    }

    logger.info(
        "access method=%s path=%s status=%s duration_ms=%s",
        request.method,
        request.url.path,
        status_code,
        duration_ms,
    )

    audit_service = get_audit_service()
    if _is_admin_path(request.url.path):
        if request.method in {"POST", "PUT", "PATCH", "DELETE"}:
            action_type = "ADMIN_ACTION"
        else:
            action_type = "ADMIN_ACCESS"
        audit_service.record(
            action_type=action_type,
            summary=f"{request.method} {request.url.path}",
            metadata=metadata,
        )


def _should_block_insecure_request(*, request: Request, enforce_tls: bool) -> bool:
    if not enforce_tls:
        return False

    host = request.headers.get("host")
    policy = get_security_policy_service()
    if policy.allow_insecure_localhost and is_local_host(host):
        return False

    forwarded_proto = request.headers.get("x-forwarded-proto", "").split(",")[0].strip().lower()
    if forwarded_proto == "https":
        return False

    return request.url.scheme != "https"


def _is_admin_path(path: str) -> bool:
    return any(path.startswith(prefix) for prefix in _LOGGED_ADMIN_PATH_PREFIXES)
