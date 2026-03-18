import { FormEvent, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  createRegistryUpload,
  listJurisdictions,
  type JurisdictionOption,
  type RegistryUpdateMode,
} from "../services/apiClient";

export function RegistryUploadPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [jurisdictions, setJurisdictions] = useState<JurisdictionOption[]>([]);
  const [jurisdictionId, setJurisdictionId] = useState("");
  const [mode, setMode] = useState<RegistryUpdateMode>("MERGE");
  const [replaceConfirmed, setReplaceConfirmed] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [loadingJurisdictions, setLoadingJurisdictions] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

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
        setError("Unable to load jurisdictions.");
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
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

    setSubmitting(true);
    setError(null);
    setNotice(null);

    const result = await createRegistryUpload({ jurisdictionId, mode, file });
    if (result.ok) {
      navigate(`/registry/uploads/${result.data.id}/review`);
      setSubmitting(false);
      return;
    }

    setSubmitting(false);
    setError(result.message);
  }

  return (
    <main className="card panel">
      <h2>Upload Authorized Plate Registry</h2>
      <p style={{ marginTop: "0.45rem", marginBottom: "1.2rem" }}>
        Upload CSV/XLSX data for permit plate updates.
      </p>

      <form className="form-grid" onSubmit={handleSubmit}>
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

        <button className="primary-btn" disabled={submitting} type="submit">
          {submitting ? "Uploading..." : "Upload for review"}
        </button>
      </form>

      {error ? (
        <p className="alert" role="alert">
          {error}
        </p>
      ) : null}
      {notice ? <p style={{ marginTop: "0.7rem" }}>{notice}</p> : null}
    </main>
  );
}
