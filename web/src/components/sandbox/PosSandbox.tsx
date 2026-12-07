"use client";

import { useCallback, useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  Mic,
  Minus,
  Plus,
  Receipt,
  Trash2,
  Users,
} from "lucide-react";
import { useSandbox } from "./SandboxProvider";
import { AuditTrail } from "./AuditTrail";
import { VERTICALS } from "@/data/verticals";
import { AUTONOMY } from "@/data/agent";
import { computeTotals, formatAud, splitEvenly } from "@/lib/money";
import { parseCommand, type Command, type ParseContext } from "@/lib/voiceCommands";
import type { OrderLine } from "@/lib/types";

/**
 * Discount a staff member can apply unaided. Above this a human manager has to
 * agree — unless the agent is running autonomously, in which case it commits
 * inside its guardrails and logs the fact. This is what ties the autonomy
 * switch to the register rather than leaving it a label.
 */
const MANAGER_OVERRIDE_PCT = 20;

interface OrderState {
  lines: OrderLine[];
  discountPct: number;
}

const EMPTY: OrderState = { lines: [], discountPct: 0 };

export function PosSandbox() {
  const { vertical, autonomy, pushAudit } = useSandbox();
  const v = VERTICALS[vertical];
  const mode = AUTONOMY[autonomy];

  const firstUnit = v.units[0];
  const [unitId, setUnitId] = useState<string>(firstUnit ? firstUnit.id : "");
  const [orders, setOrders] = useState<Record<string, OrderState>>({});
  const [pending, setPending] = useState<{ unitId: string; pct: number } | null>(null);
  const [split, setSplit] = useState<{ ways: number; shares: number[] } | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [input, setInput] = useState("");

  const unit = v.units.find((u) => u.id === unitId) ?? firstUnit;
  const order = orders[unitId] ?? EMPTY;
  const totals = useMemo(
    () => computeTotals(order.lines, order.discountPct),
    [order.lines, order.discountPct]
  );

  const unitLabel = useCallback(
    (id: string) => {
      const u = v.units.find((x) => x.id === id);
      if (!u) return v.orderNoun;
      // "Bar 3" and "Chair 2" already read as names; a bare number needs the noun.
      return /^\d+$/.test(u.label) ? `${v.orderNoun} ${u.label}` : u.label;
    },
    [v]
  );

  const mutate = useCallback((id: string, fn: (o: OrderState) => OrderState) => {
    setOrders((prev) => ({ ...prev, [id]: fn(prev[id] ?? EMPTY) }));
    // Any change to the order invalidates a split that was already shown.
    setSplit(null);
  }, []);

  const addItem = useCallback(
    (itemId: string, qty: number, targetId: string, actor: "staff" | "voice") => {
      const item = v.catalogue.find((c) => c.id === itemId);
      if (!item) return;
      mutate(targetId, (o) => {
        const existing = o.lines.find((l) => l.itemId === itemId);
        const lines = existing
          ? o.lines.map((l) => (l.itemId === itemId ? { ...l, qty: l.qty + qty } : l))
          : [...o.lines, { itemId, name: item.name, unitPriceCents: item.priceCents, qty }];
        return { ...o, lines };
      });
      pushAudit({
        actor,
        message: `${qty}× ${item.name} to ${unitLabel(targetId)}`,
        deltaCents: item.priceCents * qty,
      });
    },
    [v.catalogue, mutate, pushAudit, unitLabel]
  );

  const applyDiscount = useCallback(
    (pct: number, targetId: string, actor: "staff" | "voice") => {
      const target = orders[targetId] ?? EMPTY;
      const value = computeTotals(target.lines, pct).discountCents;

      if (pct > MANAGER_OVERRIDE_PCT && !mode.commitsWithoutHuman) {
        setPending({ unitId: targetId, pct });
        pushAudit({
          actor,
          message: `${pct}% discount on ${unitLabel(targetId)} needs a manager — over the ${MANAGER_OVERRIDE_PCT}% ceiling`,
          pending: true,
        });
        setFeedback({
          ok: false,
          text: `${pct}% is above the ${MANAGER_OVERRIDE_PCT}% staff ceiling, so it is held for approval in ${mode.name} mode.`,
        });
        return;
      }

      mutate(targetId, (o) => ({ ...o, discountPct: pct }));
      pushAudit({
        actor,
        message:
          pct > MANAGER_OVERRIDE_PCT
            ? `${pct}% discount on ${unitLabel(targetId)}, committed inside agent guardrails`
            : `${pct}% discount on ${unitLabel(targetId)}`,
        deltaCents: value ? -value : undefined,
      });
      setFeedback({ ok: true, text: `${pct}% off ${unitLabel(targetId)}.` });
    },
    [orders, mode, mutate, pushAudit, unitLabel]
  );

  const approvePending = useCallback(() => {
    if (!pending) return;
    const target = orders[pending.unitId] ?? EMPTY;
    const value = computeTotals(target.lines, pending.pct).discountCents;
    mutate(pending.unitId, (o) => ({ ...o, discountPct: pending.pct }));
    pushAudit({
      actor: "staff",
      message: `Manager approved ${pending.pct}% on ${unitLabel(pending.unitId)}`,
      deltaCents: value ? -value : undefined,
    });
    setFeedback({ ok: true, text: `Approved — ${pending.pct}% off ${unitLabel(pending.unitId)}.` });
    setPending(null);
  }, [pending, orders, mutate, pushAudit, unitLabel]);

  const discardPending = useCallback(() => {
    if (!pending) return;
    pushAudit({ actor: "staff", message: `Declined ${pending.pct}% on ${unitLabel(pending.unitId)}` });
    setFeedback({ ok: true, text: "Held discount declined." });
    setPending(null);
  }, [pending, pushAudit, unitLabel]);

  const run = useCallback(
    (command: Command, actor: "staff" | "voice") => {
      const target = command.kind === "clearDiscount" || command.kind === "void" || command.kind === "split"
        ? unitId
        : (command.unitId ?? unitId);

      switch (command.kind) {
        case "discount":
          applyDiscount(command.pct, command.unitId ?? unitId, actor);
          return;
        case "clearDiscount": {
          mutate(target, (o) => ({ ...o, discountPct: 0 }));
          setPending(null);
          pushAudit({ actor, message: `Discount cleared on ${unitLabel(target)}` });
          setFeedback({ ok: true, text: `Discount cleared on ${unitLabel(target)}.` });
          return;
        }
        case "add":
          addItem(command.itemId, command.qty, command.unitId ?? unitId, actor);
          setFeedback({ ok: true, text: "Added to the order." });
          return;
        case "void": {
          const current = orders[target] ?? EMPTY;
          const last = current.lines[current.lines.length - 1];
          if (!last) {
            setFeedback({ ok: false, text: "Nothing on the order to void." });
            return;
          }
          mutate(target, (o) => ({ ...o, lines: o.lines.slice(0, -1) }));
          pushAudit({
            actor,
            message: `Voided 1× ${last.name} from ${unitLabel(target)}`,
            deltaCents: -last.unitPriceCents,
          });
          setFeedback({ ok: true, text: `Voided ${last.name}.` });
          return;
        }
        case "split": {
          const current = orders[target] ?? EMPTY;
          const t = computeTotals(current.lines, current.discountPct);
          if (t.totalCents === 0) {
            setFeedback({ ok: false, text: "Add something to the order before splitting it." });
            return;
          }
          const ways = command.ways ?? unit?.seats ?? 2;
          const shares = splitEvenly(t.totalCents, ways);
          setSplit({ ways, shares });
          pushAudit({
            actor,
            message: `${unitLabel(target)} split ${ways} ways at ${formatAud(shares[0] ?? 0)} each`,
          });
          setFeedback({ ok: true, text: `Split ${ways} ways.` });
          return;
        }
        case "send": {
          const current = orders[target] ?? EMPTY;
          if (current.lines.length === 0) {
            setFeedback({ ok: false, text: "Nothing to send yet." });
            return;
          }
          pushAudit({
            actor,
            message: `${unitLabel(target)} sent to the kitchen · ${current.lines.length} line${current.lines.length === 1 ? "" : "s"}`,
          });
          setFeedback({ ok: true, text: `${unitLabel(target)} away.` });
          return;
        }
      }
    },
    [unitId, unit, orders, applyDiscount, addItem, mutate, pushAudit, unitLabel]
  );

  const ctx: ParseContext = useMemo(
    () => ({ units: v.units, catalogue: v.catalogue, orderNoun: v.orderNoun }),
    [v]
  );

  const submitVoice = useCallback(
    (raw: string) => {
      const result = parseCommand(raw, ctx);
      if (!result.ok) {
        setFeedback({ ok: false, text: result.reason });
        return;
      }
      run(result.command, "voice");
      setInput("");
    },
    [ctx, run]
  );

  // Quick commands, written in this vertical's own vocabulary.
  const quick = useMemo(() => {
    const label = unit ? (/^\d+$/.test(unit.label) ? `${v.orderNoun} ${unit.label}` : unit.label) : v.orderNoun;
    const cheapest = [...v.catalogue].sort((a, b) => a.priceCents - b.priceCents)[0];
    return [
      `Apply 10% discount to ${label}`,
      "Split bill evenly",
      cheapest ? `Add ${cheapest.name}` : "Void last item",
      `Apply 25% discount to ${label}`,
    ];
  }, [unit, v]);

  return (
    <div className="grid gap-4 lg:grid-cols-5">
      {/* Catalogue and order */}
      <div className="lg:col-span-3 space-y-4">
        {/* Unit picker */}
        <div>
          <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-nua-muted">
            {v.orderNounPlural}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {v.units.map((u) => {
              const active = u.id === unitId;
              const count = (orders[u.id] ?? EMPTY).lines.reduce((s, l) => s + l.qty, 0);
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    setUnitId(u.id);
                    setSplit(null);
                  }}
                  aria-pressed={active}
                  className={[
                    "rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                    active
                      ? "border-nua-burgundy/50 bg-nua-burgundyWash text-nua-ink"
                      : "border-nua-border bg-nua-bgAlt text-nua-ink2 hover:border-nua-borderStrong hover:text-nua-ink",
                  ].join(" ")}
                >
                  {/^\d+$/.test(u.label) ? `${v.orderNoun} ${u.label}` : u.label}
                  {u.seats ? (
                    <span className="ml-1.5 inline-flex items-center gap-0.5 text-nua-muted">
                      <Users className="h-2.5 w-2.5" aria-hidden="true" />
                      {u.seats}
                    </span>
                  ) : null}
                  {count > 0 ? (
                    <span className="nua-nums ml-1.5 rounded bg-nua-burgundyWash px-1 font-mono text-[10px] text-nua-burgundy">
                      {count}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {/* Catalogue */}
        <div>
          <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-nua-muted">
            Tap to ring up
          </div>
          <div className="grid gap-1.5 sm:grid-cols-2" data-testid="catalogue">
            {v.catalogue.map((item) => (
              <button
                key={item.id}
                type="button"
                data-testid={`catalogue-${item.id}`}
                onClick={() => addItem(item.id, 1, unitId, "staff")}
                className="group flex items-center justify-between gap-3 rounded-lg border border-nua-border bg-nua-bgAlt px-3 py-2.5 text-left transition-colors hover:border-nua-burgundy/50 hover:bg-nua-burgundyWash"
              >
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-medium text-nua-ink">
                    {item.name}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-nua-muted">
                    {item.group}
                  </span>
                </span>
                <span className="nua-nums flex items-center gap-1.5 font-mono text-[12px] text-nua-ink2">
                  {formatAud(item.priceCents)}
                  <Plus
                    className="h-3 w-3 text-nua-muted transition-colors group-hover:text-nua-burgundy"
                    aria-hidden="true"
                  />
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Voice POS */}
        <div className="rounded-xl border border-nua-border bg-nua-surface p-3.5">
          <div className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-nua-muted">
            <Mic className="h-3 w-3" aria-hidden="true" />
            Voice POS
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitVoice(input);
            }}
          >
            <label htmlFor="voice-input" className="sr-only">
              Voice POS command
            </label>
            <div className="flex gap-2">
              <input
                id="voice-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Apply 10% discount to ${unit ? (/^\d+$/.test(unit.label) ? `${v.orderNoun} ${unit.label}` : unit.label) : v.orderNoun}`}
                className="min-w-0 flex-1 rounded-lg border border-nua-borderControl bg-nua-surface px-3 py-2 text-[13px] text-nua-ink placeholder:text-nua-muted"
              />
              <button
                type="submit"
                className="rounded-lg bg-nua-burgundy px-3.5 py-2 text-[13px] font-semibold text-white transition-opacity hover:opacity-90"
              >
                Run
              </button>
            </div>
          </form>

          <div className="mt-2 flex flex-wrap gap-1.5">
            {quick.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => submitVoice(q)}
                className="rounded-full border border-nua-border px-2.5 py-1 text-[11px] text-nua-ink2 transition-colors hover:border-nua-burgundy/40 hover:text-nua-ink"
              >
                {q}
              </button>
            ))}
          </div>

          {/*
            Assertive: this is the direct answer to something the visitor just
            submitted, including the reason a command was refused.
          */}
          <div aria-live="assertive" className="min-h-[1.25rem]">
            {feedback ? (
              <p
                className={`mt-2 text-[12px] leading-snug ${
                  feedback.ok ? "text-nua-success" : "text-nua-burgundy"
                }`}
              >
                {feedback.text}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      {/* Order summary */}
      <div className="lg:col-span-2 space-y-4">
        <div className="rounded-xl border border-nua-border bg-nua-surface">
          <div className="flex items-center gap-2 border-b border-nua-border px-3.5 py-2.5 font-mono text-[10px] uppercase tracking-wider text-nua-muted">
            <Receipt className="h-3 w-3" aria-hidden="true" />
            {unit ? (/^\d+$/.test(unit.label) ? `${v.orderNoun} ${unit.label}` : unit.label) : v.orderNoun}
          </div>

          <div className="p-3.5">
            {order.lines.length === 0 ? (
              <p className="text-[12px] text-nua-muted">Nothing on this order yet.</p>
            ) : (
              <ul className="space-y-1.5">
                {order.lines.map((l) => (
                  <li key={l.itemId} className="flex items-center gap-2 text-[13px]">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Remove one ${l.name}`}
                        onClick={() =>
                          mutate(unitId, (o) => ({
                            ...o,
                            lines: o.lines
                              .map((x) => (x.itemId === l.itemId ? { ...x, qty: x.qty - 1 } : x))
                              .filter((x) => x.qty > 0),
                          }))
                        }
                        className="rounded border border-nua-border p-0.5 text-nua-muted transition-colors hover:text-nua-ink"
                      >
                        <Minus className="h-2.5 w-2.5" aria-hidden="true" />
                      </button>
                      <span className="nua-nums w-5 text-center font-mono text-[11px] text-nua-ink2">
                        {l.qty}
                      </span>
                      <button
                        type="button"
                        aria-label={`Add one ${l.name}`}
                        onClick={() => addItem(l.itemId, 1, unitId, "staff")}
                        className="rounded border border-nua-border p-0.5 text-nua-muted transition-colors hover:text-nua-ink"
                      >
                        <Plus className="h-2.5 w-2.5" aria-hidden="true" />
                      </button>
                    </div>
                    <span className="min-w-0 flex-1 truncate text-nua-ink">{l.name}</span>
                    <span className="nua-nums font-mono text-[12px] text-nua-ink2">
                      {formatAud(l.unitPriceCents * l.qty)}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {/* Totals. GST is derived from the inclusive total, per the ATO's divide-by-eleven rule. */}
            <dl className="mt-3 space-y-1 border-t border-nua-border pt-3 text-[12px]">
              {order.discountPct > 0 ? (
                <>
                  <div className="flex justify-between text-nua-muted">
                    <dt>Gross</dt>
                    <dd className="nua-nums font-mono">{formatAud(totals.grossCents)}</dd>
                  </div>
                  <div className="flex justify-between text-nua-success">
                    <dt>Discount {order.discountPct}%</dt>
                    <dd className="nua-nums font-mono">−{formatAud(totals.discountCents)}</dd>
                  </div>
                </>
              ) : null}
              <div className="flex justify-between text-nua-ink2">
                <dt>Subtotal (ex GST)</dt>
                <dd className="nua-nums font-mono" data-testid="subtotal">{formatAud(totals.subtotalCents)}</dd>
              </div>
              <div className="flex justify-between text-nua-ink2">
                <dt>GST 10%</dt>
                <dd className="nua-nums font-mono" data-testid="gst">{formatAud(totals.gstCents)}</dd>
              </div>
              <div className="flex justify-between border-t border-nua-border pt-1.5 font-display text-base font-bold text-nua-ink">
                <dt>Total</dt>
                <dd className="nua-nums" data-testid="total">{formatAud(totals.totalCents)}</dd>
              </div>
            </dl>

            {split ? (
              <div className="mt-3 rounded-lg border border-nua-border bg-nua-bgAlt p-2.5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-nua-muted">
                  Split {split.ways} ways
                </div>
                <div className="mt-1 flex flex-wrap gap-1">
                  {split.shares.map((s, i) => (
                    <span
                      key={`${i}-${s}`}
                      className="nua-nums rounded border border-nua-border px-1.5 py-0.5 font-mono text-[11px] text-nua-ink"
                    >
                      {formatAud(s)}
                    </span>
                  ))}
                </div>
                <p className="mt-1.5 text-[10px] text-nua-muted">
                  Shares sum to exactly {formatAud(split.shares.reduce((a, b) => a + b, 0))} — odd
                  cents go to the earliest shares rather than being lost.
                </p>
              </div>
            ) : null}

            {order.lines.length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  setOrders((prev) => ({ ...prev, [unitId]: EMPTY }));
                  setSplit(null);
                  setPending(null);
                  pushAudit({ actor: "staff", message: `${unitLabel(unitId)} cleared` });
                }}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-nua-border px-2.5 py-1.5 text-[11px] text-nua-ink2 transition-colors hover:border-nua-error/50 hover:text-nua-error"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
                Clear order
              </button>
            ) : null}
          </div>
        </div>

        {/* A discount waiting on a human, which only happens outside Autonomous mode. */}
        {pending ? (
          <div className="rounded-xl border border-nua-burgundy/40 bg-nua-burgundyWash p-3.5">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-nua-burgundy">
              <AlertTriangle className="h-3 w-3" aria-hidden="true" />
              Approval required
            </div>
            <p className="mt-1.5 text-[12px] leading-snug text-nua-ink2">
              {pending.pct}% on {unitLabel(pending.unitId)} is over the {MANAGER_OVERRIDE_PCT}% staff
              ceiling. In {mode.name} mode it waits for a manager.
            </p>
            <div className="mt-2.5 flex gap-2">
              <button
                type="button"
                onClick={approvePending}
                className="inline-flex items-center gap-1.5 rounded-lg bg-nua-burgundy px-2.5 py-1.5 text-[12px] font-semibold text-white transition-opacity hover:opacity-90"
              >
                <Check className="h-3 w-3" aria-hidden="true" />
                Approve
              </button>
              <button
                type="button"
                onClick={discardPending}
                className="rounded-lg border border-nua-border px-2.5 py-1.5 text-[12px] text-nua-ink2 transition-colors hover:text-nua-ink"
              >
                Decline
              </button>
            </div>
          </div>
        ) : null}

        <div className="min-h-[12rem]">
          <AuditTrail />
        </div>
      </div>
    </div>
  );
}
