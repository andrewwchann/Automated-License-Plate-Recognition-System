import { useEffect, useState } from "react";
import { RecordDetailDrawer } from "../components/records/RecordDetailDrawer";
import {
  getRegistryRecord,
  listRegistryRecords,
  type RegistryRecord,
} from "../services/apiClient";

export function RegistryRecordsPage() {
  const [records, setRecords] = useState<RegistryRecord[]>([]);
  const [search, setSearch] = useState("");
  const [detail, setDetail] = useState<RegistryRecord | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadRecords() {
    const result = await listRegistryRecords({ search });
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setError(null);
    setRecords(result.data.items);
  }

  useEffect(() => {
    void loadRecords();
  }, []);

  async function openDetail(recordId: string) {
    const result = await getRegistryRecord(recordId);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setDetail(result.data);
  }

  return (
    <main className="card panel">
      <h2>Registry Records</h2>
      <p style={{ marginTop: "0.45rem" }}>Review uploaded authorized plate data.</p>

      <div className="filter-row">
        <label className="field-label" htmlFor="registry-search">
          Search plate
        </label>
        <input
          className="field-input"
          id="registry-search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <button className="secondary-btn" onClick={() => void loadRecords()} type="button">
          Apply filters
        </button>
      </div>

      <div style={{ marginTop: "1rem", overflowX: "auto" }}>
        <table className="registry-table">
          <thead>
            <tr>
              <th>Plate</th>
              <th>Permit</th>
              <th>Expiry</th>
              <th>Zone</th>
              <th>Notes</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {records.map((record) => (
              <tr key={record.id}>
                <td>{record.normalizedPlate}</td>
                <td>{record.permitType ?? "-"}</td>
                <td>{record.expiryDate ?? "-"}</td>
                <td>{record.zone ?? "-"}</td>
                <td>{record.notes ?? "-"}</td>
                <td>
                  <button className="secondary-btn" onClick={() => void openDetail(record.id)} type="button">
                    View details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {error ? (
        <p className="alert" role="alert">
          {error}
        </p>
      ) : null}

      {detail ? (
        <RecordDetailDrawer
          title={detail.normalizedPlate}
          onClose={() => setDetail(null)}
          fields={[
            { label: "Jurisdiction", value: detail.jurisdictionId },
            { label: "Permit", value: detail.permitType ?? "-" },
            { label: "Expiry", value: detail.expiryDate ?? "-" },
            { label: "Zone", value: detail.zone ?? "-" },
            { label: "Notes", value: detail.notes ?? "-" },
          ]}
        />
      ) : null}
    </main>
  );
}
