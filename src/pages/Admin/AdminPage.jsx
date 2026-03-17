  import { useState, useEffect, useCallback } from "react";
  import { adminMspApi, adminClientApi } from "../../services/api.js";
  import { useToast } from "../../hooks/useToast.js";
  import ToastContainer from "../../components/common/Toast.jsx";
  import MspTab from "./MspTab.jsx";
  import ClientTab from "./ClientTab.jsx";

  /* ═══════════════════════════════════════════════════════════
     STAT CARD
  ═══════════════════════════════════════════════════════════ */
  export function StatCard({ icon, label, value, color, sub }) {
    return (
      <div className="stat-card" style={{ borderTop: `3px solid ${color}` }}>
        <div className="stat-icon" style={{ background: color + "18" }}>
          <i className={`bi ${icon}`} style={{ color }} />
        </div>
        <div>
          <div className="stat-value" style={{ color: "var(--text-primary)" }}>{value}</div>
          <div className="stat-label">{label}</div>
          {sub && (
            <div style={{ fontSize: "0.7rem", color: "var(--text-faint)", marginTop: 2 }}>{sub}</div>
          )}
        </div>
      </div>
    );
  }

  /* ═══════════════════════════════════════════════════════════
     MODAL OVERLAY
  ═══════════════════════════════════════════════════════════ */
  export function Modal({ title, subtitle, onClose, children, size = "md" }) {
    const widths = { sm: 440, md: 560, lg: 680 };
    return (
      <div
        style={{
          position: "fixed", inset: 0, background: "rgba(12,11,20,0.55)",
          zIndex: 1050, display: "flex", alignItems: "center", justifyContent: "center",
          padding: "16px",
        }}
      >
        <div style={{
          background: "var(--surface)", borderRadius: "var(--radius)",
          width: "100%", maxWidth: widths[size],
          boxShadow: "0 12px 48px rgba(0,0,0,0.22)",
          maxHeight: "92vh", overflowY: "auto",
          border: "1px solid var(--border)",
        }}>
          <div style={{
            display: "flex", alignItems: "flex-start", justifyContent: "space-between",
            padding: "20px 24px 16px", borderBottom: "1px solid var(--border-light)",
          }}>
            <div>
              <h4 style={{ fontSize: "0.975rem", fontWeight: 700, margin: 0, color: "var(--text-primary)" }}>
                {title}
              </h4>
              {subtitle && (
                <p style={{ fontSize: "0.775rem", color: "var(--text-muted)", margin: "3px 0 0" }}>
                  {subtitle}
                </p>
              )}
            </div>
            <button
              onClick={onClose}
              style={{
                background: "var(--surface-2)", border: "1px solid var(--border)",
                borderRadius: "var(--radius-sm)", width: 30, height: 30,
                cursor: "pointer", display: "flex", alignItems: "center",
                justifyContent: "center", color: "var(--text-muted)", flexShrink: 0,
                marginLeft: 12,
              }}
            >
              <i className="bi bi-x-lg" style={{ fontSize: 11 }} />
            </button>
          </div>
          <div style={{ padding: "20px 24px 24px" }}>{children}</div>
        </div>
      </div>
    );
  }

  /* ═══════════════════════════════════════════════════════════
     FORM HELPERS
  ═══════════════════════════════════════════════════════════ */
  export function FormGroup({ label, required, hint, children }) {
    return (
      <div className="mb-3">
        <label className="db-label">
          {label} {required && <span style={{ color: "var(--danger)" }}>*</span>}
        </label>
        {children}
        {hint && (
          <p style={{ fontSize: "0.7rem", color: "var(--text-faint)", margin: "4px 0 0" }}>{hint}</p>
        )}
      </div>
    );
  }

  export function TextInput({ name, value, onChange, placeholder, error, type = "text" }) {
    return (
      <div>
        <input
          type={type} name={name} value={value}
          onChange={(e) => onChange(e)} placeholder={placeholder}
          className="form-control"
          style={{
            border: error ? "1.5px solid var(--danger)" : "1.5px solid var(--border)",
            borderRadius: "var(--radius-sm)", fontSize: "0.855rem",
            color: "var(--text-primary)", padding: "9px 12px",
          }}
        />
        {error && (
          <div style={{ color: "var(--danger)", fontSize: "0.75rem", marginTop: 4 }}>{error}</div>
        )}
      </div>
    );
  }

  export function TextArea({ name, value, onChange, placeholder, rows = 3 }) {
    return (
      <textarea
        name={name} value={value} onChange={onChange}
        placeholder={placeholder} rows={rows}
        className="form-control"
        style={{
          border: "1.5px solid var(--border)", borderRadius: "var(--radius-sm)",
          fontSize: "0.855rem", color: "var(--text-primary)",
          padding: "9px 12px", resize: "vertical",
        }}
      />
    );
  }

  export function SelectInput({ name, value, onChange, options, placeholder, error }) {
    return (
      <div>
        <select
          name={name} value={String(value || "")}
          onChange={(e) => onChange(e)}
          className="db-select form-select"
          style={{
            paddingRight: 36,
            border: error ? "1.5px solid var(--danger)" : "1.5px solid var(--border)",
          }}
        >
          <option value="">{placeholder || "— Select —"}</option>
          {options.map(o => {
            const optionValue = String(o._id || o.value || "");
            return (
              <option key={optionValue} value={optionValue}>
                {o.name} {o.code ? `(${o.code})` : ""}
              </option>
            );
          })}
        </select>
        {error && (
          <div style={{ color: "var(--danger)", fontSize: "0.75rem", marginTop: 4 }}>{error}</div>
        )}
      </div>
    );
  }

  /* ═══════════════════════════════════════════════════════════
     CONFIRM MODAL
  ═══════════════════════════════════════════════════════════ */
  export function ConfirmModal({ title, message, onConfirm, onClose }) {
    return (
      <Modal title={title} onClose={onClose} size="sm">
        <div className="db-banner warning mb-4">
          <i className="bi bi-exclamation-triangle-fill flex-shrink-0" />
          <span>{message}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <button className="btn btn-outline-secondary btn-sm"
            style={{ borderRadius: "var(--radius-sm)", fontSize: "0.835rem" }}
            onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn btn-sm" onClick={onConfirm}
            style={{
              background: "var(--danger)", color: "#fff", borderRadius: "var(--radius-sm)",
              fontSize: "0.835rem", fontWeight: 600, border: "none",
              padding: "7px 16px", display: "inline-flex", alignItems: "center", gap: 6,
            }}
          >
            <i className="bi bi-trash" /> Deactivate
          </button>
        </div>
      </Modal>
    );
  }

  /* ═══════════════════════════════════════════════════════════
     SHARED MICRO-COMPONENTS
  ═══════════════════════════════════════════════════════════ */
  export function IconBtn({ icon, color, onClick, title }) {
    return (
      <button
        title={title} onClick={onClick}
        style={{
          width: 28, height: 28, border: "none", borderRadius: 7,
          background: color + "14", color, cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
          transition: "background 0.15s",
        }}
      >
        <i className={`bi ${icon}`} style={{ fontSize: 11 }} />
      </button>
    );
  }

  export function SearchBar({ value, onChange, placeholder }) {
    return (
      <div style={{ position: "relative", width: 230 }}>
        <i className="bi bi-search" style={{
          position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)",
          color: "var(--text-faint)", fontSize: 12, pointerEvents: "none",
        }} />
        <input
          value={value} onChange={e => onChange(e.target.value)}
          placeholder={placeholder} className="form-control"
          style={{
            paddingLeft: 32, fontSize: "0.835rem", height: 36,
            border: "1.5px solid var(--border)", borderRadius: "var(--radius-sm)",
            color: "var(--text-primary)",
          }}
        />
      </div>
    );
  }

  export function SkeletonRows({ count, cols }) {
    return (
      <div style={{ padding: "16px 0" }}>
        {Array(count).fill(0).map((_, i) => (
          <div key={i} style={{ display: "flex", gap: 14, marginBottom: 14 }}>
            {Array(cols).fill(0).map((__, j) => (
              <div key={j} style={{
                height: 13, flex: j === 0 ? 2 : 1,
                background: "linear-gradient(90deg, #f0f1f8 25%, #e8eaf4 50%, #f0f1f8 75%)",
                backgroundSize: "200% 100%", borderRadius: 6,
                animation: "shimmer 1.4s infinite",
              }} />
            ))}
          </div>
        ))}
        <style>{`@keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }`}</style>
      </div>
    );
  }

  export function EmptyState({ icon, text }) {
    return (
      <div style={{ textAlign: "center", padding: "44px 20px", color: "var(--text-faint)" }}>
        <i className={`bi ${icon}`} style={{ fontSize: 38, display: "block", marginBottom: 14, opacity: .5 }} />
        <p style={{ fontSize: "0.835rem", maxWidth: 300, margin: "0 auto" }}>{text}</p>
      </div>
    );
  }

  /* ═══════════════════════════════════════════════════════════
     BADGE STYLES
  ═══════════════════════════════════════════════════════════ */
  export const badge = {
    code: {
      fontFamily: "var(--font-mono)", fontSize: "0.7rem", fontWeight: 700,
      background: "rgba(99,102,241,0.1)", color: "var(--primary)",
      padding: "2px 7px", borderRadius: 6, display: "inline-block",
    },
    active: {
      fontSize: "0.69rem", fontWeight: 700, padding: "2px 9px", borderRadius: 20,
      background: "#d1fae5", color: "#065f46", display: "inline-block",
    },
    inactive: {
      fontSize: "0.69rem", fontWeight: 700, padding: "2px 9px", borderRadius: 20,
      background: "#f3f4f6", color: "var(--text-faint)", display: "inline-block",
    },
    industry: {
      fontSize: "0.69rem", fontWeight: 600, padding: "2px 8px", borderRadius: 20,
      background: "rgba(59,130,246,0.1)", color: "#1d4ed8", display: "inline-block",
    },
  };

  /* ═══════════════════════════════════════════════════════════
     PAGINATION
  ═══════════════════════════════════════════════════════════ */
  export function Pagination({ page, totalPages, onChange }) {
    if (totalPages <= 1) return null;

    const maxVisible = 3;
    const pages = [];
    let start = Math.max(1, page - 1);
    let end = Math.min(totalPages, start + maxVisible - 1);
    if (end - start < maxVisible - 1) start = Math.max(1, end - maxVisible + 1);
    for (let i = start; i <= end; i++) pages.push(i);

    return (
      <nav aria-label="Page navigation" className="mt-3 d-flex justify-content-end">
        <ul className="pagination pagination-sm smart-pagination mb-0">
          <li className={`page-item ${page === 1 ? "disabled" : ""}`}>
            <button className="page-link" onClick={() => onChange(1)} disabled={page === 1}>«</button>
          </li>
          <li className={`page-item ${page === 1 ? "disabled" : ""}`}>
            <button className="page-link" onClick={() => onChange(page - 1)} disabled={page === 1}>‹</button>
          </li>
          {start > 1 && <li className="page-item disabled"><span className="page-link">...</span></li>}
          {pages.map(p => (
            <li key={p} className={`page-item ${p === page ? "active" : ""}`}>
              {p === page
                ? <span className="page-link">{p}</span>
                : <button className="page-link" onClick={() => onChange(p)}>{p}</button>}
            </li>
          ))}
          {end < totalPages && <li className="page-item disabled"><span className="page-link">...</span></li>}
          <li className={`page-item ${page === totalPages ? "disabled" : ""}`}>
            <button className="page-link" onClick={() => onChange(page + 1)} disabled={page === totalPages}>›</button>
          </li>
          <li className={`page-item ${page === totalPages ? "disabled" : ""}`}>
            <button className="page-link" onClick={() => onChange(totalPages)} disabled={page === totalPages}>»</button>
          </li>
        </ul>
      </nav>
    );
  }

  /* ═══════════════════════════════════════════════════════════
     MAIN PAGE
  ═══════════════════════════════════════════════════════════ */
  const PAGE_SIZE = 5;

  export default function AdminPage() {
    const { toasts, toast } = useToast();

    const [msps,    setMsps]    = useState([]);
    const [clients, setClients] = useState([]);
    const [stats,   setStats]   = useState(null);

    const [tab,          setTab]          = useState("msps");
    const [loading,      setLoading]      = useState(true);
    const [mspSearch,    setMspSearch]    = useState("");
    const [clientSearch, setClientSearch] = useState("");
    const [filterMsp,    setFilterMsp]    = useState("");

    const [mspPage,    setMspPage]    = useState(1);
    const [clientPage, setClientPage] = useState(1);

    /* ── Loaders ── */
    const loadAllClients = useCallback(async (mspList) => {
      if (!mspList?.length) return;
      setLoading(true);
      try {
        const all = await Promise.all(
          mspList.map(m =>
            adminClientApi.getByMsp(m._id).then(r =>
              (r.data || []).map(c => ({ ...c, msp: m._id }))
            )
          )
        );
        setClients(all.flat());
      } catch {
        toast.error("Failed to load clients");
      } finally {
        setLoading(false);
      }
    }, [toast]);

    const loadMsps = useCallback(async () => {
      setLoading(true);
      try {
        const res = await adminMspApi.getAll();
        const mspList = res.data;
        setMsps(mspList);
        if (mspList?.length) await loadAllClients(mspList);
      } catch {
        toast.error("Failed to load MSPs");
      } finally {
        setLoading(false);
      }
    }, [loadAllClients, toast]);

    const loadStats = useCallback(async () => {
      try {
        const res = await adminMspApi.getStats();
        setStats(res.data);
      } catch {}
    }, []);

    useEffect(() => { loadMsps().then(loadStats); }, []);
    useEffect(() => { if (tab === "clients" && msps.length) loadAllClients(msps); }, [tab, msps]);

    // Reset to page 1 whenever search/filter values change
    useEffect(() => { setMspPage(1); }, [mspSearch]);
    useEffect(() => { setClientPage(1); }, [clientSearch, filterMsp]);

    /* ── MSP handlers ── */
    const handleSaveMsp = async (form, editMsp) => {
      try {
        if (editMsp) {
          await adminMspApi.update(editMsp._id, form);
          toast.success("MSP updated successfully");
        } else {
          await adminMspApi.create(form);
          toast.success(`MSP "${form.name}" created`);
        }
        await loadMsps(); loadStats();
      } catch (e) { toast.error(e.message); }
    };

    const handleDeleteMsp = async (delMsp) => {
      try {
        const res = await adminMspApi.remove(delMsp._id);
        toast.warning(res.message);
        await loadMsps(); loadStats();
      } catch (e) { toast.error(e.message); }
    };

    /* ── Client handlers ── */
    const handleSaveClient = async (form, editClient) => {
      try {
        if (editClient) {
          await adminClientApi.update(editClient._id, form);
          toast.success("Client updated successfully");
        } else {
          await adminClientApi.create(form);
          toast.success(`Client "${form.name}" created`);
        }
        await loadAllClients(msps); loadStats();
      } catch (e) { toast.error(e.message); }
    };

    const handleDeleteClient = async (delClient) => {
      try {
        await adminClientApi.remove(delClient._id);
        toast.warning("Client deactivated");
        loadAllClients(msps); loadStats();
      } catch (e) { toast.error(e.message); }
    };

    /* ── Filtered / paginated data ── */
    const filteredMsps = msps.filter(m => {
      if (!mspSearch) return true;
      const q = mspSearch.toLowerCase();
      return m.name.toLowerCase().includes(q) || m.code.toLowerCase().includes(q);
    });

    const filteredClients = clients.filter(c => {
      const matchSearch = !clientSearch || c.name.toLowerCase().includes(clientSearch.toLowerCase());
      const matchMsp    = !filterMsp    || (c.msp?._id || c.msp) === filterMsp;
      return matchSearch && matchMsp;
    });

    const totalMspPages    = Math.ceil(filteredMsps.length    / PAGE_SIZE);
    const totalClientPages = Math.ceil(filteredClients.length / PAGE_SIZE);
    const paginatedMsps    = filteredMsps.slice((mspPage - 1)    * PAGE_SIZE, mspPage    * PAGE_SIZE);
    const paginatedClients = filteredClients.slice((clientPage - 1) * PAGE_SIZE, clientPage * PAGE_SIZE);

    const clientCountMap = clients.reduce((acc, c) => {
      const mspId = c.msp?._id || c.msp;
      if (!mspId) return acc;
      acc[mspId] = (acc[mspId] || 0) + 1;
      return acc;
    }, {});

    /* ── Render ── */
    return (
      <>
        <ToastContainer toasts={toasts} />

        <div className="page-header">
          <div>
            <h1 className="page-title">MSP &amp; Client Management</h1>
            <p className="page-subtitle">Manage Managed Service Providers and their associated clients</p>
          </div>
        </div>

        {stats && (
          <div className="row g-3 mb-4">
            <div className="col-6 col-md-3">
              <StatCard icon="bi-building-fill" label="Active MSPs"
                value={stats.msps.active} color="var(--primary)" sub={`${stats.msps.inactive} inactive`} />
            </div>
            <div className="col-6 col-md-3">
              <StatCard icon="bi-people-fill" label="Active Clients"
                value={stats.clients.active} color="var(--success)" sub={`${stats.clients.inactive} inactive`} />
            </div>
            <div className="col-6 col-md-3">
              <StatCard icon="bi-diagram-3-fill" label="Avg Clients / MSP"
                value={stats.msps.active ? (stats.clients.active / stats.msps.active).toFixed(1) : "0"}
                color="var(--warning)" sub="per active MSP" />
            </div>
            <div className="col-6 col-md-3">
              <StatCard icon="bi-graph-up-arrow" label="Total Entities"
                value={(stats.msps.active || 0) + (stats.clients.active || 0)}
                color="#3b82f6" sub="MSPs + Clients" />
            </div>
          </div>
        )}

        <div className="db-card" style={{ padding: 0, overflow: "hidden" }}>
          {/* Tab bar */}
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "14px 24px", borderBottom: "1.5px solid var(--border-light)",
            gap: 14, flexWrap: "wrap",
          }}>
            <div style={{ display: "flex", gap: 4 }}>
              {[
                { key: "msps",    icon: "bi-building", label: "MSPs",    count: msps.length    },
                { key: "clients", icon: "bi-people",   label: "Clients", count: clients.length },
              ].map(t => (
                <button key={t.key} onClick={() => setTab(t.key)}
                  style={{
                    padding: "8px 16px", border: "none", borderRadius: "var(--radius-sm)",
                    fontSize: "0.855rem", fontWeight: 600, cursor: "pointer",
                    display: "flex", alignItems: "center", gap: 7,
                    background: tab === t.key ? "rgba(99,102,241,0.1)" : "none",
                    color: tab === t.key ? "var(--primary)" : "var(--text-faint)",
                    transition: "all 0.18s",
                  }}>
                  <i className={`bi ${t.icon}`} />
                  {t.label}
                  <span style={{
                    background: tab === t.key ? "var(--primary)" : "#e5e7eb",
                    color: tab === t.key ? "#fff" : "var(--text-muted)",
                    borderRadius: 20, padding: "1px 7px", fontSize: "0.7rem", fontWeight: 700,
                  }}>
                    {t.count}
                  </span>
                </button>
              ))}
            </div>

            {/* Tab-specific toolbar — rendered by each tab */}
            <div id="tab-toolbar" style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }} />
          </div>

          <div style={{ padding: "20px 24px 24px" }}>
            {tab === "msps" ? (
              <MspTab
                msps={paginatedMsps} allMsps={msps}
                clientCountMap={clientCountMap}
                loading={loading}
                mspSearch={mspSearch} onMspSearchChange={setMspSearch}
                page={mspPage} totalPages={totalMspPages} onPageChange={setMspPage}
                onSave={handleSaveMsp} onDelete={handleDeleteMsp}
                toast={toast}
              />
            ) : (
              <ClientTab
                clients={paginatedClients} msps={msps}
                loading={loading}
                clientSearch={clientSearch} onClientSearchChange={setClientSearch}
                filterMsp={filterMsp} onFilterMspChange={setFilterMsp}
                page={clientPage} totalPages={totalClientPages} onPageChange={setClientPage}
                onSave={handleSaveClient} onDelete={handleDeleteClient}
              />
            )}
          </div>
        </div>
      </>
    );
  }