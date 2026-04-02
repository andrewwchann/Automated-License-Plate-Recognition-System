import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  listEnforcementRecords,
  listRegistryRecords,
  type EnforcementRecord,
  type RegistryRecord,
} from "../services/apiClient";

export function AdminDashboardPage() {
  const [registryRecords, setRegistryRecords] = useState<RegistryRecord[]>([]);
  const [enforcementRecords, setEnforcementRecords] = useState<EnforcementRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadDashboard() {
    setLoading(true);
    setError(null);
    try {
      const [registryResult, enforcementResult] =
        await Promise.all([
          listRegistryRecords({ pageSize: 5, sortBy: "expiryDate", sortDirection: "ASC" }),
          listEnforcementRecords({ pageSize: 5 }),
        ]);

      if (
        !registryResult.ok ||
        !enforcementResult.ok
      ) {
        setError("Some dashboard sections could not be loaded. You can still use the quick links.");
        setRegistryRecords(registryResult.ok ? registryResult.data.items : []);
        setEnforcementRecords(enforcementResult.ok ? enforcementResult.data.items : []);
        setLoading(false);
        return;
      }

      setRegistryRecords(registryResult.data.items);
      setEnforcementRecords(enforcementResult.data.items);
      setLoading(false);
    } catch {
      setError("Some dashboard sections could not be loaded. You can still use the quick links.");
      setRegistryRecords([]);
      setEnforcementRecords([]);
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDashboard();
  }, []);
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
