from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, File, Form, UploadFile
from fastapi.responses import JSONResponse

from api.dependencies.services import get_registry_upload_service
from api.schemas.registry_upload import (
    RegistryCommitRequest,
    RegistryCommitStatus,
    RegistryUpdateMode,
)
from services.registry_upload_service import RegistryUploadService

router = APIRouter(prefix="/registry/uploads", tags=["Registry"])
JurisdictionIdForm = Annotated[str, Form(...)]
UpdateModeForm = Annotated[RegistryUpdateMode, Form(...)]
UploadFileForm = Annotated[UploadFile, File(...)]
RegistryUploadServiceDep = Annotated[
    RegistryUploadService,
    Depends(get_registry_upload_service),
]


@router.post("")
async def create_registry_upload(
    jurisdictionId: JurisdictionIdForm,
    mode: UpdateModeForm,
    file: UploadFileForm,
    service: RegistryUploadServiceDep,
) -> JSONResponse:
    try:
        review = service.create_upload(
            jurisdiction_id=jurisdictionId,
            mode=mode,
            source_file_name=file.filename or "upload.csv",
            file_bytes=await file.read(),
            uploaded_by="admin@alpr.local",
        )
    except OverflowError as error:
        return JSONResponse(status_code=413, content={"detail": str(error)})
    except ValueError as error:
        return JSONResponse(status_code=400, content={"detail": str(error)})

    return JSONResponse(status_code=201, content=review.model_dump(mode="json"))


@router.get("/{upload_id}")
def get_registry_upload(
    upload_id: str,
    service: RegistryUploadServiceDep,
) -> JSONResponse:
    review = service.get_upload(upload_id)
    if review is None:
        return JSONResponse(status_code=404, content={"detail": "Upload not found"})
    return JSONResponse(status_code=200, content=review.model_dump(mode="json"))


@router.post("/{upload_id}/commit")
def commit_registry_upload(
    upload_id: str,
    payload: RegistryCommitRequest,
    service: RegistryUploadServiceDep,
) -> JSONResponse:
    result = service.commit_upload(
        upload_id=upload_id,
        decision=payload.decision,
        committed_by="admin@alpr.local",
    )
    if result is None:
        return JSONResponse(status_code=404, content={"detail": "Upload not found"})

    status_code = 200
    if result.status in {RegistryCommitStatus.FAILED, RegistryCommitStatus.UNKNOWN}:
        status_code = 409

    return JSONResponse(status_code=status_code, content=result.model_dump(mode="json"))
