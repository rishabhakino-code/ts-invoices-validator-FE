export default function ProgressBar({ pct, label, color = 'var(--primary)' }) {
  const resolvedColor =
    color.startsWith('var(')
      ? getComputedStyle(document.documentElement).getPropertyValue(
          color.slice(4, -1).trim()   // extracts "--primary" from "var(--primary)"
        ).trim()
      : color;

  return (
    <div className="db-progress-wrap">
      <div className="db-progress-top">
        <span className="db-progress-label">{label}</span>
        <span className="db-progress-pct" style={{ color }}>{pct}%</span>
      </div>
      <div className="db-progress-track">
        <div
          className="db-progress-fill"
          style={{
            width: `${pct}%`,
            background: `linear-gradient(90deg, ${resolvedColor}, ${resolvedColor}bb)`
          }}
        />
      </div>
    </div>
  );
}