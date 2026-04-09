from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse

from api.dependencies.services import get_registry_repository
from repositories.registry_repository import InMemoryRegistryRepository

router = APIRouter(prefix="/jurisdictions", tags=["Rules"])
RegistryRepositoryDep = Annotated[
    InMemoryRegistryRepository,
    Depends(get_registry_repository),
]


@router.get("")
def list_jurisdictions(repository: RegistryRepositoryDep) -> JSONResponse:
    items = [
        {
            "id": jurisdiction.id,
            "code": jurisdiction.code,
            "name": jurisdiction.name,
            "status": jurisdiction.status,
        }
        for jurisdiction in repository.list_jurisdictions()
    ]
    return JSONResponse(status_code=200, content={"items": items})
