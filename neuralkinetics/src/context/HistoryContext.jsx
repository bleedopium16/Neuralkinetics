import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { fetchHistory, saveHistory, clearHistoryApi } from '../lib/api.js';
import { useAuth } from './AuthContext.jsx';

/**
 * HistoryContext — now backed by MongoDB when the user is logged in.
 *
 * - Logged in  → history is loaded from and saved to the database (per user).
 * - Logged out → history is empty (nothing to show until they log in).
 *
 * This is the payoff of real auth: history now persists across devices,
 * tied to the account, instead of living only in one browser.
 */
const HistoryContext = createContext(null);

export function HistoryProvider({ children }) {
  const { user } = useAuth();
  const [entries, setEntries] = useState([]);

  // Load the user's history whenever they log in (and clear it on logout).
  useEffect(() => {
    if (!user) { setEntries([]); return; }
    fetchHistory()
      .then((list) => setEntries(list.map(normalize)))
      .catch(() => setEntries([]));
  }, [user]);

  const logRun = useCallback(async (entry) => {
    if (!user) return; // only save when logged in
    // Optimistically show it immediately.
    const optimistic = { ...entry, id: `tmp-${Date.now()}`, at: Date.now() };
    setEntries((prev) => [optimistic, ...prev]);
    try {
      const { entry: saved } = await saveHistory(entry);
      // Replace the optimistic entry with the real saved one.
      setEntries((prev) => [normalize(saved), ...prev.filter((e) => e.id !== optimistic.id)]);
    } catch {
      /* keep the optimistic entry even if the save call failed */
    }
  }, [user]);

  const clearHistory = useCallback(async () => {
    setEntries([]);
    try { await clearHistoryApi(); } catch {}
  }, []);

  return (
    <HistoryContext.Provider value={{ entries, logRun, clearHistory }}>
      {children}
    </HistoryContext.Provider>
  );
}

// Convert a DB record into the shape the UI expects.
function normalize(rec) {
  return {
    id: rec._id || rec.id,
    workspaceId: rec.workspaceId,
    featureId: rec.featureId,
    featureLabel: rec.featureLabel,
    result: rec.result,
    at: rec.createdAt ? new Date(rec.createdAt).getTime() : (rec.at || Date.now()),
  };
}

export function useHistory() {
  const ctx = useContext(HistoryContext);
  if (!ctx) throw new Error('useHistory must be used inside <HistoryProvider>');
  return ctx;
}
