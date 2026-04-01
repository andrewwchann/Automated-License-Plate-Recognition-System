import { FormEvent, Fragment, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { LoadingSpinner } from "../components/LoadingSpinner";
import {
  addPlatesToRegistry,
  deactivateRegistryPlate,
  getRegistryRecord,
  listRegistryFilterOptions,
  listRegistryRecords,
  normalizePlateKey,
  updateRegistryPlate,
  type CloudRegistryUpdatePayload,
  type RegistryRecord,
} from "../services/apiClient";

const emptyUpdate: CloudRegistryUpdatePayload = {
  plate_string: "",
  new_permit_type: "",
  new_expiry_date: "",
  new_lot_zone: "",
};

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
  const [detailRowKey, setDetailRowKey] = useState<string | null>(null);
  const [detailLoadingRowKey, setDetailLoadingRowKey] = useState<string | null>(null);
  const [editTarget, setEditTarget] = useState<RegistryRecord | null>(null);
  const [editRowKey, setEditRowKey] = useState<string | null>(null);

  const [updatePayload, setUpdatePayload] = useState<CloudRegistryUpdatePayload>(emptyUpdate);
  const [updateSubmitting, setUpdateSubmitting] = useState(false);
  const [deletingRecordKey, setDeletingRecordKey] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string | null>(null);

  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadRecords() {
    setRefreshing(true);
    try {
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
      setLastUpdatedAt(new Date().toISOString());
    } finally {
      setRefreshing(false);
    }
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

  async function openDetail(record: RegistryRecord, rowKey: string) {
    if (detailRowKey === rowKey) {
      setDetail(null);
      setDetailRowKey(null);
      return;
    }
    setDetailLoadingRowKey(rowKey);
    const result = await getRegistryRecord(record.normalizedPlate);
    setDetailLoadingRowKey(null);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setError(null);
    setDetail(result.data);
    setDetailRowKey(rowKey);
  }

  async function handleUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editTarget) {
      setError("Select a plate from the list before editing.");
      return;
    }
    if (
      !updatePayload.plate_string.trim() ||
      !updatePayload.new_permit_type.trim() ||
      !updatePayload.new_expiry_date.trim() ||
      !updatePayload.new_lot_zone.trim()
    ) {
      setError("Plate string, permit type, expiry date, and lot zone are required.");
      return;
    }

    setUpdateSubmitting(true);
    setError(null);
    setNotice(null);

    const originalPlate = normalizePlateKey(editTarget.normalizedPlate);
    const targetPlate = normalizePlateKey(updatePayload.plate_string);
    const updateRequest: CloudRegistryUpdatePayload = {
      plate_string: targetPlate,
      new_permit_type: updatePayload.new_permit_type.trim(),
      new_expiry_date: updatePayload.new_expiry_date.trim(),
      new_lot_zone: updatePayload.new_lot_zone.trim(),
    };
    const isPlateChange = targetPlate !== originalPlate;

    let result:
      | { ok: true; data: { message: string; version: number } }
      | { ok: false; status: number; message: string };

    if (isPlateChange) {
      const duplicateCheck = await getRegistryRecord(targetPlate);
      if (duplicateCheck.ok && duplicateCheck.data.id !== editTarget.id) {
        setUpdateSubmitting(false);
        setError("A record with that plate string already exists.");
        return;
      }

      const addResult = await addPlatesToRegistry([
        {
          plate_string: targetPlate,
          permit_type: updateRequest.new_permit_type,
          expiry_date: updateRequest.new_expiry_date,
          lot_zone: updateRequest.new_lot_zone,
        },
      ]);
      if (!addResult.ok) {
        setUpdateSubmitting(false);
        setError(`Failed to add new plate string: ${addResult.message}`);
        return;
      }

      const deactivateResult = await deactivateRegistryPlate({ plate_string: originalPlate });
      if (!deactivateResult.ok) {
        setUpdateSubmitting(false);
        setError(
          `New plate was added, but failed to delete old plate ${originalPlate}: ${deactivateResult.message}`,
        );
        return;
      }

      result = {
        ok: true,
        data: {
          message: `Plate updated from ${originalPlate} to ${targetPlate}`,
          version: deactivateResult.data.version,
        },
      };
    } else {
      result = await updateRegistryPlate(updateRequest);
    }
    setUpdateSubmitting(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }

    setUpdatePayload(emptyUpdate);
    setEditTarget(null);
    setNotice(result.data.message);
    void loadRecords();
  }

  async function handleDelete(record: RegistryRecord, rowKey: string) {
    const confirmed = window.confirm(`Delete plate ${record.normalizedPlate}?`);
    if (!confirmed) {
      return;
    }

    setDeletingRecordKey(rowKey);
    setError(null);
    setNotice(null);

    let result: Awaited<ReturnType<typeof deactivateRegistryPlate>>;
    try {
      result = await deactivateRegistryPlate({ plate_string: record.normalizedPlate });
    } finally {
      setDeletingRecordKey(null);
    }
    if (!result.ok) {
      setError(result.message);
      return;
    }

    if (editRowKey === rowKey) {
      setEditTarget(null);
      setEditRowKey(null);
      setUpdatePayload(emptyUpdate);
    }
    setNotice(`Plate ${record.normalizedPlate} deleted.`);
    void loadRecords();
  }

  function selectPlateForEdit(record: RegistryRecord, rowKey: string) {
    if (editRowKey === rowKey) {
      setEditTarget(null);
      setEditRowKey(null);
      setUpdatePayload(emptyUpdate);
      return;
    }
    setEditTarget(record);
    setEditRowKey(rowKey);
    setUpdatePayload({
      plate_string: record.normalizedPlate,
      new_permit_type: record.permitType ?? "",
      new_expiry_date: record.expiryDate ?? "",
      new_lot_zone: record.zone ?? "",
    });
    setError(null);
  }

  return (
    <main className="card panel">
      <h2>Registry Records</h2>
      <p style={{ marginTop: "0.45rem" }}>Review uploaded authorized plate data.</p>
      <div className="page-actions">
        <button
          className="secondary-btn"
          id="registry-refresh"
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
            {records.map((record, index) => {
              const rowKey = `${record.id}-${index}`;
              return (
              <Fragment key={rowKey}>
                <tr>
                  <td>{record.normalizedPlate}</td>
                  <td>{record.permitType ?? "-"}</td>
                  <td>{record.expiryDate ?? "-"}</td>
                  <td>{record.zone ?? "-"}</td>
                  <td>{record.notes ?? "-"}</td>
                  <td>
                    <button className="secondary-btn table-action-btn" onClick={() => void openDetail(record, rowKey)} type="button">
                      {detailLoadingRowKey === rowKey
                        ? "Loading..."
                        : detailRowKey === rowKey
                          ? "Hide details"
                          : "View details"}
                    </button>
                    <button
                      className="secondary-btn table-action-btn"
                      style={{ marginLeft: "0.45rem" }}
                      onClick={() => selectPlateForEdit(record, rowKey)}
                      type="button"
                    >
                      {editRowKey === rowKey ? "Hide edit" : "Edit plate"}
                    </button>
                    <button
                      className="secondary-btn table-action-btn"
                      style={{ marginLeft: "0.45rem" }}
                      onClick={() => void handleDelete(record, rowKey)}
                      type="button"
                      disabled={deletingRecordKey === rowKey}
                    >
                      {deletingRecordKey === rowKey ? "Deleting..." : "Delete"}
                    </button>
                  </td>
                </tr>
                {detailRowKey === rowKey ? (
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
                {editRowKey === rowKey ? (
                  <tr>
                    <td colSpan={6}>
                      <section aria-label={`Edit ${record.normalizedPlate}`}>
                        <h3 style={{ marginBottom: "0.6rem" }}>Edit plate</h3>
                        <form className="form-grid" onSubmit={handleUpdate}>
                          <label className="field-label" htmlFor={`edit-selected-plate-${record.id}`}>
                            Plate string
                          </label>
                          <input
                            className="field-input"
                            id={`edit-selected-plate-${record.id}`}
                            value={updatePayload.plate_string}
                            onChange={(event) =>
                              setUpdatePayload((prev) => ({
                                ...prev,
                                plate_string: event.target.value,
                              }))
                            }
                          />

                          <label className="field-label" htmlFor={`edit-permit-type-${record.id}`}>
                            New permit type
                          </label>
                          <input
                            className="field-input"
                            id={`edit-permit-type-${record.id}`}
                            value={updatePayload.new_permit_type}
                            onChange={(event) =>
                              setUpdatePayload((prev) => ({
                                ...prev,
                                new_permit_type: event.target.value,
                              }))
                            }
                          />

                          <label className="field-label" htmlFor={`edit-expiry-date-${record.id}`}>
                            New expiry date
                          </label>
                          <input
                            className="field-input"
                            id={`edit-expiry-date-${record.id}`}
                            type="date"
                            value={updatePayload.new_expiry_date}
                            onChange={(event) =>
                              setUpdatePayload((prev) => ({
                                ...prev,
                                new_expiry_date: event.target.value,
                              }))
                            }
                          />

                          <label className="field-label" htmlFor={`edit-lot-zone-${record.id}`}>
                            New lot zone
                          </label>
                          <input
                            className="field-input"
                            id={`edit-lot-zone-${record.id}`}
                            value={updatePayload.new_lot_zone}
                            onChange={(event) =>
                              setUpdatePayload((prev) => ({
                                ...prev,
                                new_lot_zone: event.target.value,
                              }))
                            }
                          />

                          <button className="primary-btn" type="submit" disabled={updateSubmitting}>
                            {updateSubmitting ? "Saving..." : "Update plate"}
                          </button>
                        </form>
                      </section>
                    </td>
                  </tr>
                ) : null}
              </Fragment>
            );
            })}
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
