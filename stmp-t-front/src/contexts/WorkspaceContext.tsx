import { createContext, useContext, useState, useCallback, useMemo } from "react";
import type { ReactNode } from "react";

export interface Workspace {
  year: number;  // 1, 2, or 3
  term: number;  // 1 or 2
}

interface WorkspaceContextType {
  workspace: Workspace;
  setWorkspace: (ws: Workspace) => void;
  label: string;           // e.g. "Sec 1 · Term 1"
  shortLabel: string;      // e.g. "S1 T1"
  /** Units available for the current term: 1-6 for term 1, 7-12 for term 2 */
  unitRange: number[];
  /** First unit number for the current term */
  unitStart: number;
  /** Last unit number for the current term */
  unitEnd: number;
}

const STORAGE_KEY = "teacher_workspace";

function loadWorkspace(): Workspace {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch { /* ignore */ }
  return { year: 1, term: 1 };
}

function saveWorkspace(ws: Workspace) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ws));
}

function getLabel(ws: Workspace) {
  return `Sec ${ws.year} · Term ${ws.term}`;
}

function getShortLabel(ws: Workspace) {
  return `S${ws.year} T${ws.term}`;
}

/** Term 1 = units 1-6, Term 2 = units 7-12 */
function getUnitRange(term: number): number[] {
  if (term === 1) return [1, 2, 3, 4, 5, 6];
  return [7, 8, 9, 10, 11, 12];
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [workspace, _setWorkspace] = useState<Workspace>(loadWorkspace);

  const setWorkspace = useCallback((ws: Workspace) => {
    _setWorkspace(ws);
    saveWorkspace(ws);
  }, []);

  const unitRange = useMemo(() => getUnitRange(workspace.term), [workspace.term]);
  const unitStart = workspace.term === 1 ? 1 : 7;
  const unitEnd = workspace.term === 1 ? 6 : 12;

  return (
    <WorkspaceContext.Provider
      value={{
        workspace,
        setWorkspace,
        label: getLabel(workspace),
        shortLabel: getShortLabel(workspace),
        unitRange,
        unitStart,
        unitEnd,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (context === undefined) {
    throw new Error("useWorkspace must be used within a WorkspaceProvider");
  }
  return context;
}

// All possible workspaces
export const ALL_WORKSPACES: Workspace[] = [
  { year: 1, term: 1 },
  { year: 1, term: 2 },
  { year: 2, term: 1 },
  { year: 2, term: 2 },
  { year: 3, term: 1 },
  { year: 3, term: 2 },
];
