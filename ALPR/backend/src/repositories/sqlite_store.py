from __future__ import annotations

import os
import sqlite3
from collections.abc import Iterator
from contextlib import contextmanager
from pathlib import Path

from lib.security_policy import get_security_policy

_DB_PATH = Path(
    os.environ.get(
        "ALPR_DB_FILE",
        Path(__file__).resolve().parents[2] / ".data" / "alpr.db",
    )
)


@contextmanager
def get_connection() -> Iterator[sqlite3.Connection]:
    _DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    _ensure_db_permissions()
    connection = sqlite3.connect(_DB_PATH)
    try:
        _ensure_db_permissions()
        connection.row_factory = sqlite3.Row
        connection.execute("PRAGMA foreign_keys = ON")
        connection.execute("PRAGMA secure_delete = ON")
        connection.execute("PRAGMA temp_store = MEMORY")
        ensure_schema(connection)
        yield connection
    finally:
        connection.close()


def _ensure_db_permissions() -> None:
    if _DB_PATH.exists():
        desired_mode = get_security_policy().db_file_mode
        current_mode = _DB_PATH.stat().st_mode & 0o777
        if current_mode != desired_mode:
            _DB_PATH.chmod(desired_mode)


def ensure_schema(connection: sqlite3.Connection) -> None:
    connection.executescript(
        """
        CREATE TABLE IF NOT EXISTS jurisdictions (
            id TEXT PRIMARY KEY,
            code TEXT NOT NULL,
            name TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'ACTIVE'
        );

        CREATE TABLE IF NOT EXISTS registry_uploads (
            id TEXT PRIMARY KEY,
            jurisdiction_id TEXT NOT NULL,
            mode TEXT NOT NULL,
            status TEXT NOT NULL,
            uploaded_by TEXT NOT NULL,
            source_file_name TEXT NOT NULL,
            row_count INTEGER NOT NULL,
            accepted_count INTEGER NOT NULL,
            rejected_count INTEGER NOT NULL,
            duplicate_resolution_summary TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (jurisdiction_id) REFERENCES jurisdictions(id)
        );

        CREATE TABLE IF NOT EXISTS registry_upload_rows (
            id TEXT PRIMARY KEY,
            upload_id TEXT NOT NULL,
            row_reference TEXT NOT NULL,
            raw_plate TEXT NOT NULL,
            normalized_plate TEXT,
            status TEXT NOT NULL,
            rejection_reason TEXT,
            normalization_changed INTEGER NOT NULL,
            normalized_before TEXT,
            normalized_after TEXT,
            metadata_snapshot_json TEXT NOT NULL,
            FOREIGN KEY (upload_id) REFERENCES registry_uploads(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS registry_versions (
            id TEXT PRIMARY KEY,
            jurisdiction_id TEXT NOT NULL,
            version_label TEXT NOT NULL,
            committed_by TEXT NOT NULL,
            committed_at TEXT NOT NULL,
            source_upload_id TEXT NOT NULL,
            status TEXT NOT NULL,
            FOREIGN KEY (jurisdiction_id) REFERENCES jurisdictions(id),
            FOREIGN KEY (source_upload_id) REFERENCES registry_uploads(id)
        );

        CREATE TABLE IF NOT EXISTS registry_records (
            id TEXT PRIMARY KEY,
            jurisdiction_id TEXT NOT NULL,
            normalized_plate TEXT NOT NULL,
            permit_type TEXT,
            expiry_date TEXT,
            zone TEXT,
            notes TEXT,
            source_version_id TEXT NOT NULL,
            UNIQUE(jurisdiction_id, normalized_plate),
            FOREIGN KEY (jurisdiction_id) REFERENCES jurisdictions(id),
            FOREIGN KEY (source_version_id) REFERENCES registry_versions(id)
        );

        CREATE TABLE IF NOT EXISTS jurisdiction_constraint_sets (
            id TEXT PRIMARY KEY,
            jurisdiction_id TEXT NOT NULL UNIQUE,
            allowed_characters_json TEXT NOT NULL,
            forbidden_substitution_groups_json TEXT NOT NULL,
            sync_status TEXT NOT NULL,
            version INTEGER NOT NULL,
            effective_at TEXT NOT NULL,
            updated_by TEXT NOT NULL,
            FOREIGN KEY (jurisdiction_id) REFERENCES jurisdictions(id)
        );

        CREATE TABLE IF NOT EXISTS jurisdiction_format_rule_sets (
            id TEXT PRIMARY KEY,
            jurisdiction_id TEXT NOT NULL UNIQUE,
            min_length INTEGER NOT NULL,
            max_length INTEGER NOT NULL,
            patterns_json TEXT NOT NULL,
            sync_status TEXT NOT NULL,
            version INTEGER NOT NULL,
            effective_at TEXT NOT NULL,
            updated_by TEXT NOT NULL,
            FOREIGN KEY (jurisdiction_id) REFERENCES jurisdictions(id)
        );

        CREATE TABLE IF NOT EXISTS audit_events (
            id TEXT PRIMARY KEY,
            action_type TEXT NOT NULL,
            summary TEXT NOT NULL,
            created_at TEXT NOT NULL,
            metadata_json TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS export_jobs (
            id TEXT PRIMARY KEY,
            requested_by TEXT NOT NULL,
            export_type TEXT NOT NULL,
            export_format TEXT NOT NULL,
            filters_snapshot_json TEXT NOT NULL,
            status TEXT NOT NULL,
            dataset_layout TEXT NOT NULL,
            result_file_path TEXT,
            download_token TEXT,
            ready_at TEXT,
            expires_at TEXT,
            failure_reason TEXT,
            created_at TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_registry_records_jurisdiction
            ON registry_records(jurisdiction_id);
        CREATE INDEX IF NOT EXISTS idx_registry_versions_jurisdiction
            ON registry_versions(jurisdiction_id);
        CREATE INDEX IF NOT EXISTS idx_audit_events_created_at
            ON audit_events(created_at);
        """
    )
    connection.commit()
