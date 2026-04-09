from __future__ import annotations

import json
from datetime import datetime

from models.jurisdiction_format_rule_set import JurisdictionFormatRuleSet
from repositories.sqlite_store import get_connection


class InMemoryFormatRuleRepository:
    def __init__(self) -> None:
        pass

    def reset_state(self) -> None:
        with get_connection() as connection:
            connection.execute("DELETE FROM jurisdiction_format_rule_sets")
            connection.commit()

    def get_format_rules(self, jurisdiction_id: str) -> JurisdictionFormatRuleSet | None:
        with get_connection() as connection:
            row = connection.execute(
                """
                SELECT
                    id,
                    jurisdiction_id,
                    min_length,
                    max_length,
                    patterns_json,
                    sync_status,
                    version,
                    effective_at,
                    updated_by
                FROM jurisdiction_format_rule_sets
                WHERE jurisdiction_id = ?
                """,
                (jurisdiction_id,),
            ).fetchone()

        if row is None:
            return None

        return JurisdictionFormatRuleSet(
            id=row["id"],
            jurisdiction_id=row["jurisdiction_id"],
            min_length=row["min_length"],
            max_length=row["max_length"],
            patterns=json.loads(row["patterns_json"]),
            sync_status=row["sync_status"],
            version=row["version"],
            effective_at=datetime.fromisoformat(row["effective_at"]),
            updated_by=row["updated_by"],
        )

    def save_format_rules(self, format_rules: JurisdictionFormatRuleSet) -> None:
        with get_connection() as connection:
            connection.execute(
                """
                INSERT INTO jurisdiction_format_rule_sets (
                    id,
                    jurisdiction_id,
                    min_length,
                    max_length,
                    patterns_json,
                    sync_status,
                    version,
                    effective_at,
                    updated_by
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT (jurisdiction_id)
                DO UPDATE SET
                    id = excluded.id,
                    min_length = excluded.min_length,
                    max_length = excluded.max_length,
                    patterns_json = excluded.patterns_json,
                    sync_status = excluded.sync_status,
                    version = excluded.version,
                    effective_at = excluded.effective_at,
                    updated_by = excluded.updated_by
                """,
                (
                    format_rules.id,
                    format_rules.jurisdiction_id,
                    format_rules.min_length,
                    format_rules.max_length,
                    json.dumps(format_rules.patterns),
                    format_rules.sync_status,
                    format_rules.version,
                    format_rules.effective_at.isoformat(),
                    format_rules.updated_by,
                ),
            )
            connection.commit()
