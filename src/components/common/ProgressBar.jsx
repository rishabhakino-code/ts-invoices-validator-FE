import { useEffect, useState } from 'react';

export default function ProgressBar({ pct, label, color = 'var(--primary)' }) {
  const [displayPct, setDisplayPct] = useState(0);

  // Delay mount so CSS transition actually fires (0 → value)
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setDisplayPct(Math.min(100, Math.max(0, Number(pct) || 0)));
    });
    return () => cancelAnimationFrame(id);
  }, [pct]);

  return (
    <div className="progress-bar-container" style={{ marginTop: '1rem' }}>
      <div className="progress-bar-header">
        <span className="progress-bar-label">{label || 'Processing...'}</span>
        <span className="progress-bar-percentage">{displayPct}%</span>
      </div>
      <div className="progress-bar-track">
        <div
          className="progress-bar-fill"
          style={{
            width: `${displayPct}%`,
            backgroundColor: color,
          }}
        />
      </div>
    </div>
  );
}
