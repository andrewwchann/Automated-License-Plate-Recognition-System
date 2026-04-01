import { Fragment, useEffect, useState } from "react";
import { LoadingSpinner } from "../components/LoadingSpinner";
import {
  listEnforcementRecords,
  type EnforcementRecord,
} from "../services/apiClient";

export function EnforcementRecordsPage() {
  const [records, setRecords] = useState<EnforcementRecord[]>([]);
  const [search, setSearch] = useState("");
  const [selectedOperator, setSelectedOperator] = useState("");
  const [minConfidence, setMinConfidence] = useState("");
  const [sortBy, setSortBy] = useState<"capturedAt" | "confidence" | "plate" | "operator">("capturedAt");
  const [sortDirection, setSortDirection] = useState<"ASC" | "DESC">("DESC");
  const [expandedRecordId, setExpandedRecordId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [operatorOptions, setOperatorOptions] = useState<string[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string | null>(null);

  async function loadRecords() {
    setRefreshing(true);
    try {
      const result = await listEnforcementRecords({ search: search || undefined, pageSize: 200 });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setError(null);

      let filtered = [...result.data.items];
      if (selectedOperator) {
        filtered = filtered.filter((record) => (record.evidenceMetadata.operatorId ?? "") === selectedOperator);
      }
      if (minConfidence) {
        const threshold = Number(minConfidence);
        if (!Number.isNaN(threshold)) {
          filtered = filtered.filter((record) => record.confidence >= threshold);
        }
      }

      const direction = sortDirection === "DESC" ? -1 : 1;
      filtered.sort((a, b) => {
        if (sortBy === "confidence") {
          return (a.confidence - b.confidence) * direction;
        }
        if (sortBy === "plate") {
          return a.normalizedPlate.localeCompare(b.normalizedPlate) * direction;
        }
        if (sortBy === "operator") {
          return ((a.evidenceMetadata.operatorId ?? "").localeCompare(b.evidenceMetadata.operatorId ?? "")) * direction;
        }
        return (new Date(a.capturedAt).getTime() - new Date(b.capturedAt).getTime()) * direction;
      });

      setOperatorOptions(
        [...new Set(result.data.items.map((record) => record.evidenceMetadata.operatorId).filter(Boolean) as string[])].sort(),
      );
      setRecords(filtered);
      setLastUpdatedAt(new Date().toISOString());
    } finally {
      setRefreshing(false);
    }
  }

  useEffect(() => {
    void loadRecords();
  }, []);

  return (
    <main className="card panel">
      <h2>Violation Evidence</h2>
      <p style={{ marginTop: "0.45rem" }}>
        View recorded parking violations from newest to oldest.
      </p>

      <div className="filter-row">
        <label className="field-label" htmlFor="violation-search">
          Search plate or violation ID
        </label>
        <input
          className="field-input"
          id="violation-search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <button className="secondary-btn" onClick={() => void loadRecords()} type="button">
          Apply filters
        </button>
        <button
          className="secondary-btn"
          onClick={() => void loadRecords()}
          type="button"
          disabled={refreshing}
        >
          {refreshing ? <LoadingSpinner size="sm" label="Refreshing..." /> : "Refresh data"}
        </button>
      </div>
      {lastUpdatedAt ? (
        <p className="status-inline" style={{ marginTop: "0.5rem" }}>
          Last updated {new Date(lastUpdatedAt).toLocaleTimeString()}
        </p>
      ) : null}

      <section className="filter-layout" aria-label="Violation filters and sorting">
        <div className="filter-card">
          <h3>Filters</h3>
          <div className="filter-grid">
            <label className="field-label" htmlFor="violation-operator">
              Operator
            </label>
            <select
              className="field-input"
              id="violation-operator"
              value={selectedOperator}
              onChange={(event) => setSelectedOperator(event.target.value)}
            >
              <option value="">All operators</option>
              {operatorOptions.map((operator) => (
                <option key={operator} value={operator}>
                  {operator}
                </option>
              ))}
            </select>

            <label className="field-label" htmlFor="violation-min-confidence">
              Min confidence
            </label>
            <input
              className="field-input"
              id="violation-min-confidence"
              type="number"
              min={0}
              max={1}
              step="0.01"
              value={minConfidence}
              onChange={(event) => setMinConfidence(event.target.value)}
            />
          </div>
        </div>

        <div className="filter-card">
          <h3>Sort</h3>
          <div className="sort-grid">
            <label className="field-label" htmlFor="violation-sort-by">
              Sort by
            </label>
            <select
              className="field-input"
              id="violation-sort-by"
              value={sortBy}
              onChange={(event) =>
                setSortBy(event.target.value as "capturedAt" | "confidence" | "plate" | "operator")
              }
            >
              <option value="capturedAt">Timestamp</option>
              <option value="confidence">Confidence</option>
              <option value="plate">Plate</option>
              <option value="operator">Operator</option>
            </select>

            <label className="field-label" htmlFor="violation-sort-direction">
              Direction
            </label>
            <select
              className="field-input"
              id="violation-sort-direction"
              value={sortDirection}
              onChange={(event) => setSortDirection(event.target.value as "ASC" | "DESC")}
            >
              <option value="DESC">Descending</option>
              <option value="ASC">Ascending</option>
            </select>
          </div>
        </div>
      </section>

      {error ? (
        <div className="alert" role="alert">
          <p>{error}</p>
          <button className="secondary-btn" onClick={() => void loadRecords()} type="button">
            Retry loading evidence
          </button>
        </div>
      ) : null}

      <div style={{ marginTop: "1rem", overflowX: "auto" }}>
        <table className="registry-table">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Plate</th>
              <th>Confidence</th>
              <th>Operator</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {records.map((record) => (
              <Fragment key={record.id}>
                <tr>
                  <td>{new Date(record.capturedAt).toLocaleString()}</td>
                  <td>{record.normalizedPlate}</td>
                  <td>{record.confidence.toFixed(2)}</td>
                  <td>{record.evidenceMetadata.operatorId ?? "-"}</td>
                  <td>
                    <button
                      className="secondary-btn"
                      onClick={() =>
                        setExpandedRecordId((current) => (current === record.id ? null : record.id))
                      }
                      type="button"
                    >
                      {expandedRecordId === record.id ? "Hide evidence" : "View evidence"}
                    </button>
                  </td>
                </tr>
                {expandedRecordId === record.id ? (
                  <tr>
                    <td colSpan={5}>
                      <section aria-label={`Evidence for ${record.normalizedPlate}`}>
                        <dl className="detail-grid" style={{ marginTop: "0.6rem" }}>
                          <div>
                            <dt>Violation ID</dt>
                            <dd>{record.id}</dd>
                          </div>
                          <div>
                            <dt>Plate</dt>
                            <dd>{record.normalizedPlate}</dd>
                          </div>
                          <div>
                            <dt>Confidence</dt>
                            <dd>{record.confidence.toFixed(2)}</dd>
                          </div>
                          <div>
                            <dt>Timestamp</dt>
                            <dd>{new Date(record.capturedAt).toLocaleString()}</dd>
                          </div>
                          <div>
                            <dt>Operator</dt>
                            <dd>{record.evidenceMetadata.operatorId ?? "-"}</dd>
                          </div>
                        </dl>

                        <div
                          style={{
                            marginTop: "1rem",
                            display: "flex",
                            flexWrap: "wrap",
                            gap: "1rem",
                            alignItems: "flex-start",
                          }}
                        >
                          <div style={{ flex: "1 1 320px" }}>
                            <h4>Cropped Plate Image</h4>
                            <img
                              src={record.evidenceMetadata.s3PlateUri ?? ""}
                              alt={`Plate crop for ${record.normalizedPlate}`}
                              style={{ width: "100%", height: "auto", borderRadius: "10px" }}
                            />
                          </div>
                          <div style={{ flex: "1 1 320px" }}>
                            <h4>Wide Evidence Image</h4>
                            <img
                              src={record.evidenceMetadata.s3EvidenceUri ?? ""}
                              alt={`Wide evidence for ${record.normalizedPlate}`}
                              style={{ width: "100%", height: "auto", borderRadius: "10px" }}
                            />
                          </div>
                        </div>
                      </section>
                    </td>
                  </tr>
                ) : null}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
