import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authSignup, authLogin, authMe } from '../lib/api.js';

/**
 * AuthContext — now backed by the real API + JWT tokens.
 *
 * The token is stored in localStorage so the session survives refreshes.
 * On startup we call /me to restore the user from their token.
 */
const AuthContext = createContext(null);
const TOKEN_KEY = 'nk_token';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [ready, setReady] = useState(false); // has the initial session check finished?

  const openAuth = useCallback(() => setAuthOpen(true), []);
  const closeAuth = useCallback(() => setAuthOpen(false), []);

  // On load, if we have a token, restore the user.
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) { setReady(true); return; }
    authMe()
      .then((u) => setUser(u))
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setReady(true));
  }, []);

  const signup = useCallback(async ({ name, email, password }) => {
    try {
      const { token, user } = await authSignup(name, email, password);
      localStorage.setItem(TOKEN_KEY, token);
      setUser(user);
      setAuthOpen(false);
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  }, []);

  const login = useCallback(async ({ email, password }) => {
    try {
      const { token, user } = await authLogin(email, password);
      localStorage.setItem(TOKEN_KEY, token);
      setUser(user);
      setAuthOpen(false);
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, ready, signup, login, logout, authOpen, openAuth, closeAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
