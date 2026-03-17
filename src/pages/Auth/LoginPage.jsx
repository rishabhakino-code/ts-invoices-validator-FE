import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";

export default function LoginPage() {
  const { login }   = useAuth();
  const navigate    = useNavigate();

  const [form,    setForm]    = useState({ email: "", password: "" });
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);

  const onChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(form.email.trim(), form.password);
      navigate("/validator", { replace: true });
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      <div style={s.card}>
        {/* Logo */}
        <div style={s.logoRow}>
          <svg width="32" height="32" viewBox="0 0 26 26" fill="none">
            <rect width="12" height="12" rx="2.5" fill="#6366f1"/>
            <rect x="14" width="12" height="12" rx="2.5" fill="#818cf8" opacity=".6"/>
            <rect y="14" width="12" height="12" rx="2.5" fill="#818cf8" opacity=".6"/>
            <rect x="14" y="14" width="12" height="12" rx="2.5" fill="#6366f1" opacity=".35"/>
          </svg>
          <span style={s.logoText}>DataBridge</span>
        </div>

        <h1 style={s.title}>Welcome back</h1>
        <p style={s.subtitle}>Sign in to your account to continue</p>

        {/* Error banner */}
        {error && (
          <div className="db-banner" style={{
            background: "var(--danger-bg)", borderColor: "#fca5a5",
            color: "#991b1b", marginBottom: 20, borderRadius: "var(--radius-sm)",
            padding: "10px 14px", display: "flex", gap: 8, fontSize: "0.835rem",
            border: "1.5px solid",
          }}>
            <i className="bi bi-exclamation-circle-fill flex-shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Email */}
          <div style={s.field}>
            <label style={s.label}>Email address</label>
            <div style={s.inputWrap}>
              <i className="bi bi-envelope" style={s.inputIcon} />
              <input
                name="email" type="email" value={form.email} onChange={onChange}
                placeholder="you@company.com" required autoFocus
                style={s.input}
              />
            </div>
          </div>

          {/* Password */}
          <div style={s.field}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
              <label style={s.label}>Password</label>
              <Link to="/forgot-password" style={s.link}>Forgot password?</Link>
            </div>
            <div style={s.inputWrap}>
              <i className="bi bi-lock" style={s.inputIcon} />
              <input
                name="password" type={showPwd ? "text" : "password"}
                value={form.password} onChange={onChange}
                placeholder="Enter your password" required
                style={{ ...s.input, paddingRight: 44 }}
              />
              <button
                type="button" tabIndex={-1}
                onClick={() => setShowPwd(v => !v)}
                style={s.eyeBtn}
              >
                <i className={`bi ${showPwd ? "bi-eye-slash" : "bi-eye"}`} style={{ fontSize: 14 }} />
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary-brand w-100"
            style={{ marginTop: 8, height: 44, fontSize: "0.915rem", justifyContent: "center" }}
          >
            {loading
              ? <><i className="bi bi-hourglass-split me-2" />Signing in…</>
              : <><i className="bi bi-box-arrow-in-right me-2" />Sign in</>
            }
          </button>
        </form>
        {/* Sign-up link */}
        <p style={{ textAlign: "center", fontSize: "0.835rem", color: "var(--text-muted)", marginTop: 24, marginBottom: 0 }}>
          Don't have an account?{" "}
          <Link to="/signup" style={{ color: "var(--primary)", textDecoration: "none", fontWeight: 600 }}>
            Create one
          </Link>
        </p>
      </div>

      {/* Footer */}
      <p style={{ color: "var(--text-faint)", fontSize: "0.75rem", marginTop: 28 }}>
        DataBridge © {new Date().getFullYear()} · Excel/PDF Validation Platform
      </p>
    </div>
  );
}

/* ── Styles ── */
const s = {
  page: {
    minHeight: "100vh", background: "var(--surface-2)",
    display: "flex", flexDirection: "column",
    alignItems: "center", justifyContent: "center",
    padding: "24px 16px",
  },
  card: {
    background: "var(--surface)", borderRadius: "var(--radius)",
    border: "1px solid var(--border)", boxShadow: "var(--shadow-md)",
    padding: "40px 40px 36px", width: "100%", maxWidth: 420,
  },
  logoRow: {
    display: "flex", alignItems: "center", gap: 10, marginBottom: 28,
  },
  logoText: {
    fontSize: "1.15rem", fontWeight: 700,
    color: "var(--text-primary)", letterSpacing: "-0.3px",
  },
  title: {
    fontSize: "1.4rem", fontWeight: 700, margin: "0 0 6px",
    color: "var(--text-primary)", letterSpacing: "-0.4px",
  },
  subtitle: {
    fontSize: "0.855rem", color: "var(--text-muted)", margin: "0 0 28px",
  },
  field: { marginBottom: 18 },
  label: {
    display: "block", fontSize: "0.74rem", fontWeight: 700,
    color: "var(--text-secondary)", letterSpacing: "0.02em", marginBottom: 6,
  },
  inputWrap: { position: "relative" },
  inputIcon: {
    position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)",
    color: "var(--text-faint)", fontSize: 14, pointerEvents: "none",
  },
  input: {
    width: "100%", padding: "10px 13px 10px 38px",
    border: "1.5px solid var(--border)", borderRadius: "var(--radius-sm)",
    fontSize: "0.875rem", color: "var(--text-primary)",
    outline: "none", background: "var(--surface)", fontFamily: "inherit",
    transition: "border-color 0.18s",
  },
  eyeBtn: {
    position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)",
    background: "none", border: "none", cursor: "pointer",
    color: "var(--text-faint)", padding: 4, display: "flex", alignItems: "center",
  },
  link: {
    fontSize: "0.775rem", color: "var(--primary)",
    textDecoration: "none", fontWeight: 600,
  },
};
