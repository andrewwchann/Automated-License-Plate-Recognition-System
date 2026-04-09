from __future__ import annotations

from pydantic import BaseModel, Field


class ConstraintSetInput(BaseModel):
    allowedCharacters: list[str]
    forbiddenSubstitutionGroups: list[list[str]] = Field(default_factory=list)


class ConstraintSetResponse(ConstraintSetInput):
    id: str
    syncStatus: str
    version: int
