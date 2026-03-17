export function Select({ label, id, placeholder, options, value, onChange, disabled, locked }) {
  return (
    <div className="field-group">
      <label className="field-label" htmlFor={id}>{label}</label>
      <div className="select-wrapper">
        <select
          id={id}
          className="db-select"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled || locked}
        >
          <option value="">{placeholder}</option>
          {options.map((o) => (
            <option key={o._id || o.id} value={o._id || o.id}>
              {o.name}
            </option>
          ))}
        </select>
        <div className="select-arrow">
          {locked ? (
            <i className="bi bi-lock-fill" style={{ color: "#9ca3af", fontSize: 12 }} />
          ) : (
            <i className="bi bi-chevron-down" style={{ color: disabled ? "#d1d5db" : "#6b7280", fontSize: 12 }} />
          )}
        </div>
      </div>
    </div>
  );
}
