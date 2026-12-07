"use client";

import { motion } from "framer-motion";
import { FlaskConical } from "lucide-react";
import { useSandbox } from "./SandboxProvider";
import { VERTICALS } from "@/data/verticals";
import { AUTONOMY } from "@/data/agent";
import { deriveMetrics } from "@/lib/metrics";

/**
 * Metrics and a worked example, both of which change with the two switches
 * above.
 *
 * The "handled for you" and "waiting on you" figures always sum to the same
 * total, so moving the autonomy slider visibly moves work from one column to
 * the other rather than conjuring new numbers.
 *
 * Everything here is simulated. The disclosure is part of the component, not a
 * footnote somewhere else on the page, because a dashboard of plausible
 * numbers with no provenance reads as a claim about real venues.
 */
export function LiveSnapshot() {
  const { vertical, autonomy } = useSandbox();
  const v = VERTICALS[vertical];
  const mode = AUTONOMY[autonomy];
  const metrics = deriveMetrics(vertical, autonomy);
  const steps = v.workflows[autonomy];

  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <div className="lg:col-span-3">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {metrics.map((m) => (
            <div
              key={m.id}
              className="rounded-xl border border-nua-border bg-nua-surface p-3.5"
            >
              <div className="font-mono text-[10px] uppercase tracking-wider text-nua-muted">
                {m.label}
              </div>
              {/*
                Keyed on the value so the number re-animates when it actually
                changes, and stays put when only its neighbours do.
              */}
              <motion.div
                key={m.value}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18 }}
                className="nua-nums mt-1.5 font-display text-2xl font-bold text-nua-ink"
              >
                {m.value}
              </motion.div>
              <div className="mt-0.5 text-[11px] leading-snug text-nua-muted">{m.note}</div>
            </div>
          ))}
        </div>

        <p className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-nua-muted">
          <FlaskConical className="mt-0.5 h-3 w-3 flex-shrink-0" aria-hidden="true" />
          <span>
            Simulated venue. These figures illustrate how the modes differ — they are not
            measurements from a live site, and no customer data is involved.
          </span>
        </p>
      </div>

      <div className="lg:col-span-2">
        <div className="h-full rounded-xl border border-nua-border bg-nua-surface p-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-nua-muted">
            {v.name} · {mode.name}
          </div>
          <p className="mt-2 text-[13px] leading-relaxed text-nua-ink2">{mode.description}</p>
          <ol className="mt-3 space-y-2">
            {steps.map((step, i) => (
              <li key={step} className="flex gap-2.5 text-[13px] leading-snug text-nua-ink">
                <span
                  className="mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full bg-nua-burgundyWash font-mono text-[9px] text-nua-burgundy"
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
