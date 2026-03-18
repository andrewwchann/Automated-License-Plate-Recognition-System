import { useEffect, useState } from "react";

interface FormatPatternEditorProps {
  patterns: string[];
  onChange: (patterns: string[]) => void;
}

export function FormatPatternEditor({ patterns, onChange }: FormatPatternEditorProps) {
  const [draftPatterns, setDraftPatterns] = useState<string[]>([]);

  useEffect(() => {
    setDraftPatterns(patterns);
  }, [patterns]);

  function commit(index: number, value: string) {
    const next = [...patterns];
    next[index] = value.trim().toUpperCase();
    onChange(next.filter((pattern) => pattern.length > 0));
  }

  function updateDraft(index: number, value: string) {
    const next = [...draftPatterns];
    next[index] = value.toUpperCase();
    setDraftPatterns(next);
  }

  function addPattern() {
    onChange([...draftPatterns.map((pattern) => pattern.trim().toUpperCase()).filter(Boolean), ""]);
  }

  function removePattern(index: number) {
    onChange(patterns.filter((_, candidateIndex) => candidateIndex !== index));
  }

  return (
    <div className="form-grid">
      <p className="helper-text">
        Pattern tokens: <code>L</code> = letter A-Z, <code>D</code> = digit 0-9, <code>-</code> = literal dash.
        Example: <code>LLDDDD</code> or <code>LDD-DDD</code>.
      </p>
      {draftPatterns.map((pattern, index) => (
        <div key={`pattern-${index}`} className="substitution-group-card">
          <label className="field-label" htmlFor={`format-pattern-${index}`}>
            Pattern {index + 1}
          </label>
          <div className="format-pattern-row">
            <input
              className="field-input"
              id={`format-pattern-${index}`}
              aria-label={`Format pattern ${index + 1}`}
              value={pattern}
              onChange={(event) => updateDraft(index, event.target.value)}
              onBlur={() => commit(index, pattern)}
              placeholder="Example: LLDDDD"
            />
            <button className="secondary-btn" type="button" onClick={() => removePattern(index)}>
              Remove
            </button>
          </div>
        </div>
      ))}
      <button className="secondary-btn" type="button" onClick={addPattern}>
        Add pattern
      </button>
    </div>
  );
}
