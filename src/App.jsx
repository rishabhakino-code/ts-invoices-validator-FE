import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from "./context/AuthContext";
import { AppProvider } from './context/AppContext';
import Layout from './components/common/Layout';

import DashboardPage from './pages/DashboardPage';
import ValidatorPage from './pages/ValidatorPage';
import HistoryPage from './pages/HistoryPage';
import AdminPage from "./pages/Admin/AdminPage.jsx";

import LoginPage from "./pages/Auth/LoginPage.jsx";
import SignupPage from "./pages/Auth/SignupPage.jsx";
import ForgotPasswordPage from "./pages/Auth/ForgotPasswordPage.jsx";
import ResetPasswordPage from "./pages/Auth/ResetPasswordPage.jsx";
import ProfilePage from "./pages/Profile/ProfilePage.jsx";
// import ProtectedRoute from "./routes/ProtectedRoute";

/* ──────────────────────────────────────────────────────────
   GUEST ROUTE — redirects to /validator if already logged in
────────────────────────────────────────────────────────── */
function GuestRoute({ children }) {
  const { isAuth, loading } = useAuth();
  if (loading) return null;
  return isAuth ? <Navigate to="/validator" replace /> : children;
}

/* ──────────────────────────────────────────────────────────
   APP SHELL — authenticated layout with sidebar
────────────────────────────────────────────────────────── */
// function AppShell() {
//   return (
//     <div className="app-layout">
//       <Sidebar />
//       <div className="app-main">
//         <Routes>
//           <Route path="/"          element={<Navigate to="/validator" replace />} />
//           <Route path="/validator" element={<div className="page-content"><ValidatorPage /></div>} />
//           <Route path="/admin"     element={<div className="page-content"><AdminPage /></div>} />
//           <Route path="/profile"   element={<div className="page-content"><ProfilePage /></div>} />
//           <Route path="/reports"   element={<div className="page-content"><Placeholder title="Reports"  icon="bi-file-earmark-bar-graph" /></div>} />
//           <Route path="/history"   element={<div className="page-content"><Placeholder title="History"  icon="bi-clock-history" /></div>} />
//           <Route path="/settings"  element={<div className="page-content"><Placeholder title="Settings" icon="bi-gear-fill" /></div>} />
//         </Routes>
//       </div>
//     </div>
//   );
// }

// function Placeholder({ title, icon }) {
//   return (
//     <div style={{ textAlign: "center", padding: "80px 20px", color: "var(--text-faint)" }}>
//       <i className={`bi ${icon}`} style={{ fontSize: 44, display: "block", marginBottom: 14 }} />
//       <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--text-secondary)" }}>{title}</h2>
//       <p style={{ fontSize: "0.835rem", color: "var(--text-muted)" }}>Coming soon</p>
//     </div>
//   );
// }

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <BrowserRouter>
          <Routes>

            {/* Auth Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

           {/* App Layout */}
            {/*<Route element={<ProtectedRoute />}>*/}
              <Route element={<Layout />}>
                <Route index element={<Navigate to="/validator" replace />} />
                <Route path="/validator" element={<ValidatorPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/history" element={<HistoryPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="/profile" element={<ProfilePage />} />
              </Route>
            {/*</Route>*/}
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </AuthProvider>
  );
}