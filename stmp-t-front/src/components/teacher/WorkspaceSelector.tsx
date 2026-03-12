import { useState } from "react";
import { GraduationCap, ChevronDown, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  useWorkspace,
  type Workspace,
} from "@/contexts/WorkspaceContext";

function WorkspaceLabel({ ws }: { ws: Workspace }) {
  return (
    <span>
      Sec {ws.year} – Term {ws.term}
    </span>
  );
}

export function WorkspaceSelector() {
  const { workspace, setWorkspace, label, allowedWorkspaces } = useWorkspace();
  const [open, setOpen] = useState(false);

  const isActive = (ws: Workspace) =>
    ws.year === workspace.year && ws.term === workspace.term;

  const isOnlyOne = allowedWorkspaces.length <= 1;

  return (
    <div className="relative">
      <Button
        variant="outline"
        size="sm"
        className={`gap-2 font-semibold border-primary/30 hover:border-primary transition-all ${isOnlyOne ? "opacity-100 cursor-default hover:border-primary/30" : ""
          }`}
        onClick={() => !isOnlyOne && setOpen(!open)}
      >
        <GraduationCap className="h-4 w-4 text-primary" />
        <span className="hidden sm:inline">{label}</span>
        <span className="sm:hidden">S{workspace.year} T{workspace.term}</span>
        {!isOnlyOne && (
          <ChevronDown
            className={`h-3.5 w-3.5 text-muted-foreground transition-transform duration-200 ${open ? "rotate-180" : ""
              }`}
          />
        )}
      </Button>

      {/* Dropdown */}
      {open && (
        <>
          {/* Overlay to capture clicks outside */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
          <div className="absolute top-full right-0 mt-2 z-50 w-56 rounded-xl border bg-popover/95 backdrop-blur-xl shadow-2xl p-1.5 animate-in fade-in-0 zoom-in-95 slide-in-from-top-2 duration-200">
            <div className="px-3 py-2 mb-1">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Select Workspace
              </p>
            </div>

            {/* Group by year */}
            {[1, 2, 3].map((year) => (
              <div key={year}>
                <div className="px-3 py-1.5">
                  <p className="text-[11px] font-bold text-primary/70 uppercase tracking-widest">
                    Year {year}
                  </p>
                </div>
                {allowedWorkspaces.filter((ws) => ws.year === year).map((ws) => {
                  const active = isActive(ws);
                  return (
                    <button
                      key={`${ws.year}-${ws.term}`}
                      onClick={() => {
                        setWorkspace(ws);
                        setOpen(false);
                      }}
                      className={`
                        w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                        transition-all duration-150 cursor-pointer
                        ${active
                          ? "bg-primary/10 text-primary border border-primary/20"
                          : "hover:bg-muted/60 text-foreground"
                        }
                      `}
                    >
                      <div
                        className={`flex items-center justify-center w-7 h-7 rounded-md text-xs font-bold
                        ${active
                            ? "bg-primary text-primary-foreground shadow-sm"
                            : "bg-muted text-muted-foreground"
                          }
                        `}
                      >
                        T{ws.term}
                      </div>
                      <WorkspaceLabel ws={ws} />
                      {active && (
                        <Check className="ml-auto h-4 w-4 text-primary" />
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
