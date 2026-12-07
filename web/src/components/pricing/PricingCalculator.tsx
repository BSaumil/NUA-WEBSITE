"use client";

import { useCallback, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check, Infinity as InfinityIcon, Minus, Plus, Sparkles } from "lucide-react";
import { DemoDrawer } from "./DemoDrawer";
import {
  INCLUDED_EVERYWHERE,
  LIFETIME,
  PLANS,
  getLifetimePricing,
  monthlyCost,
  planFitsVenues,
  recommendPlan,
} from "@/data/plans";
import { BRAND } from "@/data/brand";
import { formatAudWhole } from "@/lib/money";

const MAX_VENUES = 60;

/** GST-inclusive equivalent, for buyers who think in what leaves the account. */
function incGst(dollars: number): number {
  return Math.round(dollars * 1.1);
}

export function PricingCalculator() {
  const [venues, setVenues] = useState(1);
  const [drawer, setDrawer] = useState<{ intent: "demo" | "trial"; planLabel: string } | null>(null);

  // Resolved once per render rather than per card, so every figure on the page
  // agrees even if the promo lapses mid-session.
  const lifetime = useMemo(() => getLifetimePricing(), []);
  const recommended = recommendPlan(venues);

  const clamp = useCallback((n: number) => Math.min(MAX_VENUES, Math.max(1, n)), []);

  return (
    <>
      <div className="space-y-5">
        {/* Venue count */}
        <div className="rounded-2xl border border-nua-border bg-nua-bgAlt p-4 sm:p-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <label
                htmlFor="venues"
                className="font-mono text-[10px] uppercase tracking-[0.18em] text-nua-muted"
              >
                How many venues
              </label>
              <div className="mt-1.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setVenues((v) => clamp(v - 1))}
                  aria-label="One fewer venue"
                  disabled={venues <= 1}
                  className="rounded-lg border border-nua-border p-1.5 text-nua-ink2 transition-colors hover:border-nua-borderStrong hover:text-nua-ink disabled:opacity-40"
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="nua-nums w-14 text-center font-display text-3xl font-bold text-nua-ink">
                  {venues}
                </span>
                <button
                  type="button"
                  onClick={() => setVenues((v) => clamp(v + 1))}
                  aria-label="One more venue"
                  disabled={venues >= MAX_VENUES}
                  className="rounded-lg border border-nua-border p-1.5 text-nua-ink2 transition-colors hover:border-nua-borderStrong hover:text-nua-ink disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <p className="max-w-xs text-[12px] leading-relaxed text-nua-muted">
              {INCLUDED_EVERYWHERE.join(", ")} are in every plan, with a {BRAND.trialDays}-day free
              trial. Prices are AUD per venue per month, excluding GST.
            </p>
          </div>

          <input
            id="venues"
            type="range"
            min={1}
            max={MAX_VENUES}
            value={venues}
            onChange={(e) => setVenues(clamp(Number(e.target.value)))}
            className="mt-4 w-full accent-nua-burgundy"
          />
          <div className="mt-1 flex justify-between font-mono text-[10px] text-nua-muted">
            <span>1</span>
            <span>{MAX_VENUES}+</span>
          </div>
        </div>

        {/* Plans */}
        <div className="grid gap-3 lg:grid-cols-3">
          {PLANS.map((plan) => {
            const fits = planFitsVenues(plan, venues);
            const isPick = plan.id === recommended;
            const total = monthlyCost(plan, venues);
            return (
              <motion.div
                key={plan.id}
                layout
                className={[
                  "relative flex flex-col rounded-2xl border p-4 transition-colors",
                  isPick
                    ? "border-nua-burgundy/50 bg-nua-burgundyWash"
                    : fits
                      ? "border-nua-border bg-nua-bgAlt"
                      : "border-nua-border bg-nua-bgAlt",
                ].join(" ")}
              >
                {isPick ? (
                  <span className="absolute -top-2.5 left-4 rounded-full bg-nua-burgundy px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-white">
                    Fits {venues} {venues === 1 ? "venue" : "venues"}
                  </span>
                ) : null}

                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-nua-ink">{plan.name}</h3>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-nua-muted">
                    {plan.venueCeiling === null
                      ? "unlimited"
                      : `up to ${plan.venueCeiling}`}
                  </span>
                </div>
                <p className="mt-1 text-[12px] leading-snug text-nua-ink2">{plan.tagline}</p>

                <div className="mt-3">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-mono text-[11px] text-nua-muted">AUD</span>
                    <span className="nua-nums font-display text-3xl font-bold text-nua-ink">
                      {formatAudWhole(plan.priceMonthly)}
                    </span>
                    <span className="text-[12px] text-nua-muted">+ GST / venue / mo</span>
                  </div>
                  <motion.div
                    key={total}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="nua-nums mt-1 font-mono text-[11px] text-nua-ink2"
                  >
                    {venues === 1
                      ? `≈ ${formatAudWhole(incGst(plan.priceMonthly))} inc GST`
                      : `${formatAudWhole(total)} + GST for ${venues} venues · ≈ ${formatAudWhole(incGst(total))} inc GST`}
                  </motion.div>
                </div>

                <ul className="mt-3 flex-1 space-y-1.5">
                  {plan.features.map((f) => (
                    <li key={f} className="flex gap-2 text-[12px] leading-snug text-nua-ink2">
                      <Check
                        className="mt-0.5 h-3 w-3 flex-shrink-0 text-nua-success"
                        aria-hidden="true"
                      />
                      {f}
                    </li>
                  ))}
                </ul>

                {!fits ? (
                  <p className="mt-3 rounded-lg border border-nua-burgundy/40 bg-nua-burgundyWash px-2.5 py-1.5 text-[11px] leading-snug text-nua-burgundy">
                    {plan.name} covers{" "}
                    {plan.venueCeiling === 1 ? "a single venue" : `up to ${plan.venueCeiling} venues`}
                    , so it is not an option at {venues}.
                  </p>
                ) : null}

                <button
                  type="button"
                  onClick={() =>
                    setDrawer({ intent: isPick ? "trial" : "demo", planLabel: `${plan.name} plan` })
                  }
                  className={[
                    "mt-3 inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold transition-opacity hover:opacity-90",
                    isPick
                      ? "bg-nua-burgundy text-white"
                      : "border border-nua-borderStrong text-nua-ink",
                  ].join(" ")}
                >
                  {isPick ? `Start ${BRAND.trialDays}-day trial` : "Book a demo"}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </motion.div>
            );
          })}
        </div>

        {/* Lifetime */}
        <div className="rounded-2xl border border-nua-burgundy/40 bg-nua-burgundyWash p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div className="min-w-0 max-w-xl">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-nua-burgundy">
                <InfinityIcon className="h-3 w-3" aria-hidden="true" />
                Lifetime · one-time
              </div>
              <h3 className="mt-1.5 font-display text-xl font-bold text-nua-ink">
                One payment, then nothing monthly.
              </h3>
              <p className="mt-1.5 text-[12px] leading-relaxed text-nua-ink2">
                Everything in {LIFETIME.includesPlanId === "growth" ? "Growth" : LIFETIME.includesPlanId},
                for up to {LIFETIME.venueCeiling} locations, with free updates going forward.
              </p>
              <ul className="mt-2.5 grid gap-1 sm:grid-cols-2">
                {LIFETIME.features.map((f) => (
                  <li key={f} className="flex gap-2 text-[12px] text-nua-ink2">
                    <Check className="mt-0.5 h-3 w-3 flex-shrink-0 text-nua-burgundy" aria-hidden="true" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex-shrink-0">
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-[11px] text-nua-muted">AUD</span>
                <span className="nua-nums font-display text-4xl font-bold text-nua-ink">
                  {formatAudWhole(lifetime.price)}
                </span>
                {lifetime.isPromo ? (
                  <span className="font-display text-xl font-bold text-nua-muted">
                    <s aria-hidden="true">{formatAudWhole(lifetime.standard)}</s>
                    <span className="sr-only">
                      reduced from {formatAudWhole(lifetime.standard)} AUD plus GST
                    </span>
                  </span>
                ) : null}
              </div>
              <div className="mt-0.5 font-mono text-[11px] uppercase tracking-wider text-nua-muted">
                + GST · paid once
              </div>

              {lifetime.isPromo ? (
                <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-nua-burgundy/40 bg-nua-burgundyWash px-2.5 py-1">
                  <Sparkles className="h-3 w-3 text-nua-burgundy" aria-hidden="true" />
                  <span className="font-mono text-[10px] uppercase tracking-wider text-nua-burgundy">
                    {lifetime.label} · save {formatAudWhole(lifetime.savings)} + GST
                  </span>
                </div>
              ) : null}

              {/* Break-even against the plan it includes, at the current venue count. */}
              <LifetimeBreakEven priceNow={lifetime.price} venues={venues} />

              <button
                type="button"
                onClick={() => setDrawer({ intent: "demo", planLabel: "Lifetime" })}
                className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-nua-burgundy px-4 py-2 text-[13px] font-semibold text-white transition-opacity hover:opacity-90"
              >
                Talk to us about Lifetime
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {venues > LIFETIME.venueCeiling ? (
            <p className="mt-3 rounded-lg border border-nua-burgundy/40 bg-nua-burgundyWash px-2.5 py-1.5 text-[11px] text-nua-burgundy">
              Lifetime covers up to {LIFETIME.venueCeiling} locations, so at {venues} venues
              Enterprise is the fit.
            </p>
          ) : null}
        </div>
      </div>

      <DemoDrawer
        open={drawer !== null}
        onClose={() => setDrawer(null)}
        intent={drawer?.intent ?? "demo"}
        planLabel={drawer?.planLabel ?? "NUA"}
        venues={venues}
      />
    </>
  );
}

function LifetimeBreakEven({ priceNow, venues }: { priceNow: number; venues: number }) {
  const growth = PLANS.find((p) => p.id === LIFETIME.includesPlanId);
  if (!growth) return null;

  const covered = Math.min(venues, LIFETIME.venueCeiling);
  const perMonth = growth.priceMonthly * covered;
  if (perMonth <= 0) return null;

  const months = Math.round(priceNow / perMonth);
  return (
    <p className="nua-nums mt-2 font-mono text-[11px] leading-relaxed text-nua-ink2">
      ≈ {months} month{months === 1 ? "" : "s"} of {growth.name} at {covered}{" "}
      {covered === 1 ? "venue" : "venues"}
    </p>
  );
}
