from __future__ import annotations

import json
import os
from pathlib import Path
from uuid import uuid4

from models.jurisdiction_constraint_set import JurisdictionConstraintSet


class InMemoryConstraintRepository:
    def __init__(self) -> None:
        self._state_file = Path(
            os.environ.get(
                "ALPR_CONSTRAINT_STATE_FILE",
                Path(__file__).resolve().parents[2] / ".data" / "constraint_state.json",
            )
        )
        self._sets_by_jurisdiction: dict[str, JurisdictionConstraintSet] = {}
        self._load_state()

    def reset_state(self) -> None:
        self._sets_by_jurisdiction.clear()
        self._save_state()

    def get_constraint_set(self, jurisdiction_id: str) -> JurisdictionConstraintSet | None:
        return self._sets_by_jurisdiction.get(jurisdiction_id)

    def save_constraint_set(self, constraint_set: JurisdictionConstraintSet) -> None:
        self._sets_by_jurisdiction[constraint_set.jurisdiction_id] = constraint_set
        self._save_state()

    def get_or_create_default(self, jurisdiction_id: str) -> JurisdictionConstraintSet:
        existing = self.get_constraint_set(jurisdiction_id)
        if existing:
            return existing

        default = JurisdictionConstraintSet(
            id=str(uuid4()),
            jurisdiction_id=jurisdiction_id,
            allowed_characters=list("ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"),
            forbidden_substitution_groups=[],
            sync_status="SYNCED",
            version=1,
        )
        self.save_constraint_set(default)
        return default

    def _load_state(self) -> None:
        if not self._state_file.exists():
            return
        try:
            payload = json.loads(self._state_file.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            return

        for raw in payload.get("constraint_sets", []):
            constraint_set = JurisdictionConstraintSet(
                id=raw["id"],
                jurisdiction_id=raw["jurisdiction_id"],
                allowed_characters=raw["allowed_characters"],
                forbidden_substitution_groups=raw["forbidden_substitution_groups"],
                sync_status=raw["sync_status"],
                version=raw["version"],
            )
            self._sets_by_jurisdiction[constraint_set.jurisdiction_id] = constraint_set

    def _save_state(self) -> None:
        self._state_file.parent.mkdir(parents=True, exist_ok=True)
        payload = {
            "constraint_sets": [
                {
                    "id": constraint_set.id,
                    "jurisdiction_id": constraint_set.jurisdiction_id,
                    "allowed_characters": constraint_set.allowed_characters,
                    "forbidden_substitution_groups": constraint_set.forbidden_substitution_groups,
                    "sync_status": constraint_set.sync_status,
                    "version": constraint_set.version,
                }
                for constraint_set in self._sets_by_jurisdiction.values()
            ]
        }
        temp_file = self._state_file.with_suffix(".tmp")
        temp_file.write_text(json.dumps(payload, indent=2), encoding="utf-8")
        temp_file.replace(self._state_file)
