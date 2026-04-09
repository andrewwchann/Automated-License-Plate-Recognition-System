from __future__ import annotations

from dataclasses import dataclass, field
from datetime import UTC, datetime
from enum import StrEnum


class ExportType(StrEnum):
    EVENTS = "EVENTS"
    VIOLATIONS = "VIOLATIONS"
    BOTH = "BOTH"


class ExportFormat(StrEnum):
    CSV = "CSV"
    XLSX = "XLSX"


class ExportStatus(StrEnum):
    QUEUED = "QUEUED"
    PROCESSING = "PROCESSING"
    READY = "READY"
    FAILED = "FAILED"
    EXPIRED = "EXPIRED"


class ExportDatasetLayout(StrEnum):
    SINGLE_DATASET = "SINGLE_DATASET"
    SEPARATE_DATASETS = "SEPARATE_DATASETS"


@dataclass(slots=True)
class ExportJob:
    id: str
    requested_by: str
    export_type: ExportType
    export_format: ExportFormat
    filters_snapshot: dict[str, str] = field(default_factory=dict)
    status: ExportStatus = ExportStatus.QUEUED
    dataset_layout: ExportDatasetLayout = ExportDatasetLayout.SINGLE_DATASET
    result_file_path: str | None = None
    download_token: str | None = None
    ready_at: datetime | None = None
    expires_at: datetime | None = None
    failure_reason: str | None = None
    created_at: datetime = field(default_factory=lambda: datetime.now(UTC))
