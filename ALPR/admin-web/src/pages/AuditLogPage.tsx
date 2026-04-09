import { Fragment, useEffect, useMemo, useState } from "react";
import { HistoryDetailDrawer } from "../components/audit/HistoryDetailDrawer";
import {
  getAuditLogEntry,
  listAuditLogs,
  type AuditLogEntry,
} from "../services/apiClient";

const PAGE_SIZES = [25, 50, 100] as const;

export function AuditLogPage() {
  const [items, setItems] = useState<AuditLogEntry[]>([]);
  const [actionType, setActionType] = useState("");
  const [actorUserId, setActorUserId] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortDirection, setSortDirection] = useState<"ASC" | "DESC">("DESC");
  const [pageSize, setPageSize] = useState<(typeof PAGE_SIZES)[number]>(50);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [detailByRow, setDetailByRow] = useState<Record<string, AuditLogEntry>>({});
  const [loadingDetailId, setLoadingDetailId] = useState<string | null>(null);

  const hasValidDateRange = useMemo(() => {
    if (!dateFrom || !dateTo) {
      return true;
    }
    return dateFrom <= dateTo;
  }, [dateFrom, dateTo]);

  async function loadRows() {
    const result = await listAuditLogs({
      actionType: actionType || undefined,
      actorUserId: actorUserId || undefined,
      dateFrom: dateFrom ? `${dateFrom}T00:00:00Z` : undefined,
      dateTo: dateTo ? `${dateTo}T23:59:59Z` : undefined,
      sortDirection,
      pageSize,
    });
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setError(null);
    setItems(result.data.items);
  }

  useEffect(() => {
    if (!hasValidDateRange) {
      setValidationError("Start date must be on or before end date.");
      return;
    }
    setValidationError(null);
    const timer = setTimeout(() => {
      void loadRows();
    }, 180);
    return () => clearTimeout(timer);
  }, [actionType, actorUserId, dateFrom, dateTo, sortDirection, pageSize, hasValidDateRange]);

  async function openDetail(entryId: string) {
    if (detailByRow[entryId]) {
      setDetailByRow((current) => {
        const updated = { ...current };
        delete updated[entryId];
        return updated;
      });
      return;
    }

    setLoadingDetailId(entryId);
    const result = await getAuditLogEntry(entryId);
    setLoadingDetailId(null);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setError(null);
    setDetailByRow((current) => ({ ...current, [entryId]: result.data }));
  }

  function removeFilters() {
    setActionType("");
    setActorUserId("");
    setDateFrom("");
    setDateTo("");
    setSortDirection("DESC");
    setPageSize(50);
    setDetailByRow({});
    setValidationError(null);
  }

  return (
    <main className="card panel">
      <h2>Audit Logs</h2>
      <p style={{ marginTop: "0.45rem" }}>Review tracked administrative actions and detail access history.</p>

      <section className="filter-layout" aria-label="Audit filters and sorting">
        <div className="filter-card">
          <h3>Filters</h3>
          <div className="filter-grid">
            <label className="field-label" htmlFor="audit-action-type">
              Action type
            </label>
            <input
              className="field-input"
              id="audit-action-type"
              value={actionType}
              onChange={(event) => setActionType(event.target.value.toUpperCase())}
              placeholder="AUTH_SUSPICIOUS_THRESHOLD"
            />

            <label className="field-label" htmlFor="audit-actor-id">
              Actor user ID
            </label>
            <input
              className="field-input"
              id="audit-actor-id"
              value={actorUserId}
              onChange={(event) => setActorUserId(event.target.value)}
              placeholder="f5a7c162..."
            />

            <label className="field-label" htmlFor="audit-date-from">
              From date
            </label>
            <input
              className="field-input"
              id="audit-date-from"
              type="date"
              value={dateFrom}
              onChange={(event) => setDateFrom(event.target.value)}
            />

            <label className="field-label" htmlFor="audit-date-to">
              To date
            </label>
            <input
              className="field-input"
              id="audit-date-to"
              type="date"
              value={dateTo}
              onChange={(event) => setDateTo(event.target.value)}
            />
          </div>
          {validationError ? (
            <p className="alert" role="alert">
              {validationError}
            </p>
          ) : null}
        </div>

        <div className="filter-card">
          <h3>Sort</h3>
          <div className="sort-grid">
            <label className="field-label" htmlFor="audit-sort-direction">
              Direction
            </label>
            <select
              className="field-input"
              id="audit-sort-direction"
              value={sortDirection}
              onChange={(event) => setSortDirection(event.target.value as "ASC" | "DESC")}
            >
              <option value="DESC">Newest first</option>
              <option value="ASC">Oldest first</option>
            </select>

            <label className="field-label" htmlFor="audit-page-size">
              Page size
            </label>
            <select
              className="field-input"
              id="audit-page-size"
              value={pageSize}
              onChange={(event) => setPageSize(Number(event.target.value) as (typeof PAGE_SIZES)[number])}
            >
              {PAGE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>

            <button className="secondary-btn" type="button" onClick={removeFilters}>
              Remove filters
            </button>
          </div>
        </div>
      </section>

      {error ? (
        <div className="alert" role="alert" style={{ marginTop: "0.9rem" }}>
          <p>{error}</p>
          <button className="secondary-btn" type="button" onClick={() => void loadRows()}>
            Retry loading audit logs
          </button>
        </div>
      ) : null}

      <div style={{ marginTop: "1rem", overflowX: "auto" }}>
        <table className="registry-table">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Action</th>
              <th>Target</th>
              <th>Actor</th>
              <th>Summary</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={6}>No audit entries match the current filters.</td>
              </tr>
            ) : null}
            {items.map((entry) => (
              <Fragment key={entry.id}>
                <tr>
                  <td>{new Date(entry.createdAt).toLocaleString()}</td>
                  <td>{entry.actionType}</td>
                  <td>{entry.targetType}</td>
                  <td>{entry.actor?.displayName ?? entry.actor?.email ?? "-"}</td>
                  <td>{entry.summary}</td>
                  <td>
                    <button className="secondary-btn" type="button" onClick={() => void openDetail(entry.id)}>
                      {loadingDetailId === entry.id
                        ? "Loading..."
                        : detailByRow[entry.id]
                          ? "Hide details"
                          : "View details"}
                    </button>
                  </td>
                </tr>
                {detailByRow[entry.id] ? (
                  <tr>
                    <td colSpan={6}>
                      <HistoryDetailDrawer
                        title="Audit Entry Details"
                        subtitle={detailByRow[entry.id].id}
                        onClose={() => void openDetail(entry.id)}
                        redactionNote={detailByRow[entry.id].redactionNote}
                        summaryRows={[
                          { label: "Action", value: detailByRow[entry.id].actionType },
                          { label: "Target", value: detailByRow[entry.id].targetType },
                          {
                            label: "Before",
                            value: detailByRow[entry.id].before
                              ? JSON.stringify(detailByRow[entry.id].before)
                              : "-",
                          },
                          {
                            label: "After",
                            value: detailByRow[entry.id].after
                              ? JSON.stringify(detailByRow[entry.id].after)
                              : "-",
                          },
                          {
                            label: "Change summary",
                            value: detailByRow[entry.id].changeSummary
                              ? JSON.stringify(detailByRow[entry.id].changeSummary)
                              : "No structured change summary",
                          },
                        ]}
                      />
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
