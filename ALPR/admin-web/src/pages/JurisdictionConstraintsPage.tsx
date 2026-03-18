import { useEffect, useState } from "react";
import { SubstitutionGroupEditor } from "../components/rules/SubstitutionGroupEditor";
import {
  getJurisdictionConstraints,
  listJurisdictions,
  saveJurisdictionConstraints,
  type JurisdictionOption,
} from "../services/apiClient";

export function JurisdictionConstraintsPage() {
  const [jurisdictions, setJurisdictions] = useState<JurisdictionOption[]>([]);
  const [jurisdictionId, setJurisdictionId] = useState("");
  const [allowedCharactersInput, setAllowedCharactersInput] = useState("");
  const [forbiddenSubstitutionGroups, setForbiddenSubstitutionGroups] = useState<string[][]>([]);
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
      if (active.length === 0) {
        setLoading(false);
        return;
      }
      setJurisdictionId(active[0].id);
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
      const result = await getJurisdictionConstraints(jurisdictionId);
      if (!result.ok) {
        if (result.status === 404) {
          setAllowedCharactersInput("");
          setForbiddenSubstitutionGroups([]);
          setSyncStatus(null);
          setVersion(null);
          setInfo("No constraints configured yet for this jurisdiction.");
          return;
        }
        setError(result.message);
        return;
      }
      setError(null);
      setInfo(null);
      setAllowedCharactersInput(result.data.allowedCharacters.join(", "));
      setForbiddenSubstitutionGroups(result.data.forbiddenSubstitutionGroups);
      setSyncStatus(result.data.syncStatus);
      setVersion(result.data.version);
    })();
  }, [jurisdictionId]);

  async function handleSave() {
    const allowedCharacters = allowedCharactersInput
      .split(",")
      .map((entry) => entry.trim().toUpperCase())
      .filter(Boolean);
    if (allowedCharacters.length === 0) {
      setError("Provide at least one allowed character.");
      return;
    }

    setSaving(true);
    setError(null);
    const result = await saveJurisdictionConstraints(jurisdictionId, {
      allowedCharacters,
      forbiddenSubstitutionGroups,
    });
    setSaving(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setInfo(null);
    setSyncStatus(result.data.syncStatus);
    setVersion(result.data.version);
    setAllowedCharactersInput(result.data.allowedCharacters.join(", "));
    setForbiddenSubstitutionGroups(result.data.forbiddenSubstitutionGroups);
  }

  if (loading) {
    return (
      <main className="card panel">
        <h2>Jurisdiction Character Constraints</h2>
        <p>Loading constraints...</p>
      </main>
    );
  }

  return (
    <main className="card panel">
      <h2>Jurisdiction Character Constraints</h2>
      <p style={{ marginTop: "0.45rem", marginBottom: "1rem" }}>
        Configure allowed characters and forbidden substitutions to reduce recognition errors.
      </p>

      <div className="form-grid">
        <label className="field-label" htmlFor="constraint-jurisdiction">
          Jurisdiction
        </label>
        <select
          className="field-input"
          id="constraint-jurisdiction"
          value={jurisdictionId}
          onChange={(event) => setJurisdictionId(event.target.value)}
        >
          {jurisdictions.map((jurisdiction) => (
            <option key={jurisdiction.id} value={jurisdiction.id}>
              {jurisdiction.code} - {jurisdiction.name}
            </option>
          ))}
        </select>

        <label className="field-label" htmlFor="allowed-characters">
          Allowed characters
        </label>
        <input
          className="field-input"
          id="allowed-characters"
          value={allowedCharactersInput}
          onChange={(event) => setAllowedCharactersInput(event.target.value)}
          placeholder="A, B, C, 0, 1..."
        />

        <label className="field-label">Forbidden substitution groups</label>
        <SubstitutionGroupEditor
          groups={forbiddenSubstitutionGroups}
          onChange={setForbiddenSubstitutionGroups}
        />

        <button className="primary-btn" type="button" disabled={saving} onClick={handleSave}>
          {saving ? "Saving..." : "Save constraints"}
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
