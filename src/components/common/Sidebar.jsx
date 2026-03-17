import { useLocation, Link, useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

/* Navigation */
const NAV_ITEMS = [
  { icon: "bi-building", label: "MSP & Clients", path: "/admin" },
  { icon: "bi-arrow-left-right", label: "Validator", path: "/validator" },
  { icon: "bi-clock-history", label: "History", path: "/history" },
  // { icon: "bi-gear-fill", label: "Settings", path: "/settings" },
  // { icon: "bi-file-earmark-bar-graph", label: "Reports", path: "/reports" },
];

/* Workflow steps */
const WORKFLOW_STEPS = [
  { label: "Organisation Selected", stageKey: "orgDone" },
  { label: "Excel Uploaded", stageKey: "excelDone" },
  { label: "PDF Extracted", stageKey: "pdfDone" },
  { label: "Validation Complete", stageKey: "validated" },
  { label: "Report Exported", stageKey: "exported" },
];

/* Step status helper */
function isDone(stageKey, state) {
  const s = state?.stage;

  switch (stageKey) {
    case "orgDone":
      return !!(state?.mspId && state?.clientId);
    case "excelDone":
      return ["excel_done", "pdf_done", "validated", "exported"].includes(s);
    case "pdfDone":
      return ["pdf_done", "validated", "exported"].includes(s);
    case "validated":
      return ["validated", "exported"].includes(s);
    case "exported":
      return s === "exported";
    default:
      return false;
  }
}

/* Avatar */
function MiniAvatar({ name }) {
  const initials = (name || "U")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div
      style={{
        width: 30,
        height: 30,
        borderRadius: "50%",
        background: "linear-gradient(135deg,#6366f1,#4f46e5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "0.65rem",
        fontWeight: 700,
        color: "#fff",
      }}
    >
      {initials}
    </div>
  );
}

export default function Sidebar() {
  const { state } = useApp();
  const { user, logout } = useAuth();

  const location = useLocation();
  const navigate = useNavigate();

  const isValidator = location.pathname === "/validator";

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <aside className="app-sidebar">
      <div style={{ flex: 1, overflowY: "auto" }}>
        {/* Logo */}
        <div className="sidebar-logo">
          <span className="sidebar-logo-text">TSInvoices</span>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const active =
              location.pathname === item.path ||
              location.pathname.startsWith(item.path + "/");

            return (
              <Link
                key={item.path}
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

      {/* User Panel */}
      {/*<div
        style={{
          padding: "12px",
          borderTop: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <Link
          to="/profile"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            textDecoration: "none",
            marginBottom: 8,
          }}
        >
          <MiniAvatar name={user?.name} />

          <div>
            <div style={{ fontSize: 12, fontWeight: 600 }}>
              {user?.name || "User"}
            </div>
            <div style={{ fontSize: 11, opacity: 0.6 }}>
              {user?.email}
            </div>
          </div>
        </Link>

        <button
          onClick={handleLogout}
          style={{
            width: "100%",
            border: "none",
            background: "transparent",
            cursor: "pointer",
            textAlign: "left",
            color: "var(--bs-link-color)"
          }}
        >
          <i className="bi bi-box-arrow-right me-2" />
          Sign out
        </button>
      </div>*/}
    </aside>
  );
}