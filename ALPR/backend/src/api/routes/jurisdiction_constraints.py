from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse

from api.dependencies.services import get_constraint_rule_service
from api.schemas.constraint_rules import ConstraintSetInput
from services.constraint_rule_service import ConstraintRuleService

router = APIRouter(prefix="/jurisdictions/{jurisdiction_id}/constraints", tags=["Rules"])
ConstraintRuleServiceDep = Annotated[ConstraintRuleService, Depends(get_constraint_rule_service)]


@router.get("")
def get_jurisdiction_constraints(
    jurisdiction_id: str,
    service: ConstraintRuleServiceDep,
) -> JSONResponse:
    response = service.get_constraints(jurisdiction_id)
    if response is None:
        return JSONResponse(status_code=404, content={"detail": "Constraint set not configured"})
    return JSONResponse(status_code=200, content=response.model_dump(mode="json"))


@router.put("")
def save_jurisdiction_constraints(
    jurisdiction_id: str,
    payload: ConstraintSetInput,
    service: ConstraintRuleServiceDep,
) -> JSONResponse:
    try:
        response = service.save_constraints(
            jurisdiction_id=jurisdiction_id,
            payload=payload,
            updated_by="admin@alpr.local",
        )
    except ValueError as error:
        return JSONResponse(status_code=400, content={"detail": str(error)})

    if response is None:
        return JSONResponse(status_code=404, content={"detail": "Jurisdiction not found"})
    return JSONResponse(status_code=200, content=response.model_dump(mode="json"))
