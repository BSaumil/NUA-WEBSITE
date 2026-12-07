/**
 * Tests the pure logic behind the sandbox: money arithmetic, the Voice POS
 * parser, and the date-gated Lifetime price.
 *
 * Run with Node's type stripping, so it exercises the real source rather than
 * a transcription of it. Imports are relative because the `@/` alias is a
 * bundler concern; every runtime import these modules make is `import type`,
 * which erases, so nothing needs the alias at runtime.
 */
import { computeTotals, formatAud, gstFromInclusive, splitEvenly } from "../src/lib/money.ts";
import { parseCommand, type ParseContext } from "../src/lib/voiceCommands.ts";
import { getLifetimePricing, recommendPlan, planFitsVenues, PLANS } from "../src/data/plans.ts";
import { VERTICALS } from "../src/data/verticals.ts";

let failed = 0;
let passed = 0;

function check(label: string, actual: unknown, expected: unknown): void {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a === e) {
    passed += 1;
  } else {
    failed += 1;
    console.error(`  FAIL  ${label}\n        expected ${e}\n        actual   ${a}`);
  }
}

function ok(label: string, cond: boolean): void {
  if (cond) passed += 1;
  else {
    failed += 1;
    console.error(`  FAIL  ${label}`);
  }
}

console.log("money");
// GST contained in a GST-inclusive amount is that amount over eleven.
check("gst of $110.00 inc", gstFromInclusive(11000), 1000);
check("gst of $24.00 inc", gstFromInclusive(2400), 218);
check("gst of $0", gstFromInclusive(0), 0);

const lines = [
  { unitPriceCents: 5600, qty: 2 },
  { unitPriceCents: 1400, qty: 1 },
];
const t0 = computeTotals(lines, 0);
check("gross with no discount", t0.grossCents, 12600);
check("total equals gross with no discount", t0.totalCents, 12600);
check("subtotal + gst reconstructs total", t0.subtotalCents + t0.gstCents, t0.totalCents);

const t10 = computeTotals(lines, 10);
check("10% off $126.00", t10.discountCents, 1260);
check("discounted total", t10.totalCents, 11340);
check("subtotal + gst still reconstructs", t10.subtotalCents + t10.gstCents, t10.totalCents);

check("empty order totals zero", computeTotals([], 25).totalCents, 0);
check("negative pct clamps to 0", computeTotals(lines, -5).discountCents, 0);
check("pct over 100 clamps", computeTotals(lines, 500).totalCents, 0);
check("NaN pct treated as none", computeTotals(lines, Number.NaN).totalCents, 12600);

// Splitting must not lose or invent cents.
for (const [total, ways] of [[1000, 3], [12600, 7], [1, 4], [11340, 6]] as const) {
  const shares = splitEvenly(total, ways);
  check(`split ${total} ${ways} ways sums back`, shares.reduce((a, b) => a + b, 0), total);
  ok(`split ${total} ${ways} ways has ${ways} shares`, shares.length === ways);
  ok(
    `split ${total} ${ways} ways differs by at most 1c`,
    Math.max(...shares) - Math.min(...shares) <= 1
  );
}
check("split by 1 is the whole amount", splitEvenly(999, 1), [999]);
check("split by 0 degrades safely", splitEvenly(999, 0), [999]);

check("formats AUD", formatAud(11340), "$113.40");
check("formats zero", formatAud(0), "$0.00");

console.log("voice parser");
const hosp = VERTICALS.hospitality;
const ctx: ParseContext = {
  units: hosp.units,
  catalogue: hosp.catalogue,
  orderNoun: hosp.orderNoun,
};

function parse(input: string) {
  const r = parseCommand(input, ctx);
  return r.ok ? r.command : { error: r.reason };
}

check("documented discount phrasing", parse("Apply 10% discount to Table 7"), {
  kind: "discount",
  pct: 10,
  unitId: "t7",
});
check("terse discount phrasing", parse("15% off table 12"), {
  kind: "discount",
  pct: 15,
  unitId: "t12",
});
check("discount with no unit named", parse("apply 5% discount"), {
  kind: "discount",
  pct: 5,
  unitId: null,
});
// "Bar 3" must not be read as table 3 — the bare digit is inside the label.
check("label containing a digit", parse("apply 10% discount to bar 3"), {
  kind: "discount",
  pct: 10,
  unitId: "bar3",
});
check("spelled-out percent", parse("take 20 per cent off table 5"), {
  kind: "discount",
  pct: 20,
  unitId: "t5",
});
ok("0% rejected", "error" in parse("apply 0% discount"));
ok("120% rejected", "error" in parse("apply 120% discount"));

check("clear discount", parse("clear discount"), { kind: "clearDiscount" });
check("remove the discount", parse("remove the discount"), { kind: "clearDiscount" });

check("documented split phrasing", parse("Split bill evenly"), { kind: "split", ways: null });
check("split n ways", parse("split bill 3 ways"), { kind: "split", ways: 3 });
check("split between n", parse("split evenly between 4"), { kind: "split", ways: 4 });
ok("split 1 way rejected", "error" in parse("split bill 1 way"));

check("add by exact name", parse("add Negroni to table 7"), {
  kind: "add",
  itemId: "h5",
  qty: 1,
  unitId: "t7",
});
check("add with quantity", parse("add 2 negroni to table 9"), {
  kind: "add",
  itemId: "h5",
  qty: 2,
  unitId: "t9",
});
check("add by partial word", parse("add pinot"), {
  kind: "add",
  itemId: "h6",
  qty: 1,
  unitId: null,
});
ok("unknown item explains itself", "error" in parse("add unicorn steak"));

check("void", parse("void last item"), { kind: "void" });
check("send", parse("send table 7 to kitchen"), { kind: "send", unitId: "t7" });
ok("gibberish rejected", "error" in parse("make me a sandwich"));
ok("empty rejected", "error" in parse("   "));

console.log("other verticals use their own nouns");
for (const v of [VERTICALS.retail, VERTICALS.services]) {
  const vctx: ParseContext = { units: v.units, catalogue: v.catalogue, orderNoun: v.orderNoun };
  const first = v.units[0];
  if (!first) throw new Error(`${v.id} has no units`);
  const r = parseCommand(`apply 10% discount to ${v.orderNoun} ${first.label}`, vctx);
  ok(`${v.id}: resolves "${v.orderNoun} ${first.label}"`, r.ok && r.command.kind === "discount");
  if (r.ok && r.command.kind === "discount") {
    check(`${v.id}: picks the right unit`, r.command.unitId, first.id);
  }
}

console.log("parser contract, independent of current data");
// The longest-first unit scan exists for labels that contain each other. No
// vertical currently ships such a pair, so this asserts the behaviour against
// a synthetic context — otherwise the guarantee is untested and the sort could
// be removed without anything noticing.
{
  const colliding: ParseContext = {
    orderNoun: "Basket",
    units: [
      { id: "short", label: "collect 1" },
      { id: "long", label: "click & collect 1" },
    ],
    catalogue: [{ id: "x", name: "Thing", priceCents: 100, group: "g" }],
  };
  const r = parseCommand("apply 10% discount to click & collect 1", colliding);
  ok("prefers the longer matching label", r.ok && r.command.kind === "discount");
  if (r.ok && r.command.kind === "discount") {
    check("longest-first unit match", r.command.unitId, "long");
  }
}
// A percentage must never be mistaken for a unit number.
{
  const numeric: ParseContext = {
    orderNoun: "Table",
    units: [{ id: "u10", label: "10" }],
    catalogue: [{ id: "x", name: "Thing", priceCents: 100, group: "g" }],
  };
  const r = parseCommand("apply 10% discount", numeric);
  ok("percent is not read as a unit", r.ok && r.command.kind === "discount");
  if (r.ok && r.command.kind === "discount") {
    check("no unit inferred from the percentage", r.command.unitId, null);
  }
  const r2 = parseCommand("apply 10% discount to table 10", numeric);
  if (r2.ok && r2.command.kind === "discount") {
    check("explicit unit still resolves", r2.command.unitId, "u10");
  }
}
// Two catalogue entries that tie must be queried, not guessed at.
{
  const ambiguous: ParseContext = {
    orderNoun: "Table",
    units: [{ id: "t1", label: "1" }],
    catalogue: [
      { id: "s", name: "Latte, small", priceCents: 400, group: "Bar" },
      { id: "l", name: "Latte, large", priceCents: 500, group: "Bar" },
    ],
  };
  const r = parseCommand("add latte", ambiguous);
  ok("ambiguous item is refused, not guessed", !r.ok);
  if (!r.ok) {
    ok("names both candidates", r.reason.includes("small") && r.reason.includes("large"));
  }
  const exact = parseCommand("add latte, large", ambiguous);
  ok("an exact phrase still resolves", exact.ok && exact.command.kind === "add");
  if (exact.ok && exact.command.kind === "add") {
    check("picks the exact match", exact.command.itemId, "l");
  }
}

console.log("lifetime pricing");
check("promo live today (7 Dec 2026)", getLifetimePricing(new Date("2026-12-07T10:00:00+11:00")).price, 3999);
check("promo live at the last second", getLifetimePricing(new Date("2026-12-31T23:59:59+11:00")).price, 3999);
check("standard one second later", getLifetimePricing(new Date("2027-01-01T00:00:01+11:00")).price, 4500);
check("midday UTC 31 Dec still promo", getLifetimePricing(new Date("2026-12-31T12:00:00Z")).price, 3999);
check("2pm UTC 31 Dec is past it", getLifetimePricing(new Date("2026-12-31T14:00:00Z")).price, 4500);
check("savings while live", getLifetimePricing(new Date("2026-12-07T10:00:00+11:00")).savings, 501);
check("no savings after", getLifetimePricing(new Date("2027-02-01T00:00:00Z")).savings, 0);

console.log("plan recommendation");
check("1 venue", recommendPlan(1), "starter");
check("2 venues", recommendPlan(2), "growth");
check("10 venues", recommendPlan(10), "growth");
check("11 venues", recommendPlan(11), "enterprise");
check("60 venues", recommendPlan(60), "enterprise");
const starter = PLANS.find((p) => p.id === "starter");
const enterprise = PLANS.find((p) => p.id === "enterprise");
if (!starter || !enterprise) throw new Error("plan ids changed");
ok("starter does not fit 2 venues", !planFitsVenues(starter, 2));
ok("enterprise fits 500 venues", planFitsVenues(enterprise, 500));

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
