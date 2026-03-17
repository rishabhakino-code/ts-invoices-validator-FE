import { useState } from "react";
import { Link } from "react-router-dom";
import { authApi } from "../../services/api.js";

export default function ForgotPasswordPage() {
  const [email,     setEmail]     = useState("");
  const [loading,   setLoading]   = useState(false);
  const [sent,      setSent]      = useState(false);
  const [devUrl,    setDevUrl]    = useState("");
  const [error,     setError]     = useState("");

  const handleSubmit = async e => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const res = await authApi.forgotPassword({ email: email.trim() });
      setSent(true);
      if (res.devResetUrl) setDevUrl(res.devResetUrl); // dev only
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      <div style={s.card}>
        {/* Logo */}
        <div style={s.logoRow}>
          <svg width="28" height="28" viewBox="0 0 26 26" fill="none">
            <rect width="12" height="12" rx="2.5" fill="#6366f1"/>
            <rect x="14" width="12" height="12" rx="2.5" fill="#818cf8" opacity=".6"/>
            <rect y="14" width="12" height="12" rx="2.5" fill="#818cf8" opacity=".6"/>
            <rect x="14" y="14" width="12" height="12" rx="2.5" fill="#6366f1" opacity=".35"/>
          </svg>
          <span style={s.logoText}>DataBridge</span>
        </div>

        {!sent ? (
          <>
            <div style={s.iconCircle}>
              <i className="bi bi-key-fill" style={{ fontSize: 22, color: "var(--primary)" }} />
            </div>
            <h1 style={s.title}>Reset your password</h1>
            <p style={s.subtitle}>
              Enter your registered email and we'll send you a link to reset your password.
            </p>

            {error && (
              <div style={s.errorBanner}>
                <i className="bi bi-exclamation-circle-fill flex-shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: 20 }}>
                <label style={s.label}>Email address</label>
                <div style={{ position: "relative" }}>
                  <i className="bi bi-envelope" style={s.inputIcon} />
                  <input
                    type="email" value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    required autoFocus
                    style={s.input}
                  />
                </div>
              </div>

              <button
                type="submit" disabled={loading}
                className="btn btn-primary-brand w-100"
                style={{ height: 44, fontSize: "0.915rem", justifyContent: "center", marginBottom: 16 }}
              >
                {loading
                  ? <><i className="bi bi-hourglass-split me-2" />Sending…</>
                  : <><i className="bi bi-send me-2" />Send Reset Link</>
                }
              </button>

              <div style={{ textAlign: "center" }}>
                <Link to="/login" style={s.backLink}>
                  <i className="bi bi-arrow-left me-1" />Back to sign in
                </Link>
              </div>
            </form>
          </>
        ) : (
          /* Success state */
          <>
            <div style={{ ...s.iconCircle, background: "var(--success-bg)", border: "2px solid var(--success-border)" }}>
              <i className="bi bi-envelope-check-fill" style={{ fontSize: 22, color: "var(--success)" }} />
            </div>
            <h1 style={s.title}>Check your email</h1>
            <p style={s.subtitle}>
              If <strong>{email}</strong> is registered, a password reset link has been sent. Check your inbox.
            </p>

            {/* Dev helper — remove in production */}
            {devUrl && (
              <div style={{
                background: "#fefce8", border: "1.5px solid #fde047",
                borderRadius: "var(--radius-sm)", padding: "12px 14px", marginBottom: 20,
                fontSize: "0.775rem",
              }}>
                <p style={{ fontWeight: 700, color: "#713f12", margin: "0 0 6px" }}>
                  <i className="bi bi-tools me-1" />Dev mode — Reset link:
                </p>
                <a href={devUrl} style={{ color: "var(--primary)", wordBreak: "break-all", fontSize: "0.74rem" }}>
                  {devUrl}
                </a>
              </div>
            )}

            <div style={{ textAlign: "center" }}>
              <Link to="/login" style={s.backLink}>
                <i className="bi bi-arrow-left me-1" />Back to sign in
              </Link>
            </div>
          </>
        )}
      </div>
      <p style={{ color: "var(--text-faint)", fontSize: "0.75rem", marginTop: 28 }}>
        DataBridge © {new Date().getFullYear()}
      </p>
    </div>
  );
}

const s = {
  page: {
    minHeight: "100vh", background: "var(--surface-2)",
    display: "flex", flexDirection: "column",
    alignItems: "center", justifyContent: "center", padding: "24px 16px",
  },
  card: {
    background: "var(--surface)", borderRadius: "var(--radius)",
    border: "1px solid var(--border)", boxShadow: "var(--shadow-md)",
    padding: "40px 40px 36px", width: "100%", maxWidth: 420,
  },
  logoRow: { display: "flex", alignItems: "center", gap: 10, marginBottom: 24 },
  logoText: { fontSize: "1.1rem", fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.3px" },
  iconCircle: {
    width: 52, height: 52, borderRadius: "50%",
    background: "var(--primary-bg)", border: "2px solid rgba(99,102,241,0.2)",
    display: "flex", alignItems: "center", justifyContent: "center",
    marginBottom: 20,
  },
  title: { fontSize: "1.3rem", fontWeight: 700, margin: "0 0 8px", color: "var(--text-primary)", letterSpacing: "-0.4px" },
  subtitle: { fontSize: "0.855rem", color: "var(--text-muted)", margin: "0 0 24px", lineHeight: 1.6 },
  label: { display: "block", fontSize: "0.74rem", fontWeight: 700, color: "var(--text-secondary)", letterSpacing: "0.02em", marginBottom: 6 },
  inputIcon: { position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "var(--text-faint)", fontSize: 14, pointerEvents: "none" },
  input: {
    width: "100%", padding: "10px 13px 10px 38px",
    border: "1.5px solid var(--border)", borderRadius: "var(--radius-sm)",
    fontSize: "0.875rem", color: "var(--text-primary)",
    outline: "none", background: "var(--surface)", fontFamily: "inherit",
  },
  errorBanner: {
    background: "var(--danger-bg)", borderColor: "#fca5a5", color: "#991b1b",
    marginBottom: 20, borderRadius: "var(--radius-sm)", padding: "10px 14px",
    display: "flex", gap: 8, fontSize: "0.835rem", border: "1.5px solid #fca5a5",
  },
  backLink: { fontSize: "0.835rem", color: "var(--primary)", textDecoration: "none", fontWeight: 600 },
};
