from __future__ import annotations

from pydantic import BaseModel, Field

from models.export_job import ExportDatasetLayout, ExportFormat, ExportStatus, ExportType


class ExportRequest(BaseModel):
    exportType: ExportType
    format: ExportFormat
    filters: dict[str, str] = Field(default_factory=dict)
    allowEmptyExport: bool = False


class ExportJobResponse(BaseModel):
    id: str
    exportType: ExportType
    format: ExportFormat
    status: ExportStatus
    createdAt: str
    readyAt: str | None = None
    expiresAt: str | None = None
    failureReason: str | None = None
    datasetLayout: ExportDatasetLayout


class ExportListResponse(BaseModel):
    exports: list[ExportJobResponse]


class ExportDownloadResponse(BaseModel):
    downloadUrl: str
    expiresAt: str
