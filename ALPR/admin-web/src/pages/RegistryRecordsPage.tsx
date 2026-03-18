import { Fragment, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  getRegistryRecord,
  listRegistryFilterOptions,
  listRegistryRecords,
  type RegistryRecord,
} from "../services/apiClient";

export function RegistryRecordsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [records, setRecords] = useState<RegistryRecord[]>([]);
  const [plateQuery, setPlateQuery] = useState("");
  const [notesQuery, setNotesQuery] = useState("");
  const [selectedPermit, setSelectedPermit] = useState("");
  const [selectedZone, setSelectedZone] = useState("");
  const [sortBy, setSortBy] = useState<"expiryDate" | "normalizedPlate">("expiryDate");
  const [sortDirection, setSortDirection] = useState<"ASC" | "DESC">("ASC");
  const [pageSize, setPageSize] = useState<25 | 50 | 100>(50);
  const [permitOptions, setPermitOptions] = useState<string[]>([]);
  const [zoneOptions, setZoneOptions] = useState<string[]>([]);
  const [detail, setDetail] = useState<RegistryRecord | null>(null);
  const [detailLoadingId, setDetailLoadingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadRecords() {
    const result = await listRegistryRecords({
      search: plateQuery,
      notes: notesQuery,
      permitType: selectedPermit,
      zone: selectedZone,
      pageSize,
      sortBy,
      sortDirection,
    });
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setError(null);
    setRecords(result.data.items);
  }

  useEffect(() => {
    const state = location.state as { notice?: string } | null;
    if (state?.notice) {
      setNotice(state.notice);
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    void (async () => {
      const result = await listRegistryFilterOptions();
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setPermitOptions(result.data.permitTypes);
      setZoneOptions(result.data.zones);
    })();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadRecords();
    }, 180);
    return () => clearTimeout(timer);
  }, [plateQuery, notesQuery, selectedPermit, selectedZone, pageSize, sortBy, sortDirection]);

  function removeFilters() {
    setPlateQuery("");
    setNotesQuery("");
    setSelectedPermit("");
    setSelectedZone("");
    setPageSize(50);
    setSortBy("expiryDate");
    setSortDirection("ASC");
    setDetail(null);
  }

  async function openDetail(recordId: string) {
    if (detail?.id === recordId) {
      setDetail(null);
      return;
    }
    setDetailLoadingId(recordId);
    const result = await getRegistryRecord(recordId);
    setDetailLoadingId(null);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setError(null);
    setDetail(result.data);
  }

  return (
    <main className="card panel">
      <h2>Registry Records</h2>
      <p style={{ marginTop: "0.45rem" }}>Review uploaded authorized plate data.</p>

      <section className="filter-layout" aria-label="Registry filters and sorting">
        <div className="filter-card">
          <h3>Filters</h3>
          <div className="filter-grid">
            <label className="field-label" htmlFor="registry-plate-search">
              Plate
            </label>
            <input
              className="field-input"
              id="registry-plate-search"
              value={plateQuery}
              onChange={(event) => setPlateQuery(event.target.value)}
            />

            <label className="field-label" htmlFor="registry-notes-search">
              Notes
            </label>
            <input
              className="field-input"
              id="registry-notes-search"
              value={notesQuery}
              onChange={(event) => setNotesQuery(event.target.value)}
            />

            <label className="field-label" htmlFor="registry-permit-filter">
              Permit
            </label>
            <select
              className="field-input"
              id="registry-permit-filter"
              value={selectedPermit}
              onChange={(event) => setSelectedPermit(event.target.value)}
            >
              <option value="">All permits</option>
              {permitOptions.map((permit) => (
                <option key={permit} value={permit}>
                  {permit}
                </option>
              ))}
            </select>

            <label className="field-label" htmlFor="registry-zone-filter">
              Zone
            </label>
            <select
              className="field-input"
              id="registry-zone-filter"
              value={selectedZone}
              onChange={(event) => setSelectedZone(event.target.value)}
            >
              <option value="">All zones</option>
              {zoneOptions.map((zone) => (
                <option key={zone} value={zone}>
                  {zone}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="filter-card">
          <h3>Sort</h3>
          <div className="sort-grid">
            <label className="field-label" htmlFor="registry-sort-by">
              Sort by
            </label>
            <select
              className="field-input"
              id="registry-sort-by"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as "expiryDate" | "normalizedPlate")}
            >
              <option value="expiryDate">Expiry date</option>
              <option value="normalizedPlate">Plate</option>
            </select>

            <label className="field-label" htmlFor="registry-sort-direction">
              Direction
            </label>
            <select
              className="field-input"
              id="registry-sort-direction"
              value={sortDirection}
              onChange={(event) => setSortDirection(event.target.value as "ASC" | "DESC")}
            >
              <option value="ASC">Ascending</option>
              <option value="DESC">Descending</option>
            </select>

            <label className="field-label" htmlFor="registry-page-size">
              Page size
            </label>
            <select
              className="field-input"
              id="registry-page-size"
              value={pageSize}
              onChange={(event) => setPageSize(Number(event.target.value) as 25 | 50 | 100)}
            >
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>

            <button
              className="secondary-btn"
              id="registry-remove-filters"
              onClick={removeFilters}
              type="button"
            >
              Remove filters
            </button>
          </div>
        </div>
      </section>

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
              <Fragment key={record.id}>
                <tr>
                  <td>{record.normalizedPlate}</td>
                  <td>{record.permitType ?? "-"}</td>
                  <td>{record.expiryDate ?? "-"}</td>
                  <td>{record.zone ?? "-"}</td>
                  <td>{record.notes ?? "-"}</td>
                  <td>
                    <button className="secondary-btn" onClick={() => void openDetail(record.id)} type="button">
                      {detailLoadingId === record.id
                        ? "Loading..."
                        : detail?.id === record.id
                          ? "Hide details"
                          : "View details"}
                    </button>
                  </td>
                </tr>
                {detail?.id === record.id ? (
                  <tr>
                    <td colSpan={6}>
                      <section aria-label={`Details for ${record.normalizedPlate}`}>
                        <h3 style={{ marginBottom: "0.5rem" }}>Record details</h3>
                        <dl className="detail-grid">
                          <div>
                            <dt>Jurisdiction</dt>
                            <dd>{detail.jurisdictionId}</dd>
                          </div>
                          <div>
                            <dt>Permit</dt>
                            <dd>{detail.permitType ?? "-"}</dd>
                          </div>
                          <div>
                            <dt>Expiry</dt>
                            <dd>{detail.expiryDate ?? "-"}</dd>
                          </div>
                          <div>
                            <dt>Zone</dt>
                            <dd>{detail.zone ?? "-"}</dd>
                          </div>
                          <div>
                            <dt>Notes</dt>
                            <dd>{detail.notes ?? "-"}</dd>
                          </div>
                        </dl>
                      </section>
                    </td>
                  </tr>
                ) : null}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {error ? (
        <p className="alert" role="alert">
          {error}
        </p>
      ) : null}
      {notice ? <p style={{ marginTop: "0.7rem" }}>{notice}</p> : null}
    </main>
  );
}
