from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, Query
from fastapi.responses import JSONResponse

from api.dependencies.services import get_record_review_service
from services.record_review_service import RecordReviewService

router = APIRouter(tags=["Records"])
RecordReviewServiceDep = Annotated[RecordReviewService, Depends(get_record_review_service)]
PageQuery = Annotated[int, Query(ge=1)]
PageSizeQuery = Annotated[int, Query(ge=1, le=100)]


@router.get("/registry/records")
def list_registry_records(
    service: RecordReviewServiceDep,
    page: PageQuery = 1,
    pageSize: PageSizeQuery = 50,
    sortBy: str | None = None,
    sortDirection: str = "DESC",
    jurisdictionId: str | None = None,
    search: str | None = None,
    permitType: str | None = None,
    zone: str | None = None,
    notes: str | None = None,
    expiryStatus: str | None = None,
) -> JSONResponse:
    result = service.list_registry_records(
        page=page,
        page_size=pageSize,
        search=search,
        jurisdiction_id=jurisdictionId,
        permit_type=permitType,
        zone=zone,
        notes=notes,
        sort_by=sortBy,
        sort_direction=sortDirection,
    )
    return JSONResponse(status_code=200, content=result.model_dump(mode="json"))


@router.get("/registry/records/filter-options")
def get_registry_filter_options(
    service: RecordReviewServiceDep,
    jurisdictionId: str | None = None,
) -> JSONResponse:
    result = service.get_registry_filter_options(jurisdiction_id=jurisdictionId)
    return JSONResponse(status_code=200, content=result.model_dump(mode="json"))


@router.get("/registry/records/{record_id}")
def get_registry_record(record_id: str, service: RecordReviewServiceDep) -> JSONResponse:
    result = service.get_registry_record(record_id)
    if result is None:
        return JSONResponse(status_code=404, content={"detail": "Record not found"})
    return JSONResponse(status_code=200, content=result.model_dump(mode="json"))


@router.get("/enforcement/records")
def list_enforcement_records(
    service: RecordReviewServiceDep,
    page: PageQuery = 1,
    pageSize: PageSizeQuery = 25,
    sortBy: str | None = None,
    sortDirection: str = "DESC",
    recordType: str | None = None,
    status: str | None = None,
    search: str | None = None,
    dateFrom: str | None = None,
    dateTo: str | None = None,
) -> JSONResponse:
    result = service.list_enforcement_records(
        page=page,
        page_size=pageSize,
        record_type=recordType,
        search=search,
        status=status,
        sort_by=sortBy,
        sort_direction=sortDirection,
    )
    return JSONResponse(status_code=200, content=result.model_dump(mode="json"))


@router.get("/enforcement/records/{record_id}")
def get_enforcement_record(record_id: str, service: RecordReviewServiceDep) -> JSONResponse:
    result = service.get_enforcement_record(record_id)
    if result is None:
        return JSONResponse(status_code=404, content={"detail": "Record not found"})
    return JSONResponse(status_code=200, content=result.model_dump(mode="json"))
