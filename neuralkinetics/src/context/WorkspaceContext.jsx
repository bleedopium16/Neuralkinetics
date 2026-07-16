import { createContext, useContext, useState, useCallback } from 'react';

/**
 * WorkspaceContext — shared state for the overlay system.
 *
 * Think of this as a small noticeboard the whole app can see:
 *   - `activeId`  : which workspace is currently open (or null if none)
 *   - `openWorkspace(id)` : pin a workspace to the board (opens the overlay)
 *   - `closeWorkspace()`  : clear the board (closes the overlay)
 *
 * Any component wrapped by <WorkspaceProvider> can call useWorkspace()
 * to read the board or change it — without passing props down manually.
 */
const WorkspaceContext = createContext(null);

export function WorkspaceProvider({ children }) {
  const [activeId, setActiveId] = useState(null);

  const openWorkspace = useCallback((id) => setActiveId(id), []);
  const closeWorkspace = useCallback(() => setActiveId(null), []);

  return (
    <WorkspaceContext.Provider value={{ activeId, openWorkspace, closeWorkspace }}>
      {children}
    </WorkspaceContext.Provider>
  );
}

/** Small helper so components just call useWorkspace() instead of useContext. */
export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace must be used inside <WorkspaceProvider>');
  }
  return ctx;
}
