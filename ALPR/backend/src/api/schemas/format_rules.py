from __future__ import annotations

from pydantic import BaseModel


class FormatRuleSetInput(BaseModel):
    minLength: int
    maxLength: int
    patterns: list[str]


class FormatRuleSetResponse(FormatRuleSetInput):
    id: str
    syncStatus: str
    version: int
