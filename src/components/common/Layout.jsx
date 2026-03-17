import { Outlet, useLocation, useNavigate, Navigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import Toast from "./Toast";

const NAV_ITEMS = [
  { icon: "bi-building", label: "MSP & Clients", path: "/admin" },
  { icon: "bi-arrow-left-right", label: "Validator", path: "/validator" },
  { icon: "bi-clock-history", label: "History", path: "/history" },
];

const HEADER_PATHS = ["/admin", "/validator", "/history", "/profile"];

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, token, logout, loading } = useAuth();

  if (loading) return null;
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  const showHeader = HEADER_PATHS.some(
    (p) => location.pathname === p || location.pathname.startsWith(p + "/")
  );

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="app-layout">
      <div className="app-main">
        {showHeader && (
          <header className="app-topbar">

            {/* Logo */}
            <div style={{
              fontWeight: 700,
              fontSize: "1.25rem",
              letterSpacing: "0.02em",
              color: "#4f46e5",
              marginRight: "2rem",
              whiteSpace: "nowrap",
              userSelect: "none",
            }}>
              TSInvoices
            </div>

            {/* Navigation links */}
            <nav className="d-flex align-items-center gap-1">
              {NAV_ITEMS.map((item) => {
                const active =
                  location.pathname === item.path ||
                  location.pathname.startsWith(item.path + "/");

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`sidebar-nav-item ${active ? "active" : ""}`}
                    style={{ whiteSpace: "nowrap" }}
                  >
                    <i className={`bi ${item.icon} nav-icon`} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* User area */}
            <div className="ms-auto d-flex align-items-center gap-3">
              <span style={{ fontSize: "1rem" }}>
                <i
                  className="bi bi-circle-fill me-1"
                  style={{ fontSize: "0.8rem", color: "#10b981" }}
                />
                {user?.name || user?.email || "User"}
              </span>

              <div className="dropdown">
                <div
                  data-bs-toggle="dropdown"
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: "50%",
                    background: "#eef2ff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                  }}
                >
                  <i className="bi bi-person" />
                </div>

                <ul className="dropdown-menu dropdown-menu-end">
                  <li>
                    <a className="dropdown-item" href="/profile">
                      <i className="bi bi-person me-2" />
                      Profile
                    </a>
                  </li>
                  <li>
                    <a className="dropdown-item" onClick={handleLogout} style={{ cursor: "pointer" }}>
                      <i className="bi bi-box-arrow-right me-2" />
                      Logout
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </header>
        )}

        <div className="page-content">
          <Outlet />
        </div>
      </div>

      <Toast />
    </div>
  );
}