import type { LifetimeOffer, Plan } from "@/lib/types";

/**
 * Pricing, matching production exactly.
 *
 * All figures are AUD and GST-exclusive — monthly plans are quoted per venue
 * per month, the Lifetime offer is a single payment. These are the live prices
 * as repriced in October 2026; the earlier $79/$149/$199 set is superseded and
 * must not reappear here, or the sandbox would quote a different number from
 * the pricing page.
 */
export const PLANS: readonly Plan[] = [
  {
    id: "starter",
    name: "Starter",
    priceMonthly: 99,
    tagline: "A single venue, switching intelligence on for the first time.",
    venueCeiling: 1,
    features: [
      "Checkout / POS, Reservations & Floor, Kitchen Display",
      "Voice POS",
      "NUA Agent — Suggest mode",
      "Loyalty Engine with wallet-pass tiers",
      "Core analytics",
      "1 location, up to 5 users",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    priceMonthly: 199,
    tagline: "Multi-venue operators running on forecasts instead of memory.",
    venueCeiling: 10,
    features: [
      "Everything in Starter",
      "NUA Agent — full autonomous mode with guardrails",
      "Smart Pantry Inventory with invoice import",
      "Staff & Rostering with labour-cost forecasting",
      "Marketing automation and winback segments",
      "Portfolio benchmarking across your own venues",
      "Up to 10 locations, up to 40 users",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    priceMonthly: 299,
    tagline: "Groups, franchises and chains with venues that differ.",
    venueCeiling: null,
    features: [
      "Everything in Growth",
      "Multi-location orchestration",
      "Franchise dashboards and role-based access control",
      "Franchise white-label mode",
      "Custom integrations and API access",
      "Unlimited locations and users",
      "Dedicated CSM",
    ],
  },
];

export const LIFETIME: LifetimeOffer = {
  priceOneTime: 4500,
  promo: {
    priceOneTime: 3999,
    // Explicit +11:00 (Melbourne, AEDT). A bare "2026-12-31" parses as UTC
    // midnight, which would end the offer at 11am on the 31st for a customer
    // in Victoria — the hours someone reading "until 31 December" is most
    // likely to act on it.
    endsAt: "2026-12-31T23:59:59.999+11:00",
    label: "Until 31 December",
  },
  includesPlanId: "growth",
  venueCeiling: 10,
  features: [
    "All Growth features, forever",
    "Up to 10 locations",
    "Lifetime free updates",
    "Priority onboarding",
    "Founding-member badge",
  ],
};

/** Included in every plan, stated up front because operators ask. */
export const INCLUDED_EVERYWHERE = ["NUA Agent", "Voice POS", "Loyalty Engine"] as const;

export interface LifetimePricing {
  /** What a buyer pays today. */
  price: number;
  /** The standard price, for the struck-through comparison. */
  standard: number;
  isPromo: boolean;
  label: string | null;
  savings: number;
}

/**
 * The Lifetime price as it stands at `now`.
 *
 * `now` is a parameter so this is testable and so a caller can ask what the
 * price will be on a given date. A malformed or missing promo resolves to the
 * standard price rather than throwing or running the offer forever: showing
 * the higher price is the safe failure when the configuration cannot be
 * trusted.
 */
export function getLifetimePricing(now: Date = new Date()): LifetimePricing {
  const standard = LIFETIME.priceOneTime;
  const promo = LIFETIME.promo;
  if (!promo || !(promo.priceOneTime > 0) || !promo.endsAt) {
    return { price: standard, standard, isPromo: false, label: null, savings: 0 };
  }
  const endsAt = new Date(promo.endsAt);
  const active = !Number.isNaN(endsAt.getTime()) && now.getTime() <= endsAt.getTime();
  return {
    price: active ? promo.priceOneTime : standard,
    standard,
    isPromo: active,
    label: active ? promo.label : null,
    savings: active ? standard - promo.priceOneTime : 0,
  };
}

/**
 * The plan we would actually recommend at a given venue count.
 *
 * Deliberately not "whichever is cheapest": Starter only covers one location
 * and Growth stops at ten, so beyond those ceilings the cheaper plan is not an
 * option at all rather than merely worse value.
 */
export function recommendPlan(venues: number): Plan["id"] {
  if (venues <= 1) return "starter";
  if (venues <= 10) return "growth";
  return "enterprise";
}

export function monthlyCost(plan: Plan, venues: number): number {
  return plan.priceMonthly * venues;
}

/** Whether a plan can serve this many venues at all. */
export function planFitsVenues(plan: Plan, venues: number): boolean {
  return plan.venueCeiling === null || venues <= plan.venueCeiling;
}
