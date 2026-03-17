import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth }    from "../../context/AuthContext.jsx";
import { authApi }    from "../../services/api.js";
import { useToast }   from "../../hooks/useToast.js";

/* ─────────────────────────────────────────────────────────
   TOAST STACK
───────────────────────────────────────────────────────── */
function ToastStack({ toasts }) {
  if (!toasts.length) return null;
  const bg = { success: "#059669", error: "#dc2626", warning: "#d97706", info: "#6366f1" };
  const ic = { success: "bi-check-circle-fill", error: "bi-x-circle-fill", warning: "bi-exclamation-triangle-fill", info: "bi-info-circle-fill" };
  return (
    <div style={{ position: "fixed", top: 20, right: 20, zIndex: 9999, display: "flex", flexDirection: "column", gap: 8 }}>
      {toasts.map(t => (
        <div key={t.id} style={{
          background: bg[t.type] || bg.info, color: "#fff",
          padding: "11px 16px", borderRadius: 10, fontSize: "0.835rem", fontWeight: 600,
          display: "flex", alignItems: "center", gap: 10,
          boxShadow: "0 4px 20px rgba(0,0,0,0.18)", minWidth: 260, maxWidth: 360,
          animation: "slideIn 0.28s cubic-bezier(0.16,1,0.3,1) both",
        }}>
          <i className={`bi ${ic[t.type] || ic.info}`} />
          {t.message}
        </div>
      ))}
      <style>{`@keyframes slideIn{from{opacity:0;transform:translateX(16px)}to{opacity:1;transform:translateX(0)}}`}</style>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
   PASSWORD STRENGTH
───────────────────────────────────────────────────────── */
function getStrength(pwd) {
  const checks = [
    pwd.length >= 8,
    /[A-Z]/.test(pwd),
    /[0-9]/.test(pwd),
    /[^A-Za-z0-9]/.test(pwd),
  ];
  return { score: checks.filter(Boolean).length, checks };
}
const STR_COLOR = ["#e5e7eb", "#ef4444", "#f59e0b", "#6366f1", "#10b981"];
const STR_LABEL = ["", "Weak", "Fair", "Good", "Strong"];
const STR_TIPS  = ["8+ chars", "Uppercase", "Number", "Symbol"];

function StrengthBar({ password }) {
  if (!password) return null;
  const { score, checks } = getStrength(password);
  return (
    <div style={{ marginTop: 8 }}>
      <div style={{ height: 3, background: "var(--border)", borderRadius: 99, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${(score / 4) * 100}%`, background: STR_COLOR[score], borderRadius: 99, transition: "all 0.35s" }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>
        <span style={{ fontSize: "0.68rem", fontWeight: 700, color: STR_COLOR[score] }}>{STR_LABEL[score]}</span>
        <span style={{ fontSize: "0.68rem", color: "var(--text-faint)" }}>Password strength</span>
      </div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
        {STR_TIPS.map((tip, i) => (
          <span key={tip} style={{
            fontSize: "0.67rem", fontWeight: 600, padding: "3px 8px", borderRadius: 20,
            display: "flex", alignItems: "center", gap: 3, transition: "all 0.2s",
            background: checks[i] ? "var(--success-bg)"  : "var(--surface-2)",
            color:      checks[i] ? "#059669"             : "var(--text-faint)",
            border:     `1px solid ${checks[i] ? "var(--success-border)" : "var(--border)"}`,
          }}>
            <i className={`bi bi-${checks[i] ? "check" : "x"}`} />
            {tip}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
   SHARED SUB-COMPONENTS
───────────────────────────────────────────────────────── */
function SectionCard({ children }) {
  return (
    <div style={{
      background: "var(--surface)", border: "1px solid var(--border)",
      borderRadius: "var(--radius)", boxShadow: "var(--shadow-card)",
      overflow: "hidden", marginBottom: 20,
    }}>
      {children}
    </div>
  );
}

function SectionHead({ icon, iconStyle, title, desc }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 12,
      padding: "18px 24px", borderBottom: "1px solid var(--border-light)",
      background: "linear-gradient(to right, var(--surface), #fafbff)",
    }}>
      <div style={{
        width: 38, height: 38, borderRadius: 10, flexShrink: 0,
        display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem",
        ...iconStyle,
      }}>
        <i className={`bi ${icon}`} />
      </div>
      <div>
        <div style={{ fontSize: "0.92rem", fontWeight: 700, color: "var(--text-primary)" }}>{title}</div>
        <div style={{ fontSize: "0.775rem", color: "var(--text-muted)", marginTop: 1 }}>{desc}</div>
      </div>
    </div>
  );
}

function SectionBody({ children }) {
  return <div style={{ padding: "24px" }}>{children}</div>;
}

function SectionFooter({ hint, children }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "14px 24px", background: "var(--surface-2)",
      borderTop: "1px solid var(--border-light)",
    }}>
      <span style={{ fontSize: "0.75rem", color: "var(--text-faint)", display: "flex", alignItems: "center", gap: 5 }}>
        {hint}
      </span>
      <div style={{ display: "flex", gap: 10 }}>{children}</div>
    </div>
  );
}

function Field({ label, hint, children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{
        display: "block", fontSize: "0.72rem", fontWeight: 700,
        color: "var(--text-secondary)", letterSpacing: "0.04em",
        textTransform: "uppercase", marginBottom: 7,
      }}>
        {label}
      </label>
      {children}
      {hint && <p style={{ fontSize: "0.7rem", color: "var(--text-faint)", marginTop: 4 }}>{hint}</p>}
    </div>
  );
}

function InputWrap({ icon, children }) {
  return (
    <div style={{ position: "relative" }}>
      <i className={`bi ${icon}`} style={{
        position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)",
        color: "var(--text-faint)", fontSize: 14, pointerEvents: "none",
      }} />
      {children}
    </div>
  );
}

const inputStyle = {
  width: "100%", padding: "10px 13px 10px 38px",
  border: "1.5px solid var(--border)", borderRadius: "var(--radius-sm)",
  fontFamily: "inherit", fontSize: "0.875rem", color: "var(--text-primary)",
  background: "var(--surface-2)", outline: "none", transition: "all 0.18s",
};

function EyeButton({ show, onClick }) {
  return (
    <button
      type="button" tabIndex={-1} onClick={onClick}
      style={{
        position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)",
        background: "none", border: "none", cursor: "pointer",
        color: "var(--text-faint)", padding: 4, display: "flex", alignItems: "center",
      }}
    >
      <i className={`bi ${show ? "bi-eye-slash" : "bi-eye"}`} style={{ fontSize: 14 }} />
    </button>
  );
}

function Btn({ variant = "primary", disabled, onClick, type = "button", children }) {
  const styles = {
    primary: { background: "var(--primary)", color: "#fff", border: "none", boxShadow: "0 2px 8px rgba(99,102,241,0.3)" },
    ghost:   { background: "var(--surface)", color: "var(--text-secondary)", border: "1.5px solid var(--border)" },
    danger:  { background: "var(--danger-bg)", color: "var(--danger)", border: "1.5px solid #fecaca" },
  };
  return (
    <button
      type={type} disabled={disabled} onClick={onClick}
      style={{
        display: "inline-flex", alignItems: "center", gap: 7,
        padding: "9px 20px", borderRadius: "var(--radius-sm)",
        fontFamily: "inherit", fontSize: "0.845rem", fontWeight: 600,
        cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.7 : 1,
        transition: "all 0.18s", ...styles[variant],
      }}
    >
      {children}
    </button>
  );
}

function MetaGrid({ items }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
      {items.map(({ label, value, color }) => (
        <div key={label} style={{
          background: "var(--surface-2)", border: "1px solid var(--border-light)",
          borderRadius: "var(--radius-sm)", padding: "14px 16px",
        }}>
          <div style={{ fontSize: "0.68rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--text-faint)", marginBottom: 5 }}>
            {label}
          </div>
          <div style={{ fontSize: "0.855rem", fontWeight: 600, color: color || "var(--text-secondary)" }}>
            {value}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────────────────── */
export default function ProfilePage() {
  const { user, logout, updateUser } = useAuth();
  const { toasts, toast }            = useToast();
  const navigate                     = useNavigate();
  const [activeTab, setActiveTab]    = useState("account");

  /* ── Profile form ── */
  const [profile, setProfile]   = useState({ name: user?.name || "", email: user?.email || "" });
  const [profileSaving, setPS]  = useState(false);
  const onProfileChange = e => setProfile(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSaveProfile = async e => {
    e.preventDefault();
    setPS(true);
    try {
      const res = await authApi.updateProfile(profile);
      updateUser(res.user);
      toast.success("Profile updated successfully");
    } catch (err) {
      toast.error(err.message || "Failed to update profile");
    } finally { setPS(false); }
  };

  /* ── Change password form ── */
  const [pwd, setPwd]             = useState({ current: "", next: "", confirm: "" });
  const [pwdSaving, setPwdSaving] = useState(false);
  const [showPwd,   setShowPwd]   = useState(false);
  const onPwdChange = e => setPwd(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleChangePassword = async e => {
    e.preventDefault();
    if (pwd.next !== pwd.confirm) { toast.error("New passwords do not match"); return; }
    if (pwd.next.length < 6)      { toast.error("Password must be at least 6 characters"); return; }
    setPwdSaving(true);
    try {
      await authApi.changePassword({ currentPassword: pwd.current, newPassword: pwd.next });
      toast.success("Password changed successfully");
      setPwd({ current: "", next: "", confirm: "" });
    } catch (err) {
      toast.error(err.message || "Failed to change password");
    } finally { setPwdSaving(false); }
  };

  /* ── Helpers ── */
  const initials = (user?.name || "U").split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
  const fmt   = (iso, opts) => iso ? new Date(iso).toLocaleDateString("en-GB", opts) : "—";
  const fmtDt = iso => iso ? new Date(iso).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "Never";

  const TABS = [
    { id: "account",  icon: "bi-person",       label: "Account Info" },
    { id: "edit",     icon: "bi-pencil",        label: "Edit Profile" },
    { id: "security", icon: "bi-shield-lock",   label: "Security"     },
  ];

  const matchOk  = pwd.confirm && pwd.confirm === pwd.next;
  const matchErr = pwd.confirm && pwd.confirm !== pwd.next;

  return (
    <>
      <ToastStack toasts={toasts} />
      <style>{`
        @keyframes panelIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        .tab-panel-active  { animation: panelIn 0.24s ease both; }
        .inp-field:focus   { border-color:var(--primary)!important; background:#fff!important; box-shadow:0 0 0 4px rgba(99,102,241,0.09)!important; }
      `}</style>

      {/* ── HERO BANNER ── */}
      <div style={{
        position: "relative", overflow: "hidden", margin: "-32px -36px 0",
        background: "linear-gradient(135deg,#07060f 0%,#0f0e1f 50%,#0a0920 100%)",
        padding: "40px 40px 0",
      }}>
        <div style={{ position:"absolute",inset:0, backgroundImage:"radial-gradient(rgba(99,102,241,0.2) 1px,transparent 1px)", backgroundSize:"24px 24px", maskImage:"radial-gradient(ellipse 90% 100% at 80% 50%,black 30%,transparent 100%)", pointerEvents:"none" }} />
        <div style={{ position:"absolute",right:-60,top:-60,width:380,height:380,borderRadius:"50%", background:"radial-gradient(circle,rgba(99,102,241,0.18) 0%,transparent 70%)", pointerEvents:"none" }} />

        <div style={{ position:"relative",zIndex:1,display:"flex",alignItems:"flex-end",gap:24 }}>
          {/* Avatar */}
          <div style={{ position:"relative",flexShrink:0 }}>
            <div style={{ width:88,height:88,borderRadius:24,position:"relative",bottom:-18, background:"linear-gradient(135deg,#6366f1 0%,#4f46e5 50%,#7c3aed 100%)", display:"flex",alignItems:"center",justifyContent:"center", fontSize:"2rem",fontWeight:800,color:"#fff", boxShadow:"0 8px 28px rgba(99,102,241,0.5)", border:"3px solid rgba(255,255,255,0.12)" }}>
              {initials}
            </div>
            <div style={{ position:"absolute",bottom:16,right:-4,width:14,height:14,borderRadius:"50%",background:"var(--success)",border:"2.5px solid #07060f" }} />
          </div>

          {/* Name / email / badges */}
          <div style={{ paddingBottom:20,flex:1 }}>
            <h1 style={{ fontSize:"1.55rem",fontWeight:800,color:"#fff",letterSpacing:"-0.5px",marginBottom:4 }}>{user?.name || "User"}</h1>
            <p  style={{ fontSize:"0.855rem",color:"rgba(255,255,255,0.45)",marginBottom:10 }}>{user?.email}</p>
            <div style={{ display:"flex",gap:8,flexWrap:"wrap" }}>
              <span style={{ display:"inline-flex",alignItems:"center",gap:5,padding:"4px 11px",borderRadius:20,fontSize:"0.7rem",fontWeight:700, background:"rgba(99,102,241,0.18)",color:"#a5b4fc",border:"1px solid rgba(99,102,241,0.3)" }}>
                <i className={`bi ${user?.role==="admin"?"bi-shield-check":"bi-person-check"}`} />
                {user?.role === "admin" ? "Administrator" : "Operator"}
              </span>
              {user?.isActive && (
                <span style={{ display:"inline-flex",alignItems:"center",gap:5,padding:"4px 11px",borderRadius:20,fontSize:"0.7rem",fontWeight:700, background:"rgba(16,185,129,0.15)",color:"#34d399",border:"1px solid rgba(16,185,129,0.25)" }}>
                  <i className="bi bi-circle-fill" style={{ fontSize:6 }} /> Active
                </span>
              )}
            </div>
          </div>

          {/* Stats */}
          <div style={{ display:"flex",paddingBottom:20,alignSelf:"flex-end" }}>
            {[
              { val: fmt(user?.createdAt, { month:"short",year:"numeric" }), label:"Member Since" },
              { val: fmtDt(user?.lastLogin).split(",")[0],                    label:"Last Login"    },
            ].map((s,i) => (
              <div key={s.label} style={{ textAlign:"center",padding:"0 24px", borderLeft:i===0?"none":"1px solid rgba(255,255,255,0.08)" }}>
                <div style={{ fontSize:"1.1rem",fontWeight:800,color:"#fff",lineHeight:1 }}>{s.val}</div>
                <div style={{ fontSize:"0.67rem",color:"rgba(255,255,255,0.35)",marginTop:3,textTransform:"uppercase",letterSpacing:"0.06em" }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── TAB BAR ── */}
      <div style={{ display:"flex",margin:"0 -36px", background:"linear-gradient(135deg,#07060f,#0f0e1f)", borderBottom:"1px solid rgba(255,255,255,0.07)", paddingLeft:40 }}>
        {TABS.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
            display:"flex",alignItems:"center",gap:7,
            padding:"14px 20px",fontSize:"0.835rem",fontWeight:600,
            color: activeTab===tab.id ? "#a5b4fc" : "rgba(255,255,255,0.35)",
            cursor:"pointer",background:"none",border:"none",fontFamily:"inherit",
            borderBottom:`2.5px solid ${activeTab===tab.id?"var(--primary)":"transparent"}`,
            marginBottom:-1,transition:"all 0.18s",
          }}>
            <i className={`bi ${tab.icon}`} style={{ fontSize:"0.9rem" }} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── TAB PANELS ── */}
      <div style={{ paddingTop:28 }}>

        {/* ══ ACCOUNT INFO ══ */}
        {activeTab === "account" && (
          <div className="tab-panel-active">
            <SectionCard>
              <SectionHead icon="bi-person-vcard" iconStyle={{ background:"var(--primary-bg)",color:"var(--primary)" }} title="Account Overview" desc="Your account details and current status" />
              <SectionBody>
                <MetaGrid items={[
                  { label:"Full Name",      value: user?.name  || "—" },
                  { label:"Email Address",  value: user?.email || "—" },
                  { label:"Role",           value: user?.role==="admin" ? "Administrator" : "Operator", color:"var(--primary)" },
                  { label:"Account Status", value: user?.isActive ? "● Active" : "● Inactive", color: user?.isActive ? "var(--success)" : "var(--danger)" },
                  { label:"Member Since",   value: fmt(user?.createdAt,{ day:"2-digit",month:"long",year:"numeric" }) },
                  { label:"Last Login",     value: fmtDt(user?.lastLogin) },
                ]} />
              </SectionBody>
              <SectionFooter hint={<><i className="bi bi-info-circle" /> To update your details, go to Edit Profile</>}>
                <Btn variant="ghost" onClick={() => setActiveTab("edit")}><i className="bi bi-pencil" /> Edit Profile</Btn>
              </SectionFooter>
            </SectionCard>
          </div>
        )}

        {/* ══ EDIT PROFILE ══ */}
        {activeTab === "edit" && (
          <div className="tab-panel-active">
            <SectionCard>
              <SectionHead icon="bi-person-fill" iconStyle={{ background:"var(--primary-bg)",color:"var(--primary)" }} title="Personal Information" desc="Update your name and email address" />
              <SectionBody>
                <form onSubmit={handleSaveProfile}>
                  <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:16 }}>
                    <Field label="Full Name">
                      <InputWrap icon="bi-person">
                        <input className="inp-field" name="name" value={profile.name} onChange={onProfileChange} placeholder="Your full name" required style={inputStyle} />
                      </InputWrap>
                    </Field>
                    <Field label="Email Address" hint="Used to log in and receive notifications">
                      <InputWrap icon="bi-envelope">
                        <input className="inp-field" name="email" type="email" value={profile.email} onChange={onProfileChange} placeholder="you@company.com" required style={inputStyle} />
                      </InputWrap>
                    </Field>
                  </div>
                  {/* Hidden submit so enter key works */}
                  <button type="submit" style={{ display:"none" }} />
                </form>
              </SectionBody>
              <SectionFooter hint={<><i className="bi bi-lock" /> Your data is encrypted and secure</>}>
                <Btn variant="ghost" onClick={() => setProfile({ name:user?.name||"",email:user?.email||"" })}>Discard</Btn>
                <Btn variant="primary" disabled={profileSaving} onClick={handleSaveProfile}>
                  {profileSaving ? <><i className="bi bi-hourglass-split" /> Saving…</> : <><i className="bi bi-check-lg" /> Save Changes</>}
                </Btn>
              </SectionFooter>
            </SectionCard>
          </div>
        )}

        {/* ══ SECURITY ══ */}
        {activeTab === "security" && (
          <div className="tab-panel-active">
            <SectionCard>
              <SectionHead icon="bi-key-fill" iconStyle={{ background:"rgba(245,158,11,0.1)",color:"#f59e0b" }} title="Change Password" desc="Choose a strong, unique password for your account" />
              <SectionBody>
                <form onSubmit={handleChangePassword}>
                  <Field label="Current Password">
                    <InputWrap icon="bi-lock">
                      <input className="inp-field" name="current" type={showPwd?"text":"password"} value={pwd.current} onChange={onPwdChange} placeholder="Enter your current password" required style={{ ...inputStyle,paddingRight:44 }} />
                      <EyeButton show={showPwd} onClick={() => setShowPwd(v => !v)} />
                    </InputWrap>
                  </Field>

                  <Field label="New Password">
                    <InputWrap icon="bi-lock-fill">
                      <input className="inp-field" name="next" type={showPwd?"text":"password"} value={pwd.next} onChange={onPwdChange} placeholder="Min. 6 characters" required style={{ ...inputStyle,paddingRight:44 }} />
                      <EyeButton show={showPwd} onClick={() => setShowPwd(v => !v)} />
                    </InputWrap>
                    <StrengthBar password={pwd.next} />
                  </Field>

                  <Field label="Confirm New Password">
                    <InputWrap icon="bi-lock-fill">
                      <input className="inp-field" name="confirm" type={showPwd?"text":"password"} value={pwd.confirm} onChange={onPwdChange} placeholder="Repeat new password" required style={{ ...inputStyle, borderColor: matchErr ? "var(--danger)" : "var(--border)" }} />
                    </InputWrap>
                    {matchOk  && <p style={{ fontSize:"0.7rem",color:"var(--success)",marginTop:5,display:"flex",alignItems:"center",gap:4,fontWeight:600 }}><i className="bi bi-check-circle-fill" /> Passwords match</p>}
                    {matchErr && <p style={{ fontSize:"0.7rem",color:"var(--danger)", marginTop:5,display:"flex",alignItems:"center",gap:4,fontWeight:600 }}><i className="bi bi-x-circle-fill" /> Passwords do not match</p>}
                  </Field>

                  <div style={{ display:"flex",justifyContent:"flex-end",marginTop:4 }}>
                    <Btn variant="primary" type="submit" disabled={pwdSaving}>
                      {pwdSaving ? <><i className="bi bi-hourglass-split" /> Updating…</> : <><i className="bi bi-shield-check" /> Update Password</>}
                    </Btn>
                  </div>
                </form>
              </SectionBody>
            </SectionCard>
          </div>
        )}
      </div>
    </>
  );
}