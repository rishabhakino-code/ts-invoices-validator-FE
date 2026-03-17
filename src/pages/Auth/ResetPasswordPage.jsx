import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { authApi } from "../../services/api.js";

export default function ResetPasswordPage() {
  const { token }    = useParams();
  const { updateUser } = useAuth();
  const navigate     = useNavigate();

  const [form,    setForm]    = useState({ password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [done,    setDone]    = useState(false);

  const onChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) {
      setError("Passwords do not match."); return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters."); return;
    }
    setLoading(true);
    try {
      const res = await authApi.resetPassword(token, { password: form.password });
      // Auto-login after reset
      localStorage.setItem('db_token', res.token);
      localStorage.setItem('db_user', JSON.stringify(res.user));
      updateUser(res.user);
      setDone(true);
      setTimeout(() => navigate("/validator", { replace: true }), 2000);
    } catch (err) {
      setError(err.message || "Reset failed. The link may have expired.");
    } finally {
      setLoading(false);
    }
  };

  const strength = pwd => {
    if (!pwd) return 0;
    let score = 0;
    if (pwd.length >= 8)      score++;
    if (/[A-Z]/.test(pwd))    score++;
    if (/[0-9]/.test(pwd))    score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    return score; // 0–4
  };
  const pwdStrength   = strength(form.password);
  const strengthColor = ["#e5e7eb","#ef4444","#f59e0b","#6366f1","#10b981"][pwdStrength];
  const strengthLabel = ["","Weak","Fair","Good","Strong"][pwdStrength];

  if (done) {
    return (
      <div style={s.page}>
        <div style={s.card}>
          <div style={{ ...s.iconCircle, background: "var(--success-bg)", border: "2px solid var(--success-border)" }}>
            <i className="bi bi-check-circle-fill" style={{ fontSize: 24, color: "var(--success)" }} />
          </div>
          <h1 style={s.title}>Password reset!</h1>
          <p style={s.subtitle}>Your password has been changed. Redirecting you to the app…</p>
          <div style={{ height: 4, borderRadius: 99, background: "var(--border)", overflow: "hidden" }}>
            <div style={{ height: "100%", background: "var(--success)", width: "100%", animation: "shrink 2s linear forwards" }} />
          </div>
          <style>{`@keyframes shrink{from{width:100%}to{width:0%}}`}</style>
        </div>
      </div>
    );
  }

  return (
    <div style={s.page}>
      <div style={s.card}>
        <div style={s.logoRow}>
          <svg width="28" height="28" viewBox="0 0 26 26" fill="none">
            <rect width="12" height="12" rx="2.5" fill="#6366f1"/>
            <rect x="14" width="12" height="12" rx="2.5" fill="#818cf8" opacity=".6"/>
            <rect y="14" width="12" height="12" rx="2.5" fill="#818cf8" opacity=".6"/>
            <rect x="14" y="14" width="12" height="12" rx="2.5" fill="#6366f1" opacity=".35"/>
          </svg>
          <span style={s.logoText}>TSInvoices</span>
        </div>

        <div style={s.iconCircle}>
          <i className="bi bi-shield-lock-fill" style={{ fontSize: 22, color: "var(--primary)" }} />
        </div>
        <h1 style={s.title}>Set new password</h1>
        <p style={s.subtitle}>Choose a strong password for your account.</p>

        {error && (
          <div style={s.errorBanner}>
            <i className="bi bi-exclamation-circle-fill flex-shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 18 }}>
            <label style={s.label}>New password</label>
            <div style={{ position: "relative" }}>
              <i className="bi bi-lock" style={s.inputIcon} />
              <input
                name="password" type={showPwd ? "text" : "password"}
                value={form.password} onChange={onChange}
                placeholder="Min. 6 characters" required autoFocus
                style={{ ...s.input, paddingRight: 44 }}
              />
              <button type="button" tabIndex={-1} onClick={() => setShowPwd(v => !v)} style={s.eyeBtn}>
                <i className={`bi ${showPwd ? "bi-eye-slash" : "bi-eye"}`} style={{ fontSize: 14 }} />
              </button>
            </div>
            {/* Strength bar */}
            {form.password && (
              <div style={{ marginTop: 8 }}>
                <div style={{ height: 4, borderRadius: 99, background: "var(--border)", overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${(pwdStrength / 4) * 100}%`, background: strengthColor, borderRadius: 99, transition: "all 0.3s" }} />
                </div>
                <p style={{ fontSize: "0.7rem", color: strengthColor, margin: "4px 0 0", fontWeight: 600 }}>{strengthLabel}</p>
              </div>
            )}
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={s.label}>Confirm password</label>
            <div style={{ position: "relative" }}>
              <i className="bi bi-lock-fill" style={s.inputIcon} />
              <input
                name="confirm" type={showPwd ? "text" : "password"}
                value={form.confirm} onChange={onChange}
                placeholder="Repeat your password" required
                style={{
                  ...s.input,
                  borderColor: form.confirm && form.confirm !== form.password ? "var(--danger)" : "var(--border)",
                }}
              />
            </div>
            {form.confirm && form.confirm !== form.password && (
              <p style={{ fontSize: "0.72rem", color: "var(--danger)", margin: "4px 0 0" }}>
                <i className="bi bi-x-circle me-1" />Passwords do not match
              </p>
            )}
          </div>

          <button
            type="submit" disabled={loading}
            className="btn btn-primary-brand w-100"
            style={{ height: 44, fontSize: "0.915rem", justifyContent: "center", marginBottom: 16 }}
          >
            {loading
              ? <><i className="bi bi-hourglass-split me-2" />Resetting…</>
              : <><i className="bi bi-check-lg me-2" />Reset Password</>
            }
          </button>

          <div style={{ textAlign: "center" }}>
            <Link to="/login" style={s.backLink}>
              <i className="bi bi-arrow-left me-1" />Back to sign in
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: "100vh", background: "var(--surface-2)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px 16px" },
  card: { background: "var(--surface)", borderRadius: "var(--radius)", border: "1px solid var(--border)", boxShadow: "var(--shadow-md)", padding: "40px 40px 36px", width: "100%", maxWidth: 420 },
  logoRow: { display: "flex", alignItems: "center", gap: 10, marginBottom: 24 },
  logoText: { fontSize: "1.1rem", fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.3px" },
  iconCircle: { width: 52, height: 52, borderRadius: "50%", background: "var(--primary-bg)", border: "2px solid rgba(99,102,241,0.2)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20 },
  title: { fontSize: "1.3rem", fontWeight: 700, margin: "0 0 8px", color: "var(--text-primary)", letterSpacing: "-0.4px" },
  subtitle: { fontSize: "0.855rem", color: "var(--text-muted)", margin: "0 0 24px", lineHeight: 1.6 },
  label: { display: "block", fontSize: "0.74rem", fontWeight: 700, color: "var(--text-secondary)", letterSpacing: "0.02em", marginBottom: 6 },
  inputIcon: { position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "var(--text-faint)", fontSize: 14, pointerEvents: "none" },
  input: { width: "100%", padding: "10px 13px 10px 38px", border: "1.5px solid var(--border)", borderRadius: "var(--radius-sm)", fontSize: "0.875rem", color: "var(--text-primary)", outline: "none", background: "var(--surface)", fontFamily: "inherit" },
  eyeBtn: { position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text-faint)", padding: 4, display: "flex", alignItems: "center" },
  errorBanner: { background: "var(--danger-bg)", color: "#991b1b", marginBottom: 20, borderRadius: "var(--radius-sm)", padding: "10px 14px", display: "flex", gap: 8, fontSize: "0.835rem", border: "1.5px solid #fca5a5" },
  backLink: { fontSize: "0.835rem", color: "var(--primary)", textDecoration: "none", fontWeight: 600 },
};
