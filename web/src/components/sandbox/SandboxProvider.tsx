"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import type { AuditActor, AuditEntry, AutonomyId, VerticalId } from "@/lib/types";

/**
 * Shared state for the whole sandbox: which vertical and autonomy mode the
 * visitor has chosen, and one audit trail that every surface writes to.
 *
 * The trail is shared deliberately. A register action and an agent approval
 * landing in the same log is the product's actual claim — one dataset, one
 * history — and it would be a strange demo if the POS and the queue each kept
 * their own.
 */

interface SandboxState {
  vertical: VerticalId;
  autonomy: AutonomyId;
  audit: readonly AuditEntry[];
  setVertical: (v: VerticalId) => void;
  setAutonomy: (a: AutonomyId) => void;
  pushAudit: (entry: Omit<AuditEntry, "id" | "at">) => void;
  clearAudit: () => void;
}

const SandboxContext = createContext<SandboxState | null>(null);

/** Keeps the trail bounded; nothing above this is reachable in a demo anyway. */
const MAX_AUDIT = 40;

export function SandboxProvider({ children }: { children: React.ReactNode }) {
  const [vertical, setVerticalRaw] = useState<VerticalId>("hospitality");
  const [autonomy, setAutonomy] = useState<AutonomyId>("approval");
  const [audit, setAudit] = useState<readonly AuditEntry[]>([]);

  // A monotonic counter rather than Math.random or Date.now alone: two entries
  // appended in the same millisecond would otherwise collide on key.
  const seq = useRef(0);

  const pushAudit = useCallback((entry: Omit<AuditEntry, "id" | "at">) => {
    seq.current += 1;
    const next: AuditEntry = { ...entry, id: `a${seq.current}`, at: Date.now() };
    setAudit((prev) => [next, ...prev].slice(0, MAX_AUDIT));
  }, []);

  const clearAudit = useCallback(() => setAudit([]), []);

  // Switching vertical changes what an order even is, so a trail from the
  // previous vertical would be describing tables that no longer exist.
  const setVertical = useCallback((v: VerticalId) => {
    setVerticalRaw((prev) => {
      if (prev !== v) setAudit([]);
      return v;
    });
  }, []);

  const value = useMemo<SandboxState>(
    () => ({ vertical, autonomy, audit, setVertical, setAutonomy, pushAudit, clearAudit }),
    [vertical, autonomy, audit, setVertical, pushAudit, clearAudit]
  );

  return <SandboxContext.Provider value={value}>{children}</SandboxContext.Provider>;
}

export function useSandbox(): SandboxState {
  const ctx = useContext(SandboxContext);
  if (!ctx) throw new Error("useSandbox must be used inside <SandboxProvider>");
  return ctx;
}

export const ACTOR_LABEL: Record<AuditActor, string> = {
  voice: "Voice POS",
  agent: "NUA Agent",
  staff: "Staff",
  system: "System",
};
