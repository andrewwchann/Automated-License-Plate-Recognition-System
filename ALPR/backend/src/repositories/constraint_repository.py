from __future__ import annotations

import json
from datetime import datetime

from models.jurisdiction_constraint_set import JurisdictionConstraintSet
from repositories.sqlite_store import get_connection


class InMemoryConstraintRepository:
    def __init__(self) -> None:
        pass

    def reset_state(self) -> None:
        with get_connection() as connection:
            connection.execute("DELETE FROM jurisdiction_constraint_sets")
            connection.commit()

    def get_constraint_set(self, jurisdiction_id: str) -> JurisdictionConstraintSet | None:
        with get_connection() as connection:
            row = connection.execute(
                """
                SELECT
                    id,
                    jurisdiction_id,
                    allowed_characters_json,
                    forbidden_substitution_groups_json,
                    sync_status,
                    version,
                    effective_at,
                    updated_by
                FROM jurisdiction_constraint_sets
                WHERE jurisdiction_id = ?
                """,
                (jurisdiction_id,),
            ).fetchone()

        if row is None:
            return None

        return JurisdictionConstraintSet(
            id=row["id"],
            jurisdiction_id=row["jurisdiction_id"],
            allowed_characters=json.loads(row["allowed_characters_json"]),
            forbidden_substitution_groups=json.loads(
                row["forbidden_substitution_groups_json"]
            ),
            sync_status=row["sync_status"],
            version=row["version"],
            effective_at=datetime.fromisoformat(row["effective_at"]),
            updated_by=row["updated_by"],
        )

    def save_constraint_set(self, constraint_set: JurisdictionConstraintSet) -> None:
        with get_connection() as connection:
            connection.execute(
                """
                INSERT INTO jurisdiction_constraint_sets (
                    id,
                    jurisdiction_id,
                    allowed_characters_json,
                    forbidden_substitution_groups_json,
                    sync_status,
                    version,
                    effective_at,
                    updated_by
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT (jurisdiction_id)
                DO UPDATE SET
                    id = excluded.id,
                    allowed_characters_json = excluded.allowed_characters_json,
                    forbidden_substitution_groups_json = (
                        excluded.forbidden_substitution_groups_json
                    ),
                    sync_status = excluded.sync_status,
                    version = excluded.version,
                    effective_at = excluded.effective_at,
                    updated_by = excluded.updated_by
                """,
                (
                    constraint_set.id,
                    constraint_set.jurisdiction_id,
                    json.dumps(constraint_set.allowed_characters),
                    json.dumps(constraint_set.forbidden_substitution_groups),
                    constraint_set.sync_status,
                    constraint_set.version,
                    constraint_set.effective_at.isoformat(),
                    constraint_set.updated_by,
                ),
            )
            connection.commit()
