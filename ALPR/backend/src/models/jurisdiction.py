from __future__ import annotations

from dataclasses import dataclass


@dataclass(slots=True)
class Jurisdiction:
    id: str
    code: str
    name: str
    status: str = "ACTIVE"
