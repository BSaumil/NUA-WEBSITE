/**
 * Money for an Australian register.
 *
 * Everything is integer cents. A till that computes in floats accumulates
 * drift — 0.1 + 0.2 is not 0.3 — and a demo register that cannot add up is
 * worse than no register at all.
 *
 * Catalogue prices are GST-inclusive, which is how menu and shelf prices are
 * displayed in Australia. The ex-GST subtotal is therefore derived from the
 * total, not the other way round: the ATO's rule for a 10% GST is that the tax
 * contained in a GST-inclusive amount is that amount divided by eleven.
 */

export const GST_RATE = 0.1;

/** The GST contained within a GST-inclusive amount. */
export function gstFromInclusive(inclusiveCents: number): number {
  return Math.round(inclusiveCents / 11);
}

export interface OrderTotals {
  /** Sum of lines before any discount, GST-inclusive. */
  grossCents: number;
  /** Amount taken off by discounts, GST-inclusive. */
  discountCents: number;
  /** Ex-GST subtotal, derived from the discounted total. */
  subtotalCents: number;
  /** GST contained in the discounted total. */
  gstCents: number;
  /** What the guest pays. */
  totalCents: number;
}

/**
 * `discountPct` is applied to the GST-inclusive gross, because that is the
 * number on the menu and so the number a guest expects "10% off" to apply to.
 */
export function computeTotals(
  lines: readonly { unitPriceCents: number; qty: number }[],
  discountPct: number
): OrderTotals {
  const grossCents = lines.reduce((sum, l) => sum + l.unitPriceCents * l.qty, 0);
  const pct = clampPct(discountPct);
  const discountCents = Math.round((grossCents * pct) / 100);
  const totalCents = grossCents - discountCents;
  const gstCents = gstFromInclusive(totalCents);
  return {
    grossCents,
    discountCents,
    subtotalCents: totalCents - gstCents,
    gstCents,
    totalCents,
  };
}

export function clampPct(pct: number): number {
  if (!Number.isFinite(pct)) return 0;
  return Math.min(100, Math.max(0, pct));
}

/**
 * Splits an amount into `ways` parts that sum back to exactly the original.
 *
 * Naive division drops cents: $10.00 three ways is 333 + 333 + 333 = $9.99, and
 * the till is 1c short. The remainder is spread one cent at a time across the
 * earliest shares, which is what a human would do with coins.
 */
export function splitEvenly(totalCents: number, ways: number): number[] {
  if (!Number.isInteger(ways) || ways < 1) return [totalCents];
  const base = Math.floor(totalCents / ways);
  let remainder = totalCents - base * ways;
  const shares: number[] = [];
  for (let i = 0; i < ways; i += 1) {
    const extra = remainder > 0 ? 1 : 0;
    remainder -= extra;
    shares.push(base + extra);
  }
  return shares;
}

const aud = new Intl.NumberFormat("en-AU", {
  style: "currency",
  currency: "AUD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatAud(cents: number): string {
  return aud.format(cents / 100);
}

/** Whole-dollar form for plan prices, which are never fractional. */
export function formatAudWhole(dollars: number): string {
  return new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(dollars);
}
