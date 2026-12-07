import type { AutonomyId, CatalogueItem, OrderUnit, VerticalId } from "@/lib/types";

export interface VerticalBaseline {
  /** Routine decisions a venue of this type throws up in a trading day. */
  dailyDecisions: number;
  /** Two figures that do not move with autonomy mode. */
  staticMetrics: readonly { id: string; label: string; value: string; note: string }[];
}

export interface Vertical {
  id: VerticalId;
  name: string;
  blurb: string;
  /** What an order is called here. Drives the register panel and voice copy. */
  orderNoun: string;
  /** Plural, for headings. */
  orderNounPlural: string;
  units: readonly OrderUnit[];
  catalogue: readonly CatalogueItem[];
  /** Three-step worked example, which changes with autonomy mode. */
  workflows: Record<AutonomyId, readonly string[]>;
  baseline: VerticalBaseline;
}

export const VERTICAL_ORDER: readonly VerticalId[] = ["hospitality", "retail", "services"];

export const VERTICALS: Record<VerticalId, Vertical> = {
  hospitality: {
    id: "hospitality",
    name: "Hospitality",
    blurb: "Restaurants, cafés, bars and hotel venues, where the floor and the kitchen have to agree.",
    orderNoun: "Table",
    orderNounPlural: "Tables",
    units: [
      { id: "t2", label: "2", seats: 2 },
      { id: "t5", label: "5", seats: 4 },
      { id: "t7", label: "7", seats: 6 },
      { id: "t9", label: "9", seats: 2 },
      { id: "t12", label: "12", seats: 8 },
      { id: "bar3", label: "Bar 3", seats: 1 },
    ],
    catalogue: [
      { id: "h1", name: "Sourdough & cultured butter", priceCents: 1200, group: "Kitchen" },
      { id: "h2", name: "Kingfish crudo", priceCents: 2800, group: "Kitchen" },
      { id: "h3", name: "Dry-aged sirloin", priceCents: 5600, group: "Kitchen" },
      { id: "h4", name: "Charred broccolini", priceCents: 1400, group: "Kitchen" },
      { id: "h5", name: "Negroni", priceCents: 2200, group: "Bar" },
      { id: "h6", name: "Yarra Valley pinot, glass", priceCents: 1800, group: "Bar" },
    ],
    workflows: {
      suggest: [
        "A Friday booking spike lands in Reservations & Floor.",
        "NUA Agent flags that Saturday prep is short on sirloin and drafts nothing — it waits.",
        "Your head chef reads the suggestion at close and orders by hand.",
      ],
      approval: [
        "A Friday booking spike lands in Reservations & Floor.",
        "The agent drafts the sirloin reorder against your supplier's cut-off and holds it.",
        "Your chef approves it in one tap on the way out; Smart Pantry updates stock on delivery.",
      ],
      autonomous: [
        "A Friday booking spike lands in Reservations & Floor.",
        "The agent places the sirloin reorder inside its guardrails and logs the forecast it used.",
        "Your chef sees it already done, with 30 seconds to undo and a permanent audit entry.",
      ],
    },
    baseline: {
      dailyDecisions: 38,
      staticMetrics: [
        { id: "covers", label: "Covers tonight", value: "142", note: "68 seated, 74 booked" },
        { id: "ticket", label: "Median ticket time", value: "11m 20s", note: "across three stations" },
      ],
    },
  },

  retail: {
    id: "retail",
    name: "Retail",
    blurb: "Boutiques and specialty stores, where stock on the shelf and stock in the system have to match.",
    orderNoun: "Basket",
    orderNounPlural: "Baskets",
    units: [
      { id: "r1", label: "1" },
      { id: "r2", label: "2" },
      { id: "r3", label: "3" },
      { id: "click1", label: "Click & collect 1" },
      { id: "click2", label: "Click & collect 2" },
      { id: "hold", label: "Hold" },
    ],
    catalogue: [
      { id: "r_a", name: "Merino crew, charcoal", priceCents: 14900, group: "Apparel" },
      { id: "r_b", name: "Linen shirt, oat", priceCents: 11900, group: "Apparel" },
      { id: "r_c", name: "Leather belt, tan", priceCents: 7900, group: "Accessories" },
      { id: "r_d", name: "Canvas tote", priceCents: 4500, group: "Accessories" },
      { id: "r_e", name: "Wool socks, 3-pack", priceCents: 3900, group: "Accessories" },
      { id: "r_f", name: "Gift card", priceCents: 5000, group: "Other" },
    ],
    workflows: {
      suggest: [
        "The merino crew sells through to two units across both stores.",
        "The agent notices the run rate and surfaces a restock suggestion.",
        "Your buyer reviews it on Monday and raises the order manually.",
      ],
      approval: [
        "The merino crew sells through to two units across both stores.",
        "The agent drafts a transfer from the store with slow cover, sized to the run rate.",
        "Your buyer approves; Checkout and Smart Pantry both reflect it before opening.",
      ],
      autonomous: [
        "The merino crew sells through to two units across both stores.",
        "The agent commits the inter-store transfer within its guardrails and logs why.",
        "Your buyer sees the movement already booked, reversible for 30 seconds.",
      ],
    },
    baseline: {
      dailyDecisions: 26,
      staticMetrics: [
        { id: "txn", label: "Transactions today", value: "208", note: "across 2 registers" },
        { id: "basket", label: "Median basket", value: "$96.40", note: "1.8 units per sale" },
      ],
    },
  },

  services: {
    id: "services",
    name: "Services",
    blurb: "Salons, clinics and studios, where the diary is the business and a no-show is lost capacity.",
    orderNoun: "Appointment",
    orderNounPlural: "Appointments",
    units: [
      { id: "s_c1", label: "Chair 1" },
      { id: "s_c2", label: "Chair 2" },
      { id: "s_r1", label: "Room 1" },
      { id: "s_r2", label: "Room 2" },
      { id: "s_walk", label: "Walk-in" },
      { id: "s_pkg", label: "Package" },
    ],
    catalogue: [
      { id: "s_a", name: "Cut & finish", priceCents: 8500, group: "Service" },
      { id: "s_b", name: "Colour, half head", priceCents: 16500, group: "Service" },
      { id: "s_c", name: "Treatment add-on", priceCents: 4500, group: "Service" },
      { id: "s_d", name: "60-minute massage", priceCents: 12000, group: "Service" },
      { id: "s_e", name: "Retail shampoo", priceCents: 3800, group: "Retail" },
      { id: "s_f", name: "Prepaid 5-pack", priceCents: 38000, group: "Packages" },
    ],
    workflows: {
      suggest: [
        "A 3pm colour cancels, leaving a two-hour hole in Chair 2.",
        "The agent identifies four clients overdue for the same service and suggests a winback.",
        "Your manager picks who to call between clients.",
      ],
      approval: [
        "A 3pm colour cancels, leaving a two-hour hole in Chair 2.",
        "The agent builds the winback segment, writes the offer and holds it for approval.",
        "Your manager approves; Loyalty sends it to the four clients most likely to take it.",
      ],
      autonomous: [
        "A 3pm colour cancels, leaving a two-hour hole in Chair 2.",
        "The agent sends the winback inside its guardrails and logs the segment and the offer.",
        "Your manager sees the slot refilled, with the reasoning on the audit trail.",
      ],
    },
    baseline: {
      dailyDecisions: 19,
      staticMetrics: [
        { id: "util", label: "Chair utilisation", value: "81%", note: "4 of 6 fully booked" },
        { id: "noshow", label: "No-show rate", value: "4.2%", note: "rolling 30 days" },
      ],
    },
  },
};

export function getVertical(id: VerticalId): Vertical {
  return VERTICALS[id];
}
