import { FormEvent, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  addPlatesToRegistry,
  createRegistryUpload,
  listJurisdictions,
  type CloudRegistryPlateInput,
  type JurisdictionOption,
  type RegistryUpdateMode,
} from "../services/apiClient";

const emptySinglePlate: CloudRegistryPlateInput = {
  plate_string: "",
  permit_type: "",
  expiry_date: "",
  lot_zone: "",
};

export function RegistryUploadPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [jurisdictions, setJurisdictions] = useState<JurisdictionOption[]>([]);
  const [jurisdictionId, setJurisdictionId] = useState("");
  const [mode, setMode] = useState<RegistryUpdateMode>("MERGE");
  const [replaceConfirmed, setReplaceConfirmed] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [loadingJurisdictions, setLoadingJurisdictions] = useState(true);

  const [singlePlate, setSinglePlate] = useState<CloudRegistryPlateInput>(emptySinglePlate);

  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submittingLegacy, setSubmittingLegacy] = useState(false);
  const [submittingSingle, setSubmittingSingle] = useState(false);

  useEffect(() => {
    const state = location.state as { notice?: string } | null;
    if (state?.notice) {
      setNotice(state.notice);
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    void (async () => {
      const result = await listJurisdictions();
      if (!result.ok) {
        setLoadingJurisdictions(false);
        return;
      }

      const activeJurisdictions = result.data.filter((candidate) => candidate.status === "ACTIVE");
      setJurisdictions(activeJurisdictions);
      if (activeJurisdictions.length > 0) {
        setJurisdictionId(activeJurisdictions[0].id);
      }
      setLoadingJurisdictions(false);
    })();
  }, []);

  async function handleLegacyUploadSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!jurisdictionId) {
      setError("Select a jurisdiction before uploading.");
      return;
    }
    if (!file) {
      setError("Please choose a CSV or XLSX file.");
      return;
    }
    if (mode === "REPLACE" && !replaceConfirmed) {
      setError("Confirm full replacement before continuing.");
      return;
    }
    if (mode === "REPLACE") {
      const accepted = window.confirm(
        "Replace mode will overwrite all existing registry records for this jurisdiction. Continue?",
      );
      if (!accepted) {
        setError("Replace upload cancelled.");
        return;
      }
    }

    setSubmittingLegacy(true);
    setError(null);
    setNotice(null);

    const result = await createRegistryUpload({ jurisdictionId, mode, file });
    setSubmittingLegacy(false);
    if (result.ok) {
      navigate(`/registry/uploads/${result.data.id}/review`);
      return;
    }

    setError(result.message);
  }

  async function handleSingleCloudAddSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      !singlePlate.plate_string.trim() ||
      !singlePlate.permit_type.trim() ||
      !singlePlate.expiry_date.trim() ||
      !singlePlate.lot_zone.trim()
    ) {
      setError("All single-plate fields are required.");
      return;
    }

    setSubmittingSingle(true);
    setError(null);
    setNotice(null);

    const result = await addPlatesToRegistry([singlePlate]);
    setSubmittingSingle(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }

    setSinglePlate(emptySinglePlate);
    setNotice(`${result.data.message} (version ${result.data.version})`);
  }

  return (
    <main className="card panel">
      <h2>Add Plates to Registry</h2>
      <p style={{ marginTop: "0.45rem", marginBottom: "1.2rem" }}>
        Upload a registry file for review or quickly add a single plate.
      </p>

      <section className="filter-card" aria-label="Upload file for review">
        <h3>Upload file for review</h3>
        <form className="form-grid" onSubmit={handleLegacyUploadSubmit}>
          <label className="field-label" htmlFor="jurisdictionId">
            Jurisdiction
          </label>
          <select
            className="field-input"
            id="jurisdictionId"
            value={jurisdictionId}
            disabled={loadingJurisdictions || jurisdictions.length === 0}
            onChange={(event) => setJurisdictionId(event.target.value)}
          >
            {jurisdictions.map((jurisdiction) => (
              <option key={jurisdiction.id} value={jurisdiction.id}>
                {jurisdiction.code} - {jurisdiction.name}
              </option>
            ))}
          </select>

          <label className="field-label" htmlFor="mode">
            Update mode
          </label>
          <select
            className="field-input"
            id="mode"
            value={mode}
            onChange={(event) => {
              const selectedMode = event.target.value as RegistryUpdateMode;
              setMode(selectedMode);
              if (selectedMode !== "REPLACE") {
                setReplaceConfirmed(false);
              }
            }}
          >
            <option value="MERGE">Merge</option>
            <option value="REPLACE">Replace</option>
          </select>

          {mode === "REPLACE" ? (
            <label className="field-label" htmlFor="replace-confirm">
              <input
                id="replace-confirm"
                type="checkbox"
                checked={replaceConfirmed}
                onChange={(event) => setReplaceConfirmed(event.target.checked)}
                style={{ marginRight: "0.5rem" }}
              />
              I understand this will replace all current registry records.
            </label>
          ) : null}

          <label className="field-label" htmlFor="registryFile">
            Registry file
          </label>
          <input
            className="field-input"
            id="registryFile"
            type="file"
            accept=".csv,.xlsx"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          />

          <button className="primary-btn" disabled={submittingLegacy} type="submit">
            {submittingLegacy ? "Uploading..." : "Upload for review"}
          </button>
        </form>
      </section>

      <section className="filter-card" style={{ marginTop: "1rem" }} aria-label="Single plate add">
        <h3>Quick add single plate</h3>
        <form className="form-grid" onSubmit={handleSingleCloudAddSubmit}>
          <label className="field-label" htmlFor="plate-string">
            Plate string
          </label>
          <input
            className="field-input"
            id="plate-string"
            value={singlePlate.plate_string}
            onChange={(event) => setSinglePlate((prev) => ({ ...prev, plate_string: event.target.value }))}
          />

          <label className="field-label" htmlFor="permit-type">
            Permit type
          </label>
          <input
            className="field-input"
            id="permit-type"
            value={singlePlate.permit_type}
            onChange={(event) => setSinglePlate((prev) => ({ ...prev, permit_type: event.target.value }))}
          />

          <label className="field-label" htmlFor="expiry-date">
            Expiry date
          </label>
          <input
            className="field-input"
            id="expiry-date"
            type="date"
            value={singlePlate.expiry_date}
            onChange={(event) => setSinglePlate((prev) => ({ ...prev, expiry_date: event.target.value }))}
          />

          <label className="field-label" htmlFor="lot-zone">
            Lot zone
          </label>
          <input
            className="field-input"
            id="lot-zone"
            value={singlePlate.lot_zone}
            onChange={(event) => setSinglePlate((prev) => ({ ...prev, lot_zone: event.target.value }))}
          />

          <button className="primary-btn" disabled={submittingSingle} type="submit">
            {submittingSingle ? "Submitting..." : "Add plate"}
          </button>
        </form>
      </section>

      {error ? (
        <p className="alert" role="alert">
          {error}
        </p>
      ) : null}
      {notice ? <p style={{ marginTop: "0.7rem" }}>{notice}</p> : null}
    </main>
  );
}
