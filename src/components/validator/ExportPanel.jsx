export default function ExportPanel({ comparison, onExport, stage }) {
  const mismatchCount = comparison?.mismatchCount || 0;

  const features = [
    { icon: 'bi-table',           title: 'Extracted Data',     desc: 'All Excel source records', warn: false },
    { icon: 'bi-arrow-left-right',title: 'Comparison Results', desc: 'Excel vs PDF side-by-side', warn: false },
    { icon: 'bi-flag-fill',       title: `Flag Column ${mismatchCount > 0 ? `(${mismatchCount} flagged)` : '(All clear)'}`,
                                   desc: mismatchCount > 0 ? 'Mismatch rows marked' : 'No flags required', warn: mismatchCount > 0 },
    { icon: 'bi-info-circle',     title: 'Metadata Header',    desc: 'MSP, Client & date info', warn: false },
  ];

  return (
    <div className="db-card">
      <div className="db-card-header">
        <div className="db-card-icon" style={{ background: '#d1fae5', color: '#059669' }}>
          <i className="bi bi-download" />
        </div>
        <h2 className="db-card-title">Step 5 — Generate & Download Report</h2>
      </div>

      <div className="export-features-grid">
        {features.map((f, i) => (
          <div key={i} className={`export-feature-card${f.warn ? ' warn' : ''}`}>
            <i className={`bi ${f.icon} export-feature-icon`} style={{ color: f.warn ? '#d97706' : 'var(--primary)' }} />
            <span className="export-feature-title">{f.title}</span>
            <span className="export-feature-desc">{f.desc}</span>
          </div>
        ))}
      </div>

      <div className="d-flex align-items-center gap-3 flex-wrap">
        <button className="btn btn-success-brand lg" onClick={onExport}>
          <i className="bi bi-file-earmark-excel-fill" />
          {stage === 'exported' ? 'Re-download Report' : 'Download Final Excel Report'}
        </button>
        {stage === 'exported' && (
          <span style={{ fontSize: '0.835rem', color: '#059669', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
            <i className="bi bi-check-circle-fill" /> Exported successfully
          </span>
        )}
      </div>
    </div>
  );
}
