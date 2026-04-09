import { Fragment, useEffect, useMemo, useState } from "react";
import { HistoryDetailDrawer } from "../components/audit/HistoryDetailDrawer";
import {
  getRegistryVersion,
  listJurisdictions,
  listRegistryVersions,
  type JurisdictionOption,
  type RegistryVersionDetail,
  type RegistryVersionSummary,
} from "../services/apiClient";

const PAGE_SIZES = [25, 50, 100] as const;

export function RegistryVersionHistoryPage() {
  const [items, setItems] = useState<RegistryVersionSummary[]>([]);
  const [jurisdictions, setJurisdictions] = useState<JurisdictionOption[]>([]);
  const [jurisdictionId, setJurisdictionId] = useState("");
  const [initiatedBy, setInitiatedBy] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortDirection, setSortDirection] = useState<"ASC" | "DESC">("DESC");
  const [pageSize, setPageSize] = useState<(typeof PAGE_SIZES)[number]>(50);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [detailByRow, setDetailByRow] = useState<Record<string, RegistryVersionDetail>>({});
  const [loadingDetailId, setLoadingDetailId] = useState<string | null>(null);

  const hasValidDateRange = useMemo(() => {
    if (!dateFrom || !dateTo) {
      return true;
    }
    return dateFrom <= dateTo;
  }, [dateFrom, dateTo]);

  const jurisdictionLabelById = useMemo(
    () =>
      Object.fromEntries(
        jurisdictions.map((jurisdiction) => [
          jurisdiction.id,
          `${jurisdiction.code} - ${jurisdiction.name}`,
        ]),
      ),
    [jurisdictions],
  );

  useEffect(() => {
    void (async () => {
      const result = await listJurisdictions();
      if (!result.ok) {
        return;
      }
      const active = result.data.filter((item) => item.status === "ACTIVE");
      setJurisdictions(active);
    })();
  }, []);

  async function loadRows() {
    const result = await listRegistryVersions({
      jurisdictionId: jurisdictionId || undefined,
      initiatedBy: initiatedBy || undefined,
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
  }, [jurisdictionId, initiatedBy, dateFrom, dateTo, sortDirection, pageSize, hasValidDateRange]);

  async function openDetail(versionId: string) {
    if (detailByRow[versionId]) {
      setDetailByRow((current) => {
        const updated = { ...current };
        delete updated[versionId];
        return updated;
      });
      return;
    }

    setLoadingDetailId(versionId);
    const result = await getRegistryVersion(versionId);
    setLoadingDetailId(null);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setError(null);
    setDetailByRow((current) => ({ ...current, [versionId]: result.data }));
  }

  function removeFilters() {
    setJurisdictionId("");
    setInitiatedBy("");
    setDateFrom("");
    setDateTo("");
    setSortDirection("DESC");
    setPageSize(50);
    setDetailByRow({});
    setValidationError(null);
  }

  return (
    <main className="card panel">
      <h2>Registry Version History</h2>
      <p style={{ marginTop: "0.45rem" }}>Review committed registry versions and summarized change metadata.</p>

      <section className="filter-layout" aria-label="Version history filters and sorting">
        <div className="filter-card">
          <h3>Filters</h3>
          <div className="filter-grid">
            <label className="field-label" htmlFor="version-jurisdiction-id">
              Jurisdiction
            </label>
            <select
              className="field-input"
              id="version-jurisdiction-id"
              value={jurisdictionId}
              onChange={(event) => setJurisdictionId(event.target.value)}
            >
              <option value="">All jurisdictions</option>
              {jurisdictions.map((jurisdiction) => (
                <option key={jurisdiction.id} value={jurisdiction.id}>
                  {jurisdiction.code} - {jurisdiction.name}
                </option>
              ))}
            </select>

            <label className="field-label" htmlFor="version-initiated-by">
              Initiated by
            </label>
            <input
              className="field-input"
              id="version-initiated-by"
              value={initiatedBy}
              onChange={(event) => setInitiatedBy(event.target.value)}
              placeholder="admin@alpr.local"
            />

            <label className="field-label" htmlFor="version-date-from">
              From date
            </label>
            <input
              className="field-input"
              id="version-date-from"
              type="date"
              value={dateFrom}
              onChange={(event) => setDateFrom(event.target.value)}
            />

            <label className="field-label" htmlFor="version-date-to">
              To date
            </label>
            <input
              className="field-input"
              id="version-date-to"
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
            <label className="field-label" htmlFor="version-sort-direction">
              Direction
            </label>
            <select
              className="field-input"
              id="version-sort-direction"
              value={sortDirection}
              onChange={(event) => setSortDirection(event.target.value as "ASC" | "DESC")}
            >
              <option value="DESC">Newest first</option>
              <option value="ASC">Oldest first</option>
            </select>

            <label className="field-label" htmlFor="version-page-size">
              Page size
            </label>
            <select
              className="field-input"
              id="version-page-size"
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
            Retry loading versions
          </button>
        </div>
      ) : null}

      <div style={{ marginTop: "1rem", overflowX: "auto" }}>
        <table className="registry-table">
          <thead>
            <tr>
              <th>Created</th>
              <th>Jurisdiction</th>
              <th>Initiated by</th>
              <th>Summary</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={5}>No versions match the current filters.</td>
              </tr>
            ) : null}
            {items.map((version) => (
              <Fragment key={version.id}>
                <tr>
                  <td>{new Date(version.createdAt).toLocaleString()}</td>
                  <td>{jurisdictionLabelById[version.jurisdictionId] ?? version.jurisdictionId}</td>
                  <td>{version.initiatedBy?.displayName ?? version.initiatedBy?.email ?? "-"}</td>
                  <td>{version.summary}</td>
                  <td>
                    <button className="secondary-btn" type="button" onClick={() => void openDetail(version.id)}>
                      {loadingDetailId === version.id
                        ? "Loading..."
                        : detailByRow[version.id]
                          ? "Hide details"
                          : "View details"}
                    </button>
                  </td>
                </tr>
                {detailByRow[version.id] ? (
                  <tr>
                    <td colSpan={5}>
                      <HistoryDetailDrawer
                        title="Registry Version Details"
                        subtitle={detailByRow[version.id].id}
                        onClose={() => void openDetail(version.id)}
                        redactionNote={detailByRow[version.id].redactionNote}
                        summaryRows={[
                          { label: "Summary", value: detailByRow[version.id].summary },
                          {
                            label: "Diff",
                            value: JSON.stringify(detailByRow[version.id].diff),
                          },
                          {
                            label: "Metadata",
                            value: JSON.stringify(detailByRow[version.id].metadata),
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
