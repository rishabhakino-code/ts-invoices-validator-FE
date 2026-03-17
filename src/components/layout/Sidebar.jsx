import { useLocation, Link } from "react-router-dom";
import { useApp } from "../../context/AppContext.jsx";

const NAV_ITEMS = [
  { icon: "bi-grid-fill",              label: "Dashboard",  path: "/" },
  { icon: "bi-arrow-left-right",       label: "Validator",  path: "/validator" },
  { icon: "bi-building",               label: "MSP & Clients", path: "/admin" },
  { icon: "bi-file-earmark-bar-graph", label: "Reports",    path: "/reports" },
  { icon: "bi-clock-history",          label: "History",    path: "/history" },
  { icon: "bi-gear-fill",              label: "Settings",   path: "/settings" },
];

const WORKFLOW_STEPS = [
  { label: "Organisation Selected",   stageKey: "orgDone"   },
  { label: "Excel Uploaded & Stored", stageKey: "excelDone" },
  { label: "PDF Extracted",           stageKey: "pdfDone"   },
  { label: "Validation Complete",     stageKey: "validated" },
  { label: "Report Exported",         stageKey: "exported"  },
];

function isDone(stageKey, state) {
  const s = state.stage;
  switch (stageKey) {
    case "orgDone":   return !!(state.mspId && state.clientId);
    case "excelDone": return ["excel_done","pdf_uploading","pdf_done","validating","validated","exported"].includes(s);
    case "pdfDone":   return ["pdf_done","validating","validated","exported"].includes(s);
    case "validated": return ["validated","exported"].includes(s);
    case "exported":  return s === "exported";
    default: return false;
  }
}

export function Sidebar() {
  const { state }   = useApp();
  const location    = useLocation();
  const isValidator = location.pathname === "/validator";

  return (
    <aside className="app-sidebar">
      <div>
        <div className="sidebar-logo">
          <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
            <rect width="12" height="12" rx="2.5" fill="#6366f1"/>
            <rect x="14" width="12" height="12" rx="2.5" fill="#818cf8" opacity=".6"/>
            <rect y="14" width="12" height="12" rx="2.5" fill="#818cf8" opacity=".6"/>
            <rect x="14" y="14" width="12" height="12" rx="2.5" fill="#6366f1" opacity=".35"/>
          </svg>
          <span className="sidebar-logo-text">TSInvoices</span>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(item => {
            const active = location.pathname === item.path ||
              (item.path === "/validator" && location.pathname.startsWith("/validator"));
            return (
              <Link
                key={item.label}
                to={item.path}
                className={`sidebar-nav-item ${active ? "active" : ""}`}
              >
                <i className={`bi ${item.icon} nav-icon`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-bottom">
        {isValidator && (
          <div className="sidebar-info-card">
            <p className="card-title">Workflow Progress</p>
            {WORKFLOW_STEPS.map(step => {
              const done = isDone(step.stageKey, state);
              return (
                <div key={step.label} className="sidebar-status-row">
                  <div className={`status-dot ${done ? "done" : ""}`} />
                  <span className={`status-dot-label ${done ? "done" : ""}`}>{step.label}</span>
                </div>
              );
            })}
          </div>
        )}

        {isValidator && (state.mspName || state.clientName) && (
          <div className="sidebar-info-card">
            <p className="card-title">Active Session</p>
            {state.mspName    && <div className="sidebar-meta-row"><span className="sidebar-meta-label">MSP</span><span className="sidebar-meta-value">{state.mspName}</span></div>}
            {state.clientName && <div className="sidebar-meta-row"><span className="sidebar-meta-label">Client</span><span className="sidebar-meta-value">{state.clientName}</span></div>}
            {state.excelFile  && <div className="sidebar-meta-row"><span className="sidebar-meta-label">Excel</span><span className="sidebar-meta-value" style={{ fontSize: 11 }}>{state.excelFile.name}</span></div>}
            {state.pdfFile    && <div className="sidebar-meta-row"><span className="sidebar-meta-label">PDF</span><span className="sidebar-meta-value" style={{ fontSize: 11 }}>{state.pdfFile.name}</span></div>}
            {state.sessionId  && <div className="sidebar-meta-row"><span className="sidebar-meta-label">Session</span><span className="sidebar-meta-value mono" style={{ fontSize: 10 }}>{state.sessionId}</span></div>}
          </div>
        )}
      </div>
    </aside>
  );
}
