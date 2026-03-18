from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse

from api.dependencies.services import get_format_rule_service
from api.schemas.format_rules import FormatRuleSetInput
from services.format_rule_service import FormatRuleService

router = APIRouter(prefix="/jurisdictions/{jurisdiction_id}/format-rules", tags=["Rules"])
FormatRuleServiceDep = Annotated[FormatRuleService, Depends(get_format_rule_service)]


@router.get("")
def get_jurisdiction_format_rules(
    jurisdiction_id: str,
    service: FormatRuleServiceDep,
) -> JSONResponse:
    response = service.get_format_rules(jurisdiction_id)
    if response is None:
        return JSONResponse(status_code=404, content={"detail": "Format rule set not configured"})
    return JSONResponse(status_code=200, content=response.model_dump(mode="json"))


@router.put("")
def save_jurisdiction_format_rules(
    jurisdiction_id: str,
    payload: FormatRuleSetInput,
    service: FormatRuleServiceDep,
) -> JSONResponse:
    try:
        response = service.save_format_rules(
            jurisdiction_id=jurisdiction_id,
            payload=payload,
            updated_by="admin@alpr.local",
        )
    except ValueError as error:
        return JSONResponse(status_code=400, content={"detail": str(error)})

    if response is None:
        return JSONResponse(status_code=404, content={"detail": "Jurisdiction not found"})
    return JSONResponse(status_code=200, content=response.model_dump(mode="json"))
