/** Shared vocabulary for the sandbox. */

export type VerticalId = "hospitality" | "retail" | "services";

/**
 * NUA Agent autonomy. The ordering is meaningful — each mode grants strictly
 * more latitude than the one before it — so `AUTONOMY_ORDER` in data/agent.ts
 * can rely on it for the switcher's layout.
 */
export type AutonomyId = "suggest" | "approval" | "autonomous";

export type ModuleId =
  | "agent"
  | "voice"
  | "checkout"
  | "reservations"
  | "kds"
  | "pantry"
  | "loyalty"
  | "staff"
  | "analytics";

export interface NuaModule {
  id: ModuleId;
  name: string;
  blurb: string;
  /** Verticals where this module is the headline draw, used for emphasis only. */
  highlightIn: readonly VerticalId[];
}

/** A sellable line item in the register catalogue. Prices are GST-inclusive. */
export interface CatalogueItem {
  id: string;
  name: string;
  /** GST-inclusive price, in cents. */
  priceCents: number;
  group: string;
}

/** A table, basket or appointment, depending on vertical. */
export interface OrderUnit {
  id: string;
  /** Short label as staff would say it aloud: "7", "Chair 2". */
  label: string;
  seats?: number;
}

export interface OrderLine {
  itemId: string;
  name: string;
  unitPriceCents: number;
  qty: number;
}

/** How a discount ended up on an order. */
export type DiscountSource = "voice" | "manual";

export interface Discount {
  pct: number;
  source: DiscountSource;
}

export type AuditActor = "voice" | "agent" | "staff" | "system";

export interface AuditEntry {
  id: string;
  /** Milliseconds since epoch, set when the entry is appended. */
  at: number;
  actor: AuditActor;
  /** One line, past tense, describing what changed. */
  message: string;
  /** Present when the entry records a monetary effect. */
  deltaCents?: number;
  /** Set when the action was held for a human rather than committed. */
  pending?: boolean;
}

export type QueueKind = "ticket" | "alert";

export type QueueState = "open" | "approved" | "dismissed" | "auto";

export interface QueueCard {
  id: string;
  kind: QueueKind;
  title: string;
  detail: string;
  /** Which module raised it, for the provenance line. */
  module: ModuleId;
  /** Prep countdown in seconds. Tickets only. */
  prepSeconds?: number;
  /** What approving it would do, in plain words. */
  effect: string;
  /** Rough monetary effect of approving, in cents. Alerts only. */
  valueCents?: number;
  verticals: readonly VerticalId[];
}

export interface Metric {
  id: string;
  label: string;
  /** Rendered value, already formatted. */
  value: string;
  /** Short note on provenance or movement. */
  note: string;
}

export interface Plan {
  id: "starter" | "growth" | "enterprise";
  name: string;
  /** AUD per venue per month, GST exclusive. */
  priceMonthly: number;
  tagline: string;
  venueCeiling: number | null;
  features: readonly string[];
}

export interface LifetimeOffer {
  /** AUD one-time, GST exclusive. */
  priceOneTime: number;
  promo: {
    priceOneTime: number;
    /** ISO 8601 with an explicit offset — never a bare date. */
    endsAt: string;
    label: string;
  } | null;
  includesPlanId: Plan["id"];
  venueCeiling: number;
  features: readonly string[];
}
