import { useEffect, useState } from "react";
import { ExportStatusTable } from "../components/exports/ExportStatusTable";
import {
  createExport,
  getExportDownload,
  listExports,
  type ExportFormat,
  type ExportJob,
  type ExportType,
} from "../services/apiClient";

export function ExportsPage() {
  const [exportType, setExportType] = useState<ExportType>("EVENTS");
  const [format, setFormat] = useState<ExportFormat>("CSV");
  const [statusFilter, setStatusFilter] = useState("");
  const [searchFilter, setSearchFilter] = useState("");
  const [allowEmptyExport, setAllowEmptyExport] = useState(false);
  const [jobs, setJobs] = useState<ExportJob[]>([]);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function loadJobs() {
    const result = await listExports();
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setError(null);
    setJobs(result.data);
  }

  useEffect(() => {
    void loadJobs();
  }, []);

  useEffect(() => {
    const hasActiveJobs = jobs.some((job) => job.status === "QUEUED" || job.status === "PROCESSING");
    if (!hasActiveJobs) {
      return;
    }
    const timer = setInterval(() => {
      void loadJobs();
    }, 15000);
    return () => clearInterval(timer);
  }, [jobs]);

  async function handleCreateExport() {
    setSubmitting(true);
    setError(null);
    setNotice(null);

    const result = await createExport({
      exportType,
      format,
      filters: {
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(searchFilter ? { search: searchFilter } : {}),
      },
      allowEmptyExport,
    });

    setSubmitting(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }

    if (result.data.status === "QUEUED") {
      setNotice("Export queued. It will become downloadable once processing completes.");
    } else {
      setNotice("Export request created.");
    }
    void loadJobs();
  }

  async function handleDownload(job: ExportJob) {
    setDownloadingId(job.id);
    const result = await getExportDownload(job.id);
    setDownloadingId(null);
    if (!result.ok) {
      setError(result.message);
      return;
    }

    setError(null);
    setNotice(`Download link generated (expires ${new Date(result.data.expiresAt).toLocaleString()}).`);
    window.open(result.data.downloadUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <main className="card panel">
      <h2>Exports</h2>
      <p style={{ marginTop: "0.45rem" }}>
        Export events or violations to CSV/XLSX for external reporting.
      </p>

      <section className="filter-layout" aria-label="Export configuration">
        <div className="filter-card">
          <h3>Request Export</h3>
          <div className="filter-grid">
            <label className="field-label" htmlFor="export-type">
              Export type
            </label>
            <select
              className="field-input"
              id="export-type"
              value={exportType}
              onChange={(event) => setExportType(event.target.value as ExportType)}
            >
              <option value="EVENTS">Events</option>
              <option value="VIOLATIONS">Violations</option>
              <option value="BOTH">Both (separate datasets)</option>
            </select>

            <label className="field-label" htmlFor="export-format">
              File format
            </label>
            <select
              className="field-input"
              id="export-format"
              value={format}
              onChange={(event) => setFormat(event.target.value as ExportFormat)}
            >
              <option value="CSV">CSV</option>
              <option value="XLSX">XLSX</option>
            </select>

            <label className="field-label" htmlFor="export-status-filter">
              Status filter
            </label>
            <input
              className="field-input"
              id="export-status-filter"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              placeholder="AUTHORIZED, REVIEW_PENDING..."
            />

            <label className="field-label" htmlFor="export-search-filter">
              Search filter
            </label>
            <input
              className="field-input"
              id="export-search-filter"
              value={searchFilter}
              onChange={(event) => setSearchFilter(event.target.value)}
              placeholder="Plate text"
            />
          </div>
        </div>

        <div className="filter-card">
          <h3>Options</h3>
          <div className="form-grid">
            <label className="field-label" htmlFor="allow-empty-export">
              <input
                id="allow-empty-export"
                type="checkbox"
                checked={allowEmptyExport}
                onChange={(event) => setAllowEmptyExport(event.target.checked)}
                style={{ marginRight: "0.5rem" }}
              />
              Allow headers-only export when no matching rows exist
            </label>

            <button className="primary-btn" type="button" disabled={submitting} onClick={handleCreateExport}>
              {submitting ? "Submitting..." : "Create export"}
            </button>
          </div>
        </div>
      </section>

      <ExportStatusTable jobs={jobs} onDownload={(job) => void handleDownload(job)} downloadingId={downloadingId} />

      {error ? (
        <p className="alert" role="alert">
          {error}
        </p>
      ) : null}
      {notice ? <p style={{ marginTop: "0.8rem" }}>{notice}</p> : null}
    </main>
  );
}
