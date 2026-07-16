import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { fetchFavorites, addFavorite, removeFavorite } from '../lib/api.js';
import { useAuth } from './AuthContext.jsx';

/**
 * FavoritesContext — pinned results saved per user in MongoDB.
 * Same pattern as History: load on login, add/remove via the API.
 */
const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    if (!user) { setFavorites([]); return; }
    fetchFavorites().then((list) => setFavorites(list.map(norm))).catch(() => setFavorites([]));
  }, [user]);

  const pin = useCallback(async (entry) => {
    if (!user) return null;
    try {
      const { favorite } = await addFavorite(entry);
      const normalized = norm(favorite);
      setFavorites((prev) => [normalized, ...prev]);
      return normalized;
    } catch { return null; }
  }, [user]);

  const unpin = useCallback(async (id) => {
    setFavorites((prev) => prev.filter((f) => f.id !== id));
    try { await removeFavorite(id); } catch {}
  }, []);

  return (
    <FavoritesContext.Provider value={{ favorites, pin, unpin }}>
      {children}
    </FavoritesContext.Provider>
  );
}

function norm(rec) {
  return {
    id: rec._id || rec.id,
    workspaceId: rec.workspaceId,
    featureId: rec.featureId,
    featureLabel: rec.featureLabel,
    result: rec.result,
    at: rec.createdAt ? new Date(rec.createdAt).getTime() : Date.now(),
  };
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites must be used inside <FavoritesProvider>');
  return ctx;
}
