from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, Query
from fastapi.responses import JSONResponse

from api.dependencies.services import get_audit_history_service
from services.audit_history_service import AuditHistoryService

router = APIRouter(tags=["Audit"])
AuditHistoryServiceDep = Annotated[AuditHistoryService, Depends(get_audit_history_service)]
PageQuery = Annotated[int, Query(ge=1)]
PageSizeQuery = Annotated[int, Query(ge=1, le=100)]


@router.get("/audit-logs")
def list_audit_logs(
    service: AuditHistoryServiceDep,
    page: PageQuery = 1,
    pageSize: PageSizeQuery = 50,
    sortBy: str | None = None,
    sortDirection: str = "DESC",
    dateFrom: str | None = None,
    dateTo: str | None = None,
    actorUserId: str | None = None,
    actionType: str | None = None,
) -> JSONResponse:
    try:
        result = service.list_audit_logs(
            page=page,
            page_size=pageSize,
            sort_by=sortBy,
            sort_direction=sortDirection,
            date_from=dateFrom,
            date_to=dateTo,
            actor_user_id=actorUserId,
            action_type=actionType,
        )
    except ValueError as error:
        return JSONResponse(status_code=400, content={"detail": str(error)})
    return JSONResponse(status_code=200, content=result.model_dump(mode="json"))


@router.get("/audit-logs/{entry_id}")
def get_audit_log_entry(entry_id: str, service: AuditHistoryServiceDep) -> JSONResponse:
    result = service.get_audit_log_entry(entry_id)
    if result is None:
        return JSONResponse(status_code=404, content={"detail": "Audit log entry not found"})
    return JSONResponse(status_code=200, content=result.model_dump(mode="json"))


@router.get("/registry/versions")
def list_registry_versions(
    service: AuditHistoryServiceDep,
    page: PageQuery = 1,
    pageSize: PageSizeQuery = 50,
    sortBy: str | None = None,
    sortDirection: str = "DESC",
    jurisdictionId: str | None = None,
    dateFrom: str | None = None,
    dateTo: str | None = None,
    initiatedBy: str | None = None,
) -> JSONResponse:
    try:
        result = service.list_registry_versions(
            page=page,
            page_size=pageSize,
            sort_by=sortBy,
            sort_direction=sortDirection,
            jurisdiction_id=jurisdictionId,
            date_from=dateFrom,
            date_to=dateTo,
            initiated_by=initiatedBy,
        )
    except ValueError as error:
        return JSONResponse(status_code=400, content={"detail": str(error)})
    return JSONResponse(status_code=200, content=result.model_dump(mode="json"))


@router.get("/registry/versions/{version_id}")
def get_registry_version(version_id: str, service: AuditHistoryServiceDep) -> JSONResponse:
    result = service.get_registry_version(version_id)
    if result is None:
        return JSONResponse(status_code=404, content={"detail": "Registry version not found"})
    return JSONResponse(status_code=200, content=result.model_dump(mode="json"))
