import { useEffect, useState } from "react";
import { FormatPatternEditor } from "../components/rules/FormatPatternEditor";
import {
  getJurisdictionFormatRules,
  listJurisdictions,
  saveJurisdictionFormatRules,
  type JurisdictionOption,
} from "../services/apiClient";

export function JurisdictionFormatRulesPage() {
  const [jurisdictions, setJurisdictions] = useState<JurisdictionOption[]>([]);
  const [jurisdictionId, setJurisdictionId] = useState("");
  const [minLengthInput, setMinLengthInput] = useState("");
  const [maxLengthInput, setMaxLengthInput] = useState("");
  const [patterns, setPatterns] = useState<string[]>([]);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [version, setVersion] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      const result = await listJurisdictions();
      if (!result.ok) {
        setError("Unable to load jurisdictions.");
        setLoading(false);
        return;
      }
      const active = result.data.filter((item) => item.status === "ACTIVE");
      setJurisdictions(active);
      if (active.length > 0) {
        setJurisdictionId(active[0].id);
      }
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (!jurisdictionId) {
      return;
    }
    void (async () => {
      setError(null);
      setInfo(null);
      const result = await getJurisdictionFormatRules(jurisdictionId);
      if (!result.ok) {
        if (result.status === 404) {
          setMinLengthInput("");
          setMaxLengthInput("");
          setPatterns([]);
          setSyncStatus(null);
          setVersion(null);
          setInfo("No format rules configured yet for this jurisdiction.");
          return;
        }
        setError(result.message);
        return;
      }
      setError(null);
      setInfo(null);
      setMinLengthInput(String(result.data.minLength));
      setMaxLengthInput(String(result.data.maxLength));
      setPatterns(result.data.patterns);
      setSyncStatus(result.data.syncStatus);
      setVersion(result.data.version);
    })();
  }, [jurisdictionId]);

  async function handleSave() {
    const minLength = Number(minLengthInput);
    const maxLength = Number(maxLengthInput);
    if (!Number.isInteger(minLength) || !Number.isInteger(maxLength)) {
      setError("Minimum and maximum length are required.");
      return;
    }

    setSaving(true);
    setError(null);
    const result = await saveJurisdictionFormatRules(jurisdictionId, {
      minLength,
      maxLength,
      patterns: patterns.filter(Boolean),
    });
    setSaving(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setInfo(null);
    setMinLengthInput(String(result.data.minLength));
    setMaxLengthInput(String(result.data.maxLength));
    setPatterns(result.data.patterns);
    setSyncStatus(result.data.syncStatus);
    setVersion(result.data.version);
  }

  if (loading) {
    return (
      <main className="card panel">
        <h2>Jurisdiction Format Rules</h2>
        <p>Loading format rules...</p>
      </main>
    );
  }

  return (
    <main className="card panel">
      <h2>Jurisdiction Format Rules</h2>
      <p style={{ marginTop: "0.45rem", marginBottom: "1rem" }}>
        Define valid plate length ranges and token-based format patterns per jurisdiction.
      </p>

      <div className="form-grid">
        <label className="field-label" htmlFor="format-jurisdiction">
          Jurisdiction
        </label>
        <select
          className="field-input"
          id="format-jurisdiction"
          value={jurisdictionId}
          onChange={(event) => setJurisdictionId(event.target.value)}
        >
          {jurisdictions.map((jurisdiction) => (
            <option key={jurisdiction.id} value={jurisdiction.id}>
              {jurisdiction.code} - {jurisdiction.name}
            </option>
          ))}
        </select>

        <label className="field-label" htmlFor="format-min-length">
          Minimum length
        </label>
        <input
          className="field-input"
          id="format-min-length"
          type="number"
          min={1}
          value={minLengthInput}
          onChange={(event) => setMinLengthInput(event.target.value)}
        />

        <label className="field-label" htmlFor="format-max-length">
          Maximum length
        </label>
        <input
          className="field-input"
          id="format-max-length"
          type="number"
          min={1}
          value={maxLengthInput}
          onChange={(event) => setMaxLengthInput(event.target.value)}
        />

        <label className="field-label">Format patterns</label>
        <FormatPatternEditor patterns={patterns} onChange={setPatterns} />

        <button className="primary-btn" type="button" disabled={saving} onClick={handleSave}>
          {saving ? "Saving..." : "Save format rules"}
        </button>
      </div>

      {syncStatus ? (
        <p style={{ marginTop: "0.8rem" }}>
          Sync status: <strong>{syncStatus}</strong> {version ? `(version ${version})` : ""}
        </p>
      ) : null}

      {error ? (
        <p className="alert" role="alert">
          {error}
        </p>
      ) : null}
      {!error && info ? <p style={{ marginTop: "0.5rem" }}>{info}</p> : null}
    </main>
  );
}
