interface RecordDetailDrawerProps {
  title: string;
  fields: Array<{ label: string; value: string }>;
  onClose: () => void;
}

export function RecordDetailDrawer({ title, fields, onClose }: RecordDetailDrawerProps) {
  return (
    <aside className="card panel detail-drawer" aria-label="Record details panel">
      <div className="detail-header">
        <h3>Record Details</h3>
        <button className="secondary-btn" onClick={onClose} type="button">
          Close
        </button>
      </div>
      <p style={{ marginBottom: "0.9rem" }}>{title}</p>
      <dl className="detail-grid">
        {fields.map((field) => (
          <div key={field.label}>
            <dt>{field.label}</dt>
            <dd>{field.value}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}
