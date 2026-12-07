import type { NuaModule } from "@/lib/types";

export const BRAND = {
  name: "NUA",
  legalName: "NUA AUS PTY LTD",
  tagline: "AI-Powered Operating System for Modern Services",
  supportEmail: "info@nuapos.com.au",
  trialDays: 7,
} as const;

/**
 * The nine modules, in the order they appear in the product.
 *
 * `highlightIn` only drives emphasis in the module grid — every module ships in
 * every vertical, so nothing here gates functionality.
 */
export const MODULES: readonly NuaModule[] = [
  {
    id: "agent",
    name: "NUA Agent",
    blurb:
      "Watches signals across every module and either suggests an action or takes it, logging exactly why.",
    highlightIn: ["hospitality", "retail", "services"],
  },
  {
    id: "voice",
    name: "Voice POS",
    blurb:
      "Spoken commands at the terminal: discounts, splits, transfers and sends, without leaving the order.",
    highlightIn: ["hospitality"],
  },
  {
    id: "checkout",
    name: "Checkout / POS",
    blurb: "Orders, payments and receipting, offline-first so a dropped line is a sync delay, not a lost sale.",
    highlightIn: ["retail"],
  },
  {
    id: "reservations",
    name: "Reservations & Floor",
    blurb: "Bookings, waitlists and a live floor plan that knows which covers are seated and which are running late.",
    highlightIn: ["hospitality", "services"],
  },
  {
    id: "kds",
    name: "Kitchen Display",
    blurb: "Tickets routed by station, with a pantry list and kitchen timer on the same screen as the queue.",
    highlightIn: ["hospitality"],
  },
  {
    id: "pantry",
    name: "Smart Pantry Inventory",
    blurb: "Recipe-level stock that moves as orders land, with invoice import and predictive reordering.",
    highlightIn: ["hospitality", "retail"],
  },
  {
    id: "loyalty",
    name: "Loyalty Engine",
    blurb: "Wallet-pass tiers, guest recognition and winback segments built from what people actually bought.",
    highlightIn: ["retail", "services"],
  },
  {
    id: "staff",
    name: "Staff & Rostering",
    blurb: "Rosters built from a forecast rather than a memory, with labour cost visible before you publish.",
    highlightIn: ["services"],
  },
  {
    id: "analytics",
    name: "Analytics",
    blurb: "One dataset behind every screen, so a number on a report is the same number the floor is working from.",
    highlightIn: ["hospitality", "retail", "services"],
  },
];
