interface HistoryDetailDrawerProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  summaryRows: Array<{ label: string; value: string }>;
  redactionNote?: string | null;
}

export function HistoryDetailDrawer({
  title,
  subtitle,
  onClose,
  summaryRows,
  redactionNote,
}: HistoryDetailDrawerProps) {
  return (
    <section className="card panel detail-drawer" aria-label="History details panel">
      <div className="detail-header">
        <h3>{title}</h3>
        <button className="secondary-btn" type="button" onClick={onClose}>
          Close
        </button>
      </div>
      {subtitle ? <p style={{ marginBottom: "0.7rem" }}>{subtitle}</p> : null}
      <dl className="detail-grid">
        {summaryRows.map((row) => (
          <div key={`${row.label}:${row.value}`}>
            <dt>{row.label}</dt>
            <dd>{row.value || "-"}</dd>
          </div>
        ))}
      </dl>
      {redactionNote ? (
        <p style={{ marginTop: "0.9rem" }}>
          <strong>Redaction:</strong> {redactionNote}
        </p>
      ) : null}
    </section>
  );
}
