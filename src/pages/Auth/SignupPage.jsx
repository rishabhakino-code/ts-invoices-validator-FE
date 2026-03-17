import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth }   from "../../context/AuthContext.jsx";
import { authApi }   from "../../services/api.js";

/* ── Logo SVG — shared across auth pages ── */
function Logo() {
  return (
    <svg width="32" height="32" viewBox="0 0 26 26" fill="none">
      <rect width="12" height="12" rx="2.5" fill="#6366f1"/>
      <rect x="14" width="12" height="12" rx="2.5" fill="#818cf8" opacity=".6"/>
      <rect y="14" width="12" height="12" rx="2.5" fill="#818cf8" opacity=".6"/>
      <rect x="14" y="14" width="12" height="12" rx="2.5" fill="#6366f1" opacity=".35"/>
    </svg>
  );
}

/* ── Password strength helper ── */
function getStrength(pwd) {
  if (!pwd) return 0;
  let score = 0;
  if (pwd.length >= 8)              score++;
  if (/[A-Z]/.test(pwd))           score++;
  if (/[0-9]/.test(pwd))           score++;
  if (/[^A-Za-z0-9]/.test(pwd))    score++;
  return score; // 0–4
}
const STRENGTH_COLOR = ["#e5e7eb", "#ef4444", "#f59e0b", "#6366f1", "#10b981"];
const STRENGTH_LABEL = ["", "Weak", "Fair", "Good", "Strong"];

export default function SignupPage() {
  const { login }  = useAuth();   // re-use login to auto-sign-in after register
  const navigate   = useNavigate();

  const [form, setForm] = useState({
    name: "", email: "", password: "", confirm: "", role: "operator",
  });
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);
  const [showPwd,  setShowPwd]  = useState(false);

  const onChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  /* ── Client-side validation ── */
  const validate = () => {
    if (!form.name.trim())            return "Full name is required.";
    if (form.name.trim().length < 2)  return "Name must be at least 2 characters.";
    if (!form.email.trim())           return "Email address is required.";
    if (!/\S+@\S+\.\S+/.test(form.email)) return "Please enter a valid email address.";
    if (!form.password)               return "Password is required.";
    if (form.password.length < 6)     return "Password must be at least 6 characters.";
    if (form.password !== form.confirm) return "Passwords do not match.";
    return null;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }

    setError("");
    setLoading(true);
    try {
      /* Register the account */
      await authApi.register({
        name:     form.name.trim(),
        email:    form.email.trim(),
        password: form.password,
        role:     form.role,
      });
      /* Auto-login so AuthContext stores the token */
      await login(form.email.trim(), form.password);
      navigate("/validator", { replace: true });
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const pwdScore = getStrength(form.password);

  return (
    <div style={s.page}>
      <div style={s.card}>

        {/* Logo */}
        <div style={s.logoRow}>
          <Logo />
          <span style={s.logoText}>TSInvoices</span>
        </div>

        <h1 style={s.title}>Create an account</h1>
        <p style={s.subtitle}>Fill in the details below to get started</p>

        {/* Error banner */}
        {error && (
          <div style={s.errorBanner}>
            <i className="bi bi-exclamation-circle-fill" style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>

          {/* Full name */}
          <div style={s.field}>
            <label style={s.label}>Full Name</label>
            <div style={s.inputWrap}>
              <i className="bi bi-person" style={s.inputIcon} />
              <input
                name="name" type="text" value={form.name} onChange={onChange}
                placeholder="e.g. Alex Johnson"
                required autoFocus
                style={s.input}
              />
            </div>
          </div>

          {/* Email */}
          <div style={s.field}>
            <label style={s.label}>Email Address</label>
            <div style={s.inputWrap}>
              <i className="bi bi-envelope" style={s.inputIcon} />
              <input
                name="email" type="email" value={form.email} onChange={onChange}
                placeholder="you@company.com"
                required
                style={s.input}
              />
            </div>
          </div>

          {/* Role */}
          {/*<div style={s.field}>
            <label style={s.label}>Role</label>
            <div style={s.inputWrap}>
              <i className="bi bi-person-badge" style={s.inputIcon} />
              <select
                name="role" value={form.role} onChange={onChange}
                style={{ ...s.input, paddingRight: 12, cursor: "pointer", appearance: "none" }}
              >
                <option value="operator">Operator</option>
                <option value="admin">Administrator</option>
              </select>
              <i className="bi bi-chevron-down" style={{ ...s.inputIcon, left: "auto", right: 13 }} />
            </div>
          </div>*/}

          {/* Password */}
          <div style={s.field}>
            <label style={s.label}>Password</label>
            <div style={s.inputWrap}>
              <i className="bi bi-lock" style={s.inputIcon} />
              <input
                name="password" type={showPwd ? "text" : "password"}
                value={form.password} onChange={onChange}
                placeholder="Min. 6 characters"
                required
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

            {/* Strength bar */}
            {form.password && (
              <div style={{ marginTop: 8 }}>
                <div style={{ height: 4, background: "var(--border)", borderRadius: 99, overflow: "hidden" }}>
                  <div style={{
                    height: "100%", borderRadius: 99,
                    width: `${(pwdScore / 4) * 100}%`,
                    background: STRENGTH_COLOR[pwdScore],
                    transition: "all 0.3s",
                  }} />
                </div>
                <p style={{ fontSize: "0.7rem", color: STRENGTH_COLOR[pwdScore], margin: "4px 0 0", fontWeight: 600 }}>
                  {STRENGTH_LABEL[pwdScore]}
                </p>
              </div>
            )}
          </div>

          {/* Confirm password */}
          <div style={s.field}>
            <label style={s.label}>Confirm Password</label>
            <div style={s.inputWrap}>
              <i className="bi bi-lock-fill" style={s.inputIcon} />
              <input
                name="confirm" type={showPwd ? "text" : "password"}
                value={form.confirm} onChange={onChange}
                placeholder="Repeat your password"
                required
                style={{
                  ...s.input,
                  borderColor: form.confirm && form.confirm !== form.password
                    ? "var(--danger)" : "var(--border)",
                }}
              />
            </div>
            {form.confirm && form.confirm !== form.password && (
              <p style={{ fontSize: "0.72rem", color: "var(--danger)", margin: "5px 0 0" }}>
                <i className="bi bi-x-circle me-1" />Passwords do not match
              </p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary-brand w-100"
            style={{ marginTop: 4, height: 44, fontSize: "0.915rem", justifyContent: "center" }}
          >
            {loading
              ? <><i className="bi bi-hourglass-split me-2" />Creating account…</>
              : <><i className="bi bi-person-plus me-2" />Create Account</>
            }
          </button>
        </form>

        {/* Sign-in link */}
        <p style={s.footer}>
          Already have an account?{" "}
          <Link to="/login" style={s.link}>Sign in</Link>
        </p>
      </div>

      <p style={{ color: "var(--text-faint)", fontSize: "0.75rem", marginTop: 28 }}>
        TSInvoices © {new Date().getFullYear()} · Excel/PDF Validation Platform
      </p>
    </div>
  );
}

/* ── Styles — identical tokens to LoginPage ── */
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
  logoRow: { display: "flex", alignItems: "center", gap: 10, marginBottom: 28 },
  logoText: {
    fontSize: "1.15rem", fontWeight: 700,
    color: "var(--text-primary)", letterSpacing: "-0.3px",
  },
  title: {
    fontSize: "1.4rem", fontWeight: 700, margin: "0 0 6px",
    color: "var(--text-primary)", letterSpacing: "-0.4px",
  },
  subtitle: { fontSize: "0.855rem", color: "var(--text-muted)", margin: "0 0 28px" },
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
  errorBanner: {
    display: "flex", alignItems: "flex-start", gap: 8,
    background: "var(--danger-bg)", border: "1.5px solid #fca5a5",
    color: "#991b1b", padding: "10px 14px", borderRadius: "var(--radius-sm)",
    fontSize: "0.835rem", marginBottom: 20,
  },
  footer: { textAlign: "center", fontSize: "0.835rem", color: "var(--text-muted)", marginTop: 24, marginBottom: 0 },
  link: { color: "var(--primary)", textDecoration: "none", fontWeight: 600 },
};