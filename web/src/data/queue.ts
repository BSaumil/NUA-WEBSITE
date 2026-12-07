import type { QueueCard } from "@/lib/types";

/**
 * Seeds for the Kitchen Display and NUA Agent queue.
 *
 * Tickets carry a prep countdown; alerts carry a monetary effect. Each card
 * declares the verticals it makes sense in, so switching vertical changes the
 * queue rather than relabelling the same cards.
 */
export const QUEUE_SEED: readonly QueueCard[] = [
  {
    id: "tk-sirloin",
    kind: "ticket",
    title: "Table 7 · 2× sirloin, 1× broccolini",
    detail: "Grill station. Fired 4 minutes ago, mains course.",
    module: "kds",
    prepSeconds: 420,
    effect: "Marks the course away and clears it from the grill rail.",
    verticals: ["hospitality"],
  },
  {
    id: "tk-crudo",
    kind: "ticket",
    title: "Table 12 · 4× crudo",
    detail: "Cold larder. Entrée, holding for table to be seated.",
    module: "kds",
    prepSeconds: 240,
    effect: "Releases the entrée to the pass.",
    verticals: ["hospitality"],
  },
  {
    id: "al-reorder",
    kind: "alert",
    title: "Sirloin will run out before Saturday service",
    detail:
      "Smart Pantry projects 3.4kg short against Saturday's 94 booked covers. Supplier cut-off is 4pm today.",
    module: "pantry",
    effect: "Places a 6kg order with your usual supplier before the cut-off.",
    valueCents: 28400,
    verticals: ["hospitality"],
  },
  {
    id: "al-transfer",
    kind: "alert",
    title: "Merino crew down to 2 units in Fitzroy",
    detail: "Richmond is carrying 14 with slow cover. Run rate suggests a stockout in 3 days.",
    module: "pantry",
    effect: "Books an 8-unit inter-store transfer and updates both registers.",
    valueCents: 119200,
    verticals: ["retail"],
  },
  {
    id: "al-vip",
    kind: "alert",
    title: "9 VIP guests lapsed past 60 days",
    detail:
      "All previously visited at least monthly. Loyalty tier is Gold or above, so the winback offer stays margin-safe.",
    module: "loyalty",
    effect: "Sends the tier-appropriate winback to all nine through Loyalty.",
    valueCents: 94500,
    verticals: ["hospitality", "retail", "services"],
  },
  {
    id: "al-gap",
    kind: "alert",
    title: "Chair 2 has a two-hour hole at 3pm",
    detail: "A colour cancelled 20 minutes ago. Four clients are overdue for the same service.",
    module: "reservations",
    effect: "Offers the slot to the four most likely to take it, best match first.",
    valueCents: 16500,
    verticals: ["services"],
  },
  {
    id: "al-roster",
    kind: "alert",
    title: "Saturday night is rostered 1.5 staff light",
    detail:
      "Forecast covers are 18% above the roster's assumption. Two casuals have flagged availability.",
    module: "staff",
    effect: "Offers the shift to both casuals in seniority order.",
    valueCents: 42000,
    verticals: ["hospitality", "services"],
  },
  {
    id: "al-margin",
    kind: "alert",
    title: "Negroni margin has drifted 6.1% this month",
    detail: "Campari landed cost rose twice since the menu was priced. Pour cost is now above target.",
    module: "analytics",
    effect: "Flags the item for repricing with a suggested menu price.",
    valueCents: 0,
    verticals: ["hospitality"],
  },
];
