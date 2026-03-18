from __future__ import annotations

import json
import os
from pathlib import Path

from models.jurisdiction_format_rule_set import JurisdictionFormatRuleSet


class InMemoryFormatRuleRepository:
    def __init__(self) -> None:
        self._state_file = Path(
            os.environ.get(
                "ALPR_FORMAT_RULE_STATE_FILE",
                Path(__file__).resolve().parents[2] / ".data" / "format_rule_state.json",
            )
        )
        self._sets_by_jurisdiction: dict[str, JurisdictionFormatRuleSet] = {}
        self._load_state()

    def reset_state(self) -> None:
        self._sets_by_jurisdiction.clear()
        self._save_state()

    def get_format_rules(self, jurisdiction_id: str) -> JurisdictionFormatRuleSet | None:
        return self._sets_by_jurisdiction.get(jurisdiction_id)

    def save_format_rules(self, format_rules: JurisdictionFormatRuleSet) -> None:
        self._sets_by_jurisdiction[format_rules.jurisdiction_id] = format_rules
        self._save_state()

    def _load_state(self) -> None:
        if not self._state_file.exists():
            return
        try:
            payload = json.loads(self._state_file.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            return

        for raw in payload.get("format_rule_sets", []):
            format_rule_set = JurisdictionFormatRuleSet(
                id=raw["id"],
                jurisdiction_id=raw["jurisdiction_id"],
                min_length=raw["min_length"],
                max_length=raw["max_length"],
                patterns=raw["patterns"],
                sync_status=raw["sync_status"],
                version=raw["version"],
            )
            self._sets_by_jurisdiction[format_rule_set.jurisdiction_id] = format_rule_set

    def _save_state(self) -> None:
        self._state_file.parent.mkdir(parents=True, exist_ok=True)
        payload = {
            "format_rule_sets": [
                {
                    "id": rule_set.id,
                    "jurisdiction_id": rule_set.jurisdiction_id,
                    "min_length": rule_set.min_length,
                    "max_length": rule_set.max_length,
                    "patterns": rule_set.patterns,
                    "sync_status": rule_set.sync_status,
                    "version": rule_set.version,
                }
                for rule_set in self._sets_by_jurisdiction.values()
            ]
        }
        temp_file = self._state_file.with_suffix(".tmp")
        temp_file.write_text(json.dumps(payload, indent=2), encoding="utf-8")
        temp_file.replace(self._state_file)
