import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../services/api.js';

const AuthContext = createContext(null);

const TOKEN_KEY = 'db_token';
const USER_KEY  = 'db_user';

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(() => {
    try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; }
  });
  const [token,   setToken]   = useState(() => localStorage.getItem(TOKEN_KEY) || null);
  const [loading, setLoading] = useState(true); // checking token on mount

  /* ── Persist to localStorage ── */
  const persist = useCallback((tok, usr) => {
    if (tok && usr) {
      localStorage.setItem(TOKEN_KEY, tok);
      localStorage.setItem(USER_KEY, JSON.stringify(usr));
    } else {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
    setToken(tok);
    setUser(usr);
  }, []);

  /* ── Verify token on app load ── */
  useEffect(() => {
    if (!token) { setLoading(false); return; }
    authApi.getMe()
      .then(res  => { setUser(res.user); setLoading(false); })
      .catch(()  => { persist(null, null); setLoading(false); });
  }, []); // run once on mount

  /* ── Actions ── */
  const login = useCallback(async (email, password) => {
    const res = await authApi.login({ email, password });
    persist(res.token, res.user);
    return res.user;
  }, [persist]);

  const logout = useCallback(() => {
    persist(null, null);
  }, [persist]);

  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, updateUser, isAuth: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
};
