"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChefHat,
  Eye,
  Flame,
  RotateCcw,
  Sparkles,
  Timer,
  X,
} from "lucide-react";
import { useSandbox } from "./SandboxProvider";
import { Drawer } from "@/components/ui/Drawer";
import { QUEUE_SEED } from "@/data/queue";
import { MODULES } from "@/data/brand";
import { AUTONOMY } from "@/data/agent";
import { formatAud } from "@/lib/money";
import type { QueueCard, QueueState } from "@/lib/types";

function mmss(total: number): string {
  const sign = total < 0 ? "-" : "";
  const t = Math.abs(total);
  const m = Math.floor(t / 60);
  const s = t % 60;
  return `${sign}${m}:${String(s).padStart(2, "0")}`;
}

const MODULE_NAME = new Map(MODULES.map((m) => [m.id, m.name]));

export function KdsQueue() {
  const { vertical, autonomy, pushAudit } = useSandbox();
  const mode = AUTONOMY[autonomy];

  const cards = useMemo(
    () => QUEUE_SEED.filter((c) => c.verticals.includes(vertical)),
    [vertical]
  );

  /** Explicit decisions. Absent means "whatever the current mode implies". */
  const [decided, setDecided] = useState<Record<string, QueueState>>({});
  const [remaining, setRemaining] = useState<Record<string, number>>(() =>
    Object.fromEntries(
      QUEUE_SEED.filter((c) => typeof c.prepSeconds === "number").map((c) => [c.id, c.prepSeconds as number])
    )
  );
  const [inspecting, setInspecting] = useState<QueueCard | null>(null);

  /*
    One interval for the whole queue rather than one per ticket: a dozen
    independent timers drifting against each other is both wasteful and visibly
    uneven. Tickets are allowed to go negative — an overdue ticket is exactly
    what a pass needs to see, so clamping at zero would hide the problem.
  */
  useEffect(() => {
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        const next: Record<string, number> = {};
        let changed = false;
        for (const [k, v] of Object.entries(prev)) {
          // Stop counting once a ticket is well past due; the point is made.
          next[k] = v > -600 ? v - 1 : v;
          if (next[k] !== v) changed = true;
        }
        return changed ? next : prev;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const stateOf = useCallback(
    (card: QueueCard): QueueState => {
      const explicit = decided[card.id];
      if (explicit) return explicit;
      // In Autonomous mode the agent has already acted on alerts by the time
      // you look. Tickets are kitchen work and are never auto-completed.
      if (mode.commitsWithoutHuman && card.kind === "alert") return "auto";
      return "open";
    },
    [decided, mode.commitsWithoutHuman]
  );

  const act = useCallback(
    (card: QueueCard, next: QueueState) => {
      setDecided((prev) => ({ ...prev, [card.id]: next }));
      const who = MODULE_NAME.get(card.module) ?? "NUA";
      if (next === "approved") {
        pushAudit({
          actor: "staff",
          message: `Approved · ${card.title} (${who})`,
          deltaCents: card.valueCents ? card.valueCents : undefined,
        });
      } else if (next === "dismissed") {
        pushAudit({ actor: "staff", message: `Dismissed · ${card.title} (${who})` });
      } else if (next === "open") {
        pushAudit({ actor: "staff", message: `Undone · ${card.title} is back in the queue` });
      }
    },
    [pushAudit]
  );

  const open = cards.filter((c) => stateOf(c) === "open");
  const settled = cards.filter((c) => stateOf(c) !== "open");

  return (
    <>
      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-nua-muted">
              <Flame className="h-3 w-3" aria-hidden="true" />
              Needs a decision
            </div>
            <span className="nua-nums font-mono text-[10px] text-nua-muted">{open.length}</span>
          </div>

          <div className="space-y-2">
            <AnimatePresence initial={false}>
              {open.map((card) => (
                <motion.div
                  key={card.id}
                  layout
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.18 }}
                  className="rounded-xl border border-nua-border bg-nua-surface p-3.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      {/*
                        The brand hues appear here the only way production
                        allows: a low-opacity tint behind a line icon, never as
                        text or a surface. It is what separates a kitchen
                        ticket from an agent alert at a glance — and the label
                        beside it says which, so the distinction never rests on
                        colour alone.
                      */}
                      <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider">
                        <span
                          className={[
                            "inline-flex h-4 w-4 items-center justify-center rounded",
                            card.kind === "ticket" ? "nua-tint-orange" : "nua-tint-purple",
                          ].join(" ")}
                        >
                          {card.kind === "ticket" ? (
                            <ChefHat className="h-2.5 w-2.5 text-nua-ink" aria-hidden="true" />
                          ) : (
                            <Sparkles className="h-2.5 w-2.5 text-nua-ink" aria-hidden="true" />
                          )}
                        </span>
                        <span className="text-nua-muted">
                          {MODULE_NAME.get(card.module) ?? "NUA"}
                        </span>
                      </div>
                      <h4 className="mt-1 text-[13px] font-semibold leading-snug text-nua-ink">
                        {card.title}
                      </h4>
                    </div>

                    {typeof card.prepSeconds === "number" ? (
                      <PrepTimer seconds={remaining[card.id] ?? card.prepSeconds} />
                    ) : card.valueCents ? (
                      <span className="nua-nums flex-shrink-0 font-mono text-[11px] text-nua-ink2">
                        {formatAud(card.valueCents)}
                      </span>
                    ) : null}
                  </div>

                  <p className="mt-1.5 text-[12px] leading-relaxed text-nua-ink2">{card.detail}</p>

                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => act(card, "approved")}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-nua-burgundy px-2.5 py-1.5 text-[12px] font-semibold text-white transition-opacity hover:opacity-90"
                    >
                      <Check className="h-3 w-3" aria-hidden="true" />
                      {card.kind === "ticket" ? "Mark away" : "Approve"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setInspecting(card)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-nua-border px-2.5 py-1.5 text-[12px] text-nua-ink2 transition-colors hover:border-nua-borderStrong hover:text-nua-ink"
                    >
                      <Eye className="h-3 w-3" aria-hidden="true" />
                      Inspect
                    </button>
                    <button
                      type="button"
                      onClick={() => act(card, "dismissed")}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-nua-border px-2.5 py-1.5 text-[12px] text-nua-ink2 transition-colors hover:border-nua-error/50 hover:text-nua-error"
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                      Dismiss
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {open.length === 0 ? (
              <p className="rounded-xl border border-dashed border-nua-border p-4 text-[12px] text-nua-muted">
                {mode.commitsWithoutHuman
                  ? "Nothing waiting. In Autonomous mode the agent has already actioned these, with an undo window on each."
                  : "Queue clear. Switch vertical or autonomy mode to see a different set of decisions."}
              </p>
            ) : null}
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <div className="font-mono text-[10px] uppercase tracking-wider text-nua-muted">
              {mode.commitsWithoutHuman ? "Done by the agent" : "Settled"}
            </div>
            <span className="nua-nums font-mono text-[10px] text-nua-muted">{settled.length}</span>
          </div>

          <div className="space-y-2">
            <AnimatePresence initial={false}>
              {settled.map((card) => {
                const s = stateOf(card);
                return (
                  <motion.div
                    key={card.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className="flex items-start justify-between gap-3 rounded-xl border border-nua-border bg-nua-bgAlt p-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <StateBadge state={s} undoSeconds={mode.undoWindowSeconds} />
                      </div>
                      <div className="mt-1 truncate text-[12px] text-nua-ink2">{card.title}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => act(card, "open")}
                      className="inline-flex flex-shrink-0 items-center gap-1 rounded-lg border border-nua-border px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-nua-muted transition-colors hover:text-nua-ink"
                    >
                      <RotateCcw className="h-2.5 w-2.5" aria-hidden="true" />
                      Undo
                    </button>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {settled.length === 0 ? (
              <p className="rounded-xl border border-dashed border-nua-border p-4 text-[12px] text-nua-muted">
                Approve, dismiss or mark a card away and it moves here — with a line on the audit
                trail either way.
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <Drawer
        open={inspecting !== null}
        onClose={() => setInspecting(null)}
        title={inspecting?.title ?? ""}
        description={
          inspecting
            ? `Raised by ${MODULE_NAME.get(inspecting.module) ?? "NUA"} · ${
                inspecting.kind === "ticket" ? "kitchen ticket" : "agent alert"
              }`
            : undefined
        }
      >
        {inspecting ? (
          <div className="space-y-4 text-[13px] leading-relaxed">
            <section>
              <h3 className="font-mono text-[10px] uppercase tracking-wider text-nua-muted">
                What it saw
              </h3>
              <p className="mt-1.5 text-nua-ink2">{inspecting.detail}</p>
            </section>
            <section>
              <h3 className="font-mono text-[10px] uppercase tracking-wider text-nua-muted">
                What approving does
              </h3>
              <p className="mt-1.5 text-nua-ink">{inspecting.effect}</p>
            </section>
            {inspecting.valueCents ? (
              <section>
                <h3 className="font-mono text-[10px] uppercase tracking-wider text-nua-muted">
                  Value at stake
                </h3>
                <p className="nua-nums mt-1.5 font-display text-xl font-bold text-nua-ink">
                  {formatAud(inspecting.valueCents)}
                </p>
              </section>
            ) : null}
            <section>
              <h3 className="font-mono text-[10px] uppercase tracking-wider text-nua-muted">
                In {mode.name} mode
              </h3>
              <p className="mt-1.5 text-nua-ink2">
                {mode.commitsWithoutHuman
                  ? `The agent commits this itself and logs its reasoning, reversible for ${mode.undoWindowSeconds} seconds.`
                  : mode.agentShare > 0
                    ? "The agent prepares this and holds it for one tap. Nothing is sent until you approve."
                    : "The agent will not act on this. It is shown to you and waits indefinitely."}
              </p>
            </section>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  act(inspecting, "approved");
                  setInspecting(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-nua-burgundy px-3 py-2 text-[13px] font-semibold text-white transition-opacity hover:opacity-90"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Approve
              </button>
              <button
                type="button"
                onClick={() => {
                  act(inspecting, "dismissed");
                  setInspecting(null);
                }}
                className="rounded-lg border border-nua-border px-3 py-2 text-[13px] text-nua-ink2 transition-colors hover:text-nua-ink"
              >
                Dismiss
              </button>
            </div>
          </div>
        ) : null}
      </Drawer>
    </>
  );
}

function PrepTimer({ seconds }: { seconds: number }) {
  const overdue = seconds < 0;
  const urgent = !overdue && seconds < 120;
  return (
    <span
      className={[
        "nua-nums inline-flex flex-shrink-0 items-center gap-1 rounded-md border px-1.5 py-0.5 font-mono text-[11px]",
        overdue
          ? "border-nua-error/50 text-nua-error"
          : urgent
            ? "border-nua-burgundy/40 text-nua-burgundy"
            : "border-nua-border text-nua-ink2",
      ].join(" ")}
    >
      <Timer className="h-2.5 w-2.5" aria-hidden="true" />
      <span className="sr-only">{overdue ? "Overdue by " : "Time remaining "}</span>
      {mmss(seconds)}
    </span>
  );
}

function StateBadge({
  state,
  undoSeconds,
}: {
  state: QueueState;
  undoSeconds: number | null;
}) {
  if (state === "approved") {
    return (
      <span className="rounded border border-nua-success/40 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-nua-success">
        Approved
      </span>
    );
  }
  if (state === "dismissed") {
    return (
      <span className="rounded border border-nua-border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-nua-muted">
        Dismissed
      </span>
    );
  }
  if (state === "auto") {
    return (
      <span className="rounded border border-nua-burgundy/50 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-nua-burgundy">
        Agent acted{undoSeconds ? ` · undo ${undoSeconds}s` : ""}
      </span>
    );
  }
  return null;
}
