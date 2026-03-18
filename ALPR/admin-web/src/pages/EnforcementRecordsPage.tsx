import { useEffect, useState } from "react";
import { RecordDetailDrawer } from "../components/records/RecordDetailDrawer";
import {
  getEnforcementRecord,
  listEnforcementRecords,
  type EnforcementRecord,
} from "../services/apiClient";

export function EnforcementRecordsPage() {
  const [records, setRecords] = useState<EnforcementRecord[]>([]);
  const [recordType, setRecordType] = useState("");
  const [detail, setDetail] = useState<EnforcementRecord | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadRecords() {
    const result = await listEnforcementRecords({ recordType: recordType || undefined });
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
    const result = await getEnforcementRecord(recordId);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setDetail(result.data);
  }

  return (
    <main className="card panel">
      <h2>Enforcement Records</h2>
      <p style={{ marginTop: "0.45rem" }}>Review scan events and potential violations.</p>

      <div className="filter-row">
        <label className="field-label" htmlFor="record-type">
          Record type
        </label>
        <select
          className="field-input"
          id="record-type"
          value={recordType}
          onChange={(event) => setRecordType(event.target.value)}
        >
          <option value="">All</option>
          <option value="SCAN_EVENT">Scan event</option>
          <option value="POTENTIAL_VIOLATION">Potential violation</option>
        </select>
        <button className="secondary-btn" onClick={() => void loadRecords()} type="button">
          Apply filters
        </button>
      </div>

      {error ? (
        <div className="alert" role="alert">
          <p>{error}</p>
          <button className="secondary-btn" onClick={() => void loadRecords()} type="button">
            Retry loading records
          </button>
        </div>
      ) : null}

      <div style={{ marginTop: "1rem", overflowX: "auto" }}>
        <table className="registry-table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Plate</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {records.map((record) => (
              <tr key={record.id}>
                <td>{record.recordType}</td>
                <td>{record.normalizedPlate}</td>
                <td>{record.status}</td>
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

      {detail ? (
        <RecordDetailDrawer
          title={detail.normalizedPlate}
          onClose={() => setDetail(null)}
          fields={[
            { label: "Type", value: detail.recordType },
            { label: "Status", value: detail.status },
            { label: "Recognized", value: detail.recognizedPlate },
            { label: "Confidence", value: detail.confidence.toString() },
            { label: "Location", value: detail.location ?? "REDACTED" },
          ]}
        />
      ) : null}
    </main>
  );
}
