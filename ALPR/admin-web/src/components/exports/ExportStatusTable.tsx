import type { ExportJob } from "../../services/apiClient";

interface ExportStatusTableProps {
  jobs: ExportJob[];
  onDownload: (job: ExportJob) => void;
  downloadingId: string | null;
}

export function ExportStatusTable({ jobs, onDownload, downloadingId }: ExportStatusTableProps) {
  return (
    <div style={{ marginTop: "1rem", overflowX: "auto" }}>
      <table className="registry-table">
        <thead>
          <tr>
            <th>Created</th>
            <th>Type</th>
            <th>Format</th>
            <th>Status</th>
            <th>Layout</th>
            <th>Expires</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {jobs.length === 0 ? (
            <tr>
              <td colSpan={7}>No exports requested yet.</td>
            </tr>
          ) : null}
          {jobs.map((job) => (
            <tr key={job.id}>
              <td>{new Date(job.createdAt).toLocaleString()}</td>
              <td>{job.exportType}</td>
              <td>{job.format}</td>
              <td>{job.status}</td>
              <td>{job.datasetLayout}</td>
              <td>{job.expiresAt ? new Date(job.expiresAt).toLocaleString() : "-"}</td>
              <td>
                <button
                  className="secondary-btn"
                  type="button"
                  onClick={() => onDownload(job)}
                  disabled={job.status !== "READY" || downloadingId === job.id}
                >
                  {downloadingId === job.id ? "Preparing..." : "Download"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
