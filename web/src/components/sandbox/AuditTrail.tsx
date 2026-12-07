"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Clock, ShieldQuestion } from "lucide-react";
import { ACTOR_LABEL, useSandbox } from "./SandboxProvider";
import { formatAud } from "@/lib/money";
import type { AuditActor } from "@/lib/types";

const ACTOR_STYLE: Record<AuditActor, string> = {
  voice: "text-nua-orange",
  agent: "text-nua-purple",
  staff: "text-nua-text",
  system: "text-nua-faint",
};

/** Local time, seconds included — an audit line without one is not an audit line. */
const time = new Intl.DateTimeFormat("en-AU", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

export function AuditTrail() {
  const { audit, clearAudit } = useSandbox();

  return (
    <div className="flex h-full min-h-0 flex-col rounded-xl border border-nua-border bg-nua-raised">
      <div className="flex items-center justify-between gap-3 border-b border-nua-border px-3.5 py-2.5">
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-nua-faint">
          <Clock className="h-3 w-3" aria-hidden="true" />
          Audit trail
        </div>
        {audit.length > 0 ? (
          <button
            type="button"
            onClick={clearAudit}
            className="rounded-md px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-nua-faint transition-colors hover:text-nua-text"
          >
            Clear
          </button>
        ) : null}
      </div>

      {/*
        Polite, not assertive: entries accumulate as a side effect of what the
        visitor just did, so interrupting them mid-action would be noise. The
        POS reports the outcome of a command separately and assertively.
      */}
      <ol
        aria-live="polite"
        aria-label="Audit trail"
        className="min-h-[7rem] flex-1 space-y-1.5 overflow-y-auto p-3.5 pt-3"
      >
        {audit.length === 0 ? (
          <li className="flex items-start gap-2 text-[12px] leading-relaxed text-nua-faint">
            <ShieldQuestion className="mt-0.5 h-3 w-3 flex-shrink-0" aria-hidden="true" />
            Nothing yet. Ring up an item, run a voice command, or action a card in the queue — every
            change lands here with who made it and why.
          </li>
        ) : null}
        <AnimatePresence initial={false}>
          {audit.map((e) => (
            <motion.li
              key={e.id}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="flex items-baseline gap-2 text-[12px] leading-snug"
            >
              <span className="nua-nums font-mono text-[10px] text-nua-faint">
                {time.format(e.at)}
              </span>
              <span className={`font-mono text-[10px] uppercase ${ACTOR_STYLE[e.actor]}`}>
                {ACTOR_LABEL[e.actor]}
              </span>
              <span className="flex-1 text-nua-muted">
                {e.message}
                {e.pending ? (
                  <span className="ml-1.5 rounded border border-nua-warn/40 px-1 font-mono text-[9px] uppercase text-nua-warn">
                    held
                  </span>
                ) : null}
              </span>
              {typeof e.deltaCents === "number" && e.deltaCents !== 0 ? (
                <span
                  className={`nua-nums font-mono text-[11px] ${
                    e.deltaCents < 0 ? "text-nua-success" : "text-nua-muted"
                  }`}
                >
                  {e.deltaCents < 0 ? "−" : "+"}
                  {formatAud(Math.abs(e.deltaCents))}
                </span>
              ) : null}
            </motion.li>
          ))}
        </AnimatePresence>
      </ol>
    </div>
  );
}
