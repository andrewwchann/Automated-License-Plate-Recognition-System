import { Fragment, useEffect, useMemo, useState } from "react";
import { LoadingSpinner } from "../components/LoadingSpinner";
import {
  listEnforcementRecords,
  type EnforcementRecord,
} from "../services/apiClient";

export function EnforcementRecordsPage() {
  const [allRecords, setAllRecords] = useState<EnforcementRecord[]>([]);
  const [search, setSearch] = useState("");
  const [selectedOperator, setSelectedOperator] = useState("");
  const [minConfidence, setMinConfidence] = useState("");
  const [pageSize, setPageSize] = useState<25 | 50 | 100>(50);
  const [sortBy, setSortBy] = useState<"capturedAt" | "confidence" | "plate" | "operator">("capturedAt");
  const [sortDirection, setSortDirection] = useState<"ASC" | "DESC">("DESC");
  const [expandedRecordId, setExpandedRecordId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string | null>(null);

  async function loadRecords() {
    setRefreshing(true);
    try {
      const result = await listEnforcementRecords({ pageSize: 5000 });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setError(null);
      setAllRecords(result.data.items);
      setExpandedRecordId(null);
      setLastUpdatedAt(new Date().toISOString());
    } finally {
      setRefreshing(false);
    }
  }

  useEffect(() => {
    void loadRecords();
  }, []);

  const operatorOptions = useMemo(
    () =>
      [...new Set(allRecords.map((record) => record.evidenceMetadata.operatorId).filter(Boolean) as string[])].sort(),
    [allRecords],
  );

  const records = useMemo(() => {
    const term = search.trim().toUpperCase();

    let filtered = [...allRecords];
    if (term) {
      filtered = filtered.filter(
        (record) =>
          record.normalizedPlate.toUpperCase().includes(term) || record.id.toUpperCase().includes(term),
      );
    }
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
        return (a.evidenceMetadata.operatorId ?? "").localeCompare(b.evidenceMetadata.operatorId ?? "") * direction;
      }
      return (new Date(a.capturedAt).getTime() - new Date(b.capturedAt).getTime()) * direction;
    });

    return filtered.slice(0, pageSize);
  }, [allRecords, minConfidence, pageSize, search, selectedOperator, sortBy, sortDirection]);

  function removeFilters() {
    setSearch("");
    setSelectedOperator("");
    setMinConfidence("");
    setSortBy("capturedAt");
    setSortDirection("DESC");
    setPageSize(50);
    setExpandedRecordId(null);
  }

  return (
    <main className="card panel">
      <h2>Violation Evidence</h2>
      <p style={{ marginTop: "0.45rem" }}>
        View recorded parking violations from newest to oldest.
      </p>
      <div className="page-actions">
        <button
          className="secondary-btn"
          id="evidence-refresh"
          onClick={() => void loadRecords()}
          type="button"
          disabled={refreshing}
        >
          {refreshing ? <LoadingSpinner size="sm" label="Refreshing..." /> : "Refresh data"}
        </button>
        {lastUpdatedAt ? (
          <span className="status-inline">Last updated {new Date(lastUpdatedAt).toLocaleTimeString()}</span>
        ) : null}
      </div>

      <section className="filter-layout" aria-label="Violation filters and sorting">
        <div className="filter-card">
          <h3>Filters</h3>
          <div className="filter-grid">
            <label className="field-label" htmlFor="violation-search">
              Search plate or violation ID
            </label>
            <input
              className="field-input"
              id="violation-search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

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

            <label className="field-label" htmlFor="violation-page-size">
              Page size
            </label>
            <select
              className="field-input"
              id="violation-page-size"
              value={pageSize}
              onChange={(event) => setPageSize(Number(event.target.value) as 25 | 50 | 100)}
            >
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>

            <button className="secondary-btn" id="violation-remove-filters" onClick={removeFilters} type="button">
              Remove filters
            </button>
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
            {records.length === 0 ? (
              <tr>
                <td colSpan={5}>{refreshing ? "Loading..." : "No evidence records match the current filters."}</td>
              </tr>
            ) : null}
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
                            <h4>Full Evidence Image</h4>
                            <img
                              src={record.evidenceMetadata.s3EvidenceUri ?? ""}
                              alt={`Full evidence for ${record.normalizedPlate}`}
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
