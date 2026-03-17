import { Link } from 'react-router-dom';

const STATS = [
  { icon: 'bi-building',          label: 'Total MSPs',         value: '3',   color: '#eef2ff', accent: 'var(--primary)' },
  { icon: 'bi-people',            label: 'Total Clients',       value: '8',   color: '#ecfdf5', accent: '#10b981' },
  { icon: 'bi-file-earmark-check',label: 'Reports Generated',   value: '24',  color: '#fffbeb', accent: '#f59e0b' },
  { icon: 'bi-flag',              label: 'Flagged Mismatches',  value: '5',   color: '#fee2e2', accent: '#ef4444' },
];

const RECENT = [
  { client: 'Apex Retail Group',  msp: 'NovaTech',    status: 'matched',   date: '2024-01-30' },
  { client: 'BlueStar Finance',   msp: 'NovaTech',    status: 'mismatched',date: '2024-01-28' },
  { client: 'Falcon Legal LLP',   msp: 'Meridian IT', status: 'matched',   date: '2024-01-25' },
  { client: 'GreenLeaf Energy',   msp: 'Meridian IT', status: 'pending',   date: '2024-01-22' },
];

export default function DashboardPage() {
  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">TSInvoices</h1>
          <p className="page-subtitle">Overview of your TSInvoices validation activity</p>
        </div>
        <Link to="/validator" className="btn btn-primary-brand">
          <i className="bi bi-plus-lg" /> New Validation
        </Link>
      </div>

      {/* Stats */}
      <div className="row g-3 mb-4">
        {STATS.map((s, i) => (
          <div key={i} className="col-6 col-lg-3">
            <div className="stat-card">
              <div className="stat-icon" style={{ background: s.color }}>
                <i className={`bi ${s.icon}`} style={{ color: s.accent }} />
              </div>
              <div>
                <div className="stat-value">{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="db-card">
        <div className="db-card-header">
          <div className="db-card-icon"><i className="bi bi-clock-history" /></div>
          <h2 className="db-card-title">Recent Validations</h2>
          <Link to="/history" style={{ fontSize: '0.8rem', color: 'var(--primary)', marginLeft: 'auto', textDecoration: 'none', fontWeight: 600 }}>
            View All <i className="bi bi-arrow-right" />
          </Link>
        </div>

        <div className="table-scroll">
          <table className="db-table">
            <thead>
              <tr>
                <th>Client</th>
                <th>MSP</th>
                <th>Status</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {RECENT.map((r, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{r.client}</td>
                  <td>{r.msp}</td>
                  <td>
                    <StatusBadge status={r.status} />
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>{r.date}</td>
                  <td>
                    <Link to="/validator" style={{ fontSize: '0.75rem', color: 'var(--primary)', textDecoration: 'none' }}>
                      View <i className="bi bi-arrow-right" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Start */}
      {/*<div className="db-card" style={{ background: 'linear-gradient(135deg, #0c0b14 0%, #1a1842 100%)', border: 'none' }}>
        <div className="row align-items-center">
          <div className="col-lg-8">
            <h3 style={{ color: '#fff', fontWeight: 700, marginBottom: 8 }}>Ready to validate your data?</h3>
            <p style={{ color: '#8b8bbf', marginBottom: 0, fontSize: '0.875rem' }}>
              Select your MSP and Client, upload the Excel source file and PDF for comparison, and download a flagged report in minutes.
            </p>
          </div>
          <div className="col-lg-4 text-lg-end mt-3 mt-lg-0">
            <Link to="/validator" className="btn btn-primary-brand" style={{ padding: '11px 24px' }}>
              <i className="bi bi-arrow-right-circle" /> Start Validation
            </Link>
          </div>
        </div>
      </div>*/}
    </>
  );
}

function StatusBadge({ status }) {
  const map = {
    matched:    { label: 'Matched',    bg: '#d1fae5', color: '#065f46', icon: 'bi-check-circle-fill' },
    mismatched: { label: 'Mismatched', bg: '#fef3c7', color: '#92400e', icon: 'bi-flag-fill' },
    pending:    { label: 'Pending',    bg: '#f3f4f6', color: '#6b7280', icon: 'bi-hourglass' },
  };
  const s = map[status] || map.pending;
  return (
    <span style={{ background: s.bg, color: s.color, fontSize: '0.72rem', fontWeight: 700,
      padding: '2px 9px', borderRadius: 20, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
      <i className={`bi ${s.icon}`} /> {s.label}
    </span>
  );
}
