import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  listAuditLogs,
  listEnforcementRecords,
  listJurisdictions,
  listRegistryRecords,
  listRegistryVersions,
  type AuditLogEntry,
  type EnforcementRecord,
  type JurisdictionOption,
  type RegistryRecord,
  type RegistryVersionSummary,
} from "../services/apiClient";

export function AdminDashboardPage() {
  const [registryRecords, setRegistryRecords] = useState<RegistryRecord[]>([]);
  const [enforcementRecords, setEnforcementRecords] = useState<EnforcementRecord[]>([]);
  const [auditEntries, setAuditEntries] = useState<AuditLogEntry[]>([]);
  const [versions, setVersions] = useState<RegistryVersionSummary[]>([]);
  const [jurisdictions, setJurisdictions] = useState<JurisdictionOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadDashboard() {
    setLoading(true);
    setError(null);
    try {
      const [registryResult, enforcementResult, auditResult, versionResult, jurisdictionResult] =
        await Promise.all([
          listRegistryRecords({ pageSize: 5, sortBy: "expiryDate", sortDirection: "ASC" }),
          listEnforcementRecords({ pageSize: 5 }),
          listAuditLogs({ pageSize: 5, sortDirection: "DESC" }),
          listRegistryVersions({ pageSize: 5, sortDirection: "DESC" }),
          listJurisdictions(),
        ]);

      if (
        !registryResult.ok ||
        !enforcementResult.ok ||
        !auditResult.ok ||
        !versionResult.ok ||
        !jurisdictionResult.ok
      ) {
        setError("Some dashboard sections could not be loaded. You can still use the quick links.");
        setRegistryRecords(registryResult.ok ? registryResult.data.items : []);
        setEnforcementRecords(enforcementResult.ok ? enforcementResult.data.items : []);
        setAuditEntries(auditResult.ok ? auditResult.data.items : []);
        setVersions(versionResult.ok ? versionResult.data.items : []);
        setJurisdictions(jurisdictionResult.ok ? jurisdictionResult.data : []);
        setLoading(false);
        return;
      }

      setRegistryRecords(registryResult.data.items);
      setEnforcementRecords(enforcementResult.data.items);
      setAuditEntries(auditResult.data.items);
      setVersions(versionResult.data.items);
      setJurisdictions(jurisdictionResult.data);
      setLoading(false);
    } catch {
      setError("Some dashboard sections could not be loaded. You can still use the quick links.");
      setRegistryRecords([]);
      setEnforcementRecords([]);
      setAuditEntries([]);
      setVersions([]);
      setJurisdictions([]);
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDashboard();
  }, []);

  const jurisdictionLabelById = Object.fromEntries(
    jurisdictions.map((jurisdiction) => [
      jurisdiction.id,
      `${jurisdiction.code} - ${jurisdiction.name}`,
    ]),
  );

  return (
    <main className="card panel dashboard-page">
      <h2>Admin Dashboard</h2>
      <p style={{ marginTop: "0.45rem" }}>Use quick actions and recent snapshots to jump into key workflows.</p>

      <section className="dashboard-quick-grid" aria-label="Dashboard quick actions">
        <Link className="dashboard-quick-card" to="/registry/uploads">
          <h3>Upload Registry</h3>
          <p>Add or update authorized plate lists.</p>
        </Link>
        <Link className="dashboard-quick-card" to="/registry/records">
          <h3>Registry Records</h3>
          <p>Review permit, zone, and expiry data.</p>
        </Link>
        <Link className="dashboard-quick-card" to="/enforcement/records">
          <h3>Violation Evidence</h3>
          <p>Inspect latest potential violations and image evidence.</p>
        </Link>
        <Link className="dashboard-quick-card" to="/audit/logs">
          <h3>Audit Logs</h3>
          <p>Track administrative actions and detail access.</p>
        </Link>
      </section>

      <section className="dashboard-preview-grid" aria-label="Dashboard previews">
        <article className="dashboard-preview-card">
          <div className="dashboard-preview-header">
            <h3>Recent Registry Records</h3>
            <Link to="/registry/records">Open full page</Link>
          </div>
          <ul className="dashboard-list">
            {registryRecords.length === 0 ? <li>{loading ? "Loading..." : "No records found."}</li> : null}
            {registryRecords.map((record) => (
              <li key={record.id}>
                <strong>{record.normalizedPlate}</strong> {record.permitType ?? "-"} | {record.zone ?? "-"}
              </li>
            ))}
          </ul>
        </article>

        <article className="dashboard-preview-card">
          <div className="dashboard-preview-header">
            <h3>Recent Violations</h3>
            <Link to="/enforcement/records">Open full page</Link>
          </div>
          <ul className="dashboard-list">
            {enforcementRecords.length === 0 ? <li>{loading ? "Loading..." : "No records found."}</li> : null}
            {enforcementRecords.map((record) => (
              <li key={record.id}>
                <strong>{record.normalizedPlate}</strong> {record.status} | {record.recordType}
              </li>
            ))}
          </ul>
        </article>

        <article className="dashboard-preview-card">
          <div className="dashboard-preview-header">
            <h3>Recent Audit Entries</h3>
            <Link to="/audit/logs">Open full page</Link>
          </div>
          <ul className="dashboard-list">
            {auditEntries.length === 0 ? <li>{loading ? "Loading..." : "No entries found."}</li> : null}
            {auditEntries.map((entry) => (
              <li key={entry.id}>
                <strong>{entry.actionType}</strong> {entry.summary}
              </li>
            ))}
          </ul>
        </article>

        <article className="dashboard-preview-card">
          <div className="dashboard-preview-header">
            <h3>Recent Registry Versions</h3>
            <Link to="/registry/versions">Open full page</Link>
          </div>
          <ul className="dashboard-list">
            {versions.length === 0 ? <li>{loading ? "Loading..." : "No versions found."}</li> : null}
            {versions.map((version) => (
              <li key={version.id}>
                <strong>{jurisdictionLabelById[version.jurisdictionId] ?? version.jurisdictionId}</strong>{" "}
                {new Date(version.createdAt).toLocaleString()}
              </li>
            ))}
          </ul>
        </article>
      </section>

      {error ? (
        <div className="alert" role="alert">
          <p>{error}</p>
          <button className="secondary-btn" type="button" onClick={() => void loadDashboard()}>
            Retry dashboard load
          </button>
        </div>
      ) : null}
    </main>
  );
}
