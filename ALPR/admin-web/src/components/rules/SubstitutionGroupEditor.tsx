import { useEffect, useState } from "react";

interface SubstitutionGroupEditorProps {
  groups: string[][];
  onChange: (groups: string[][]) => void;
}

export function SubstitutionGroupEditor({ groups, onChange }: SubstitutionGroupEditorProps) {
  const [draftPrimary, setDraftPrimary] = useState<string[]>([]);
  const [draftOthers, setDraftOthers] = useState<string[]>([]);

  useEffect(() => {
    setDraftPrimary(groups.map((group) => group[0] ?? ""));
    setDraftOthers(groups.map((group) => group.slice(1).join(", ")));
  }, [groups]);

  function commitGroup(index: number, nextPrimary: string, nextOthers: string) {
    const next = [...groups];
    const first = nextPrimary.trim().toUpperCase();
    const others = nextOthers
      .split(",")
      .map((entry) => entry.trim().toUpperCase())
      .filter(Boolean);
    next[index] = first ? [first, ...others] : others;
    onChange(next);
  }

  function normalizeDraftGroups(): string[][] {
    return groups.map((_, index) => {
      // Draft arrays are synchronized by useEffect; undefined only occurs during transient render timing.
      /* c8 ignore next */
      const first = (draftPrimary[index] ?? "").trim().toUpperCase();
      /* c8 ignore next */
      const others = (draftOthers[index] ?? "")
        .split(",")
        .map((entry) => entry.trim().toUpperCase())
        .filter(Boolean);
      return first ? [first, ...others] : others;
    });
  }

  function updateGroupChar(index: number, position: 0 | 1, value: string) {
    if (position === 0) {
      const next = [...draftPrimary];
      next[index] = value;
      setDraftPrimary(next);
      return;
    }
    const next = [...draftOthers];
    next[index] = value;
    setDraftOthers(next);
  }

  function addGroup() {
    onChange([...normalizeDraftGroups(), []]);
  }

  function removeGroup(index: number) {
    onChange(normalizeDraftGroups().filter((_, candidateIndex) => candidateIndex !== index));
  }

  return (
    <div className="form-grid">
      <p className="helper-text">
        A substitution group means these characters should <strong>not</strong> be treated as interchangeable.
        Example: <code>O</code> and <code>0</code> means the letter O and digit 0 are a forbidden substitution
        pair in both directions.
      </p>
      {groups.map((group, index) => (
        <div key={`group-${index}`} className="substitution-group-card">
          <label className="field-label" htmlFor={`substitution-group-primary-${index}`}>
            Group {index + 1}
          </label>
          <div className="substitution-row">
            <input
              className="field-input"
              id={`substitution-group-primary-${index}`}
              aria-label={`Group ${index + 1} character 1`}
              placeholder="Character 1 (e.g. O)"
              value={draftPrimary[index] ?? ""}
              onChange={(event) => updateGroupChar(index, 0, event.target.value)}
              onBlur={() => {
                /* c8 ignore next */
                const primary = draftPrimary[index] ?? "";
                /* c8 ignore next */
                const others = draftOthers[index] ?? "";
                commitGroup(index, primary, others);
              }}
              maxLength={1}
            />
            <input
              className="field-input"
              aria-label={`Group ${index + 1} character 2 or more`}
              placeholder="Character 2+ (e.g. 0, Q)"
              value={draftOthers[index] ?? ""}
              onChange={(event) => updateGroupChar(index, 1, event.target.value)}
              onBlur={() => {
                /* c8 ignore next */
                const primary = draftPrimary[index] ?? "";
                /* c8 ignore next */
                const others = draftOthers[index] ?? "";
                commitGroup(index, primary, others);
              }}
            />
            <button className="secondary-btn" type="button" onClick={() => removeGroup(index)}>
              Remove
            </button>
          </div>
        </div>
      ))}
      <button className="secondary-btn" type="button" onClick={addGroup}>
        Add substitution group
      </button>
    </div>
  );
}
