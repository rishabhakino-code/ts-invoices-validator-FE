import { useState, useEffect, useRef } from 'react';
import { fetchMSPs, fetchClients } from '../../services/api';

export default function OrgSelector({ mspId, clientIds = [], onMspChange, onClientChange, locked, onReset }) {
  const [msps,     setMsps]     = useState([]);
  const [clients,  setClients]  = useState([]);
  const [loading,  setLoading]  = useState({ msps: true, clients: false });
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef(null);

  /* ── fetch MSPs on mount ── */
  useEffect(() => {
    fetchMSPs()
      .then(res => setMsps(res.data || []))
      .catch(() => setMsps([]))
      .finally(() => setLoading(l => ({ ...l, msps: false })));
  }, []);

  /* ── fetch clients whenever MSP changes ── */
  useEffect(() => {
    if (!mspId) { setClients([]); return; }
    setLoading(l => ({ ...l, clients: true }));
    fetchClients(mspId)
      .then(res => setClients(res.data || []))
      .catch(() => setClients([]))
      .finally(() => setLoading(l => ({ ...l, clients: false })));
  }, [mspId]);

  /* ── close dropdown on outside click ── */
  useEffect(() => {
    const handler = e => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  /* ── helpers ── */
  const allSelected  = clients.length > 0 && clientIds.length === clients.length;
  const someSelected = clientIds.length > 0 && !allSelected;

  const toggleAll = () => {
    onClientChange(allSelected ? [] : clients.map(c => c._id));
  };

  const toggleOne = (id) => {
    onClientChange(
      clientIds.includes(id)
        ? clientIds.filter(x => x !== id)
        : [...clientIds, id]
    );
  };

  /* ── trigger label ── */
  const triggerLabel = () => {
    if (loading.clients)      return 'Loading clients…';
    if (!mspId)               return 'Select an MSP first';
    if (clients.length === 0) return '— No clients found —';
    if (clientIds.length === 0) return '— Select clients —';
    if (allSelected)          return `All clients (${clients.length})`;
    if (clientIds.length === 1) {
      const c = clients.find(c => c._id === clientIds[0]);
      return c ? c.name : '1 client selected';
    }
    return `${clientIds.length} clients selected`;
  };

  const disabled = locked || !mspId || loading.clients;

  return (
    <div className="db-card">
      <div className="db-card-header">
        <div className="db-card-icon"><i className="bi bi-building" /></div>
        <h2 className="db-card-title">Step 1 — Organisation Selection</h2>
        {locked && <span className="locked-chip"><i className="bi bi-lock-fill" /> Locked</span>}
      </div>

      {locked && (
        <div className="db-banner locked mb-3">
          <i className="bi bi-lock me-2" />
          Organisation is locked while workflow is active.
          <button className="btn-reset ms-auto" onClick={onReset}>Reset Workflow</button>
        </div>
      )}

      <div className="row g-3">
        {/* ── MSP dropdown ── */}
        <div className="col-md-6">
          <label className="db-label">Managed Service Provider (MSP)</label>
          <select
            className="form-select db-select"
            value={mspId}
            onChange={e => onMspChange(e.target.value)}
            disabled={locked || loading.msps}
          >
            <option value="">{loading.msps ? 'Loading MSPs…' : '— Select an MSP —'}</option>
            {msps.map(m => <option key={m._id} value={m._id}>{m.name}</option>)}
          </select>
        </div>

        {/* ── Client multi-select ── */}
        <div className="col-md-6" ref={dropRef} style={{ position: 'relative' }}>  {/* ← fixes dropdown alignment */}
          <label className="db-label">Client</label>

          {/* Trigger button */}
          <button
            type="button"
            className="form-select db-select text-start d-flex align-items-center justify-content-between"
            style={{ cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.65 : 1 }}
            onClick={() => !disabled && setDropOpen(o => !o)}
            disabled={disabled}
          >
            <span
              style={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                color: clientIds.length === 0 ? 'var(--text-muted, #6c757d)' : 'inherit',
              }}
            >
              {triggerLabel()}
            </span>
          </button>

          {/* Dropdown panel */}
          {dropOpen && !disabled && (
            <div
              style={{
                position: 'absolute',
                zIndex: 1050,
                background: 'var(--bs-body-bg, #fff)',
                border: '1px solid var(--bs-border-color, #dee2e6)',
                borderRadius: '0.375rem',
                boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
                width: '100%',
                maxHeight: '240px',
                overflowY: 'auto',
                marginTop: '2px',
              }}
            >
              {/* Select All row */}
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.5rem 0.75rem',
                  cursor: 'pointer',
                  borderBottom: '1px solid var(--bs-border-color, #dee2e6)',
                  fontWeight: 600,
                  userSelect: 'none',
                }}
              >
                <input
                  type="checkbox"
                  checked={allSelected}
                  ref={el => { if (el) el.indeterminate = someSelected; }}
                  onChange={toggleAll}
                  style={{ cursor: 'pointer' }}
                />
                All clients
              </label>

              {/* Individual client rows */}
              {clients.map(c => (
                <label
                  key={c._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.45rem 0.75rem',
                    cursor: 'pointer',
                    userSelect: 'none',
                    background: clientIds.includes(c._id) ? 'var(--bs-primary-bg-subtle, #cfe2ff)' : 'transparent',
                  }}
                  onMouseEnter={e => { if (!clientIds.includes(c._id)) e.currentTarget.style.background = 'var(--bs-light, #f8f9fa)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = clientIds.includes(c._id) ? 'var(--bs-primary-bg-subtle, #cfe2ff)' : 'transparent'; }}
                >
                  <input
                    type="checkbox"
                    checked={clientIds.includes(c._id)}
                    onChange={() => toggleOne(c._id)}
                    style={{ cursor: 'pointer' }}
                  />
                  {c.name}
                </label>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}