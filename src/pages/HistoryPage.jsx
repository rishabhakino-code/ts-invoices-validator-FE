export default function HistoryPage() {
  const rows = [
    { id: '001', msp: 'NovaTech Solutions',   client: 'Apex Retail Group',   records: 6, status: 'matched',    date: '2024-01-30' },
    { id: '002', msp: 'NovaTech Solutions',   client: 'BlueStar Finance',    records: 5, status: 'mismatched', date: '2024-01-28' },
    { id: '003', msp: 'Meridian IT Services', client: 'Falcon Legal LLP',    records: 8, status: 'matched',    date: '2024-01-25' },
    { id: '004', msp: 'Meridian IT Services', client: 'GreenLeaf Energy',    records: 4, status: 'pending',    date: '2024-01-22' },
    { id: '005', msp: 'CloudBridge Partners', client: 'Driftwood Media',     records: 7, status: 'mismatched', date: '2024-01-19' },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Validation History</h1>
          <p className="page-subtitle">Browse all past Excel ↔ PDF validation sessions</p>
        </div>
      </div>

      <div className="db-card">
        <div className="db-card-header">
          <div className="db-card-icon"><i className="bi bi-clock-history" /></div>
          <h2 className="db-card-title">All Sessions</h2>
          <span style={{ marginLeft: 'auto', fontSize: '0.775rem', color: 'var(--text-muted)' }}>
            {rows.length} total
          </span>
        </div>
        <div className="table-scroll">
          <table className="db-table">
            <thead>
              <tr>
                <th>Session</th><th>MSP</th><th>Client</th>
                <th>Records</th><th>Status</th><th>Date</th><th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.id}>
                  <td className="mono" style={{ color: 'var(--text-muted)' }}>#{r.id}</td>
                  <td>{r.msp}</td>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{r.client}</td>
                  <td style={{ textAlign: 'center' }}>{r.records}</td>
                  <td>
                    {r.status === 'matched'    && <span className="flag-badge match"><i className="bi bi-check-lg me-1"/>Matched</span>}
                    {r.status === 'mismatched' && <span className="flag-badge mismatch"><i className="bi bi-flag-fill me-1"/>Mismatched</span>}
                    {r.status === 'pending'    && <span className="val-chip" style={{ background: '#f3f4f6', color: '#6b7280', padding: '2px 9px' }}>
                      <i className="bi bi-hourglass me-1"/>Pending</span>}
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>{r.date}</td>
                  <td>
                    <button className="btn btn-sm" style={{ fontSize: '0.72rem', color: 'var(--primary)',
                      background: 'var(--primary-bg)', border: 'none', borderRadius: 6, padding: '3px 10px' }}>
                      <i className="bi bi-download me-1"/>Report
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
