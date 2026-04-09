from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, Query, Request
from fastapi.responses import FileResponse, JSONResponse, Response

from api.dependencies.services import get_export_service
from api.schemas.exports import ExportRequest
from services.export_service import ExportService

router = APIRouter(prefix="/exports", tags=["Exports"])
ExportServiceDep = Annotated[ExportService, Depends(get_export_service)]


@router.post("")
def create_export(payload: ExportRequest, service: ExportServiceDep) -> JSONResponse:
    try:
        result = service.create_export(requested_by="admin@alpr.local", payload=payload)
    except ValueError as error:
        return JSONResponse(status_code=400, content={"detail": str(error)})
    return JSONResponse(status_code=202, content=result.model_dump(mode="json"))


@router.get("")
def list_exports(service: ExportServiceDep) -> JSONResponse:
    result = service.list_exports(requested_by="admin@alpr.local")
    return JSONResponse(status_code=200, content=result.model_dump(mode="json"))


@router.get("/{export_id}")
def get_export(export_id: str, service: ExportServiceDep) -> JSONResponse:
    result = service.get_export(export_id=export_id, requested_by="admin@alpr.local")
    if result is None:
        return JSONResponse(status_code=404, content={"detail": "Export job not found"})
    return JSONResponse(status_code=200, content=result.model_dump(mode="json"))


@router.get("/{export_id}/download")
def get_export_download(
    export_id: str,
    service: ExportServiceDep,
    request: Request,
) -> JSONResponse:
    base_url = str(request.base_url).rstrip("/")
    try:
        result = service.get_download(
            export_id=export_id,
            requested_by="admin@alpr.local",
            base_url=base_url,
        )
    except ValueError as error:
        return JSONResponse(status_code=409, content={"detail": str(error)})

    if result is None:
        return JSONResponse(status_code=404, content={"detail": "Export job not found"})
    return JSONResponse(status_code=200, content=result.model_dump(mode="json"))


@router.get("/{export_id}/content")
def download_export_content(
    export_id: str,
    service: ExportServiceDep,
    token: str = Query(min_length=1),
) -> Response:
    try:
        file_path = service.resolve_download_file(
            export_id=export_id,
            token=token,
            requested_by="admin@alpr.local",
        )
    except ValueError as error:
        return JSONResponse(status_code=409, content={"detail": str(error)})

    if file_path is None:
        return JSONResponse(status_code=404, content={"detail": "Export job not found"})

    return FileResponse(path=file_path, filename=file_path.name)
