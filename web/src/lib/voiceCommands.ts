import type { CatalogueItem, OrderUnit } from "@/lib/types";

/**
 * Parses a spoken-style Voice POS command into something the register can act
 * on.
 *
 * Kept pure and separate from the component so it can be tested directly —
 * `npm run test:voice` exercises it, including the cases that bit during
 * development: a bare unit number with no noun, "Bar 3" where the label itself
 * contains a digit, and an item phrase that matches two catalogue entries.
 *
 * It is deliberately forgiving. Someone typing into a demo will write "10% off
 * table 7" as readily as the documented phrasing, and refusing that teaches
 * them nothing about the product.
 */

export type Command =
  | { kind: "discount"; pct: number; unitId: string | null }
  | { kind: "clearDiscount" }
  | { kind: "split"; ways: number | null }
  | { kind: "add"; itemId: string; qty: number; unitId: string | null }
  | { kind: "void" }
  | { kind: "send"; unitId: string | null };

export type ParseResult =
  | { ok: true; command: Command }
  | { ok: false; reason: string };

export interface ParseContext {
  units: readonly OrderUnit[];
  catalogue: readonly CatalogueItem[];
  /** What an order is called in this vertical: "Table", "Basket". */
  orderNoun: string;
}

const normalise = (s: string) =>
  s
    .toLowerCase()
    .replace(/[.,!?]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/**
 * Finds the unit a command refers to.
 *
 * Unit labels are matched longest-first, which is what makes "Bar 3" resolve to
 * the bar seat rather than to table 3: a shortest-first or declaration-order
 * scan would match the bare "3" inside "bar 3" and pick the wrong unit.
 */
function matchUnit(text: string, ctx: ParseContext): string | null {
  const noun = normalise(ctx.orderNoun);
  const byLength = [...ctx.units].sort((a, b) => b.label.length - a.label.length);

  for (const unit of byLength) {
    const label = normalise(unit.label);
    // "bar 3", "chair 2", "click & collect 1" — the label spoken in full.
    if (label.length > 1 && new RegExp(`(^|\\s)${escapeRe(label)}(\\s|$)`).test(text)) {
      return unit.id;
    }
    // "table 7" / "basket 2" — the noun followed by the label.
    if (new RegExp(`${escapeRe(noun)}\\s+${escapeRe(label)}(\\s|$)`).test(text)) {
      return unit.id;
    }
  }

  // A bare number, e.g. "10% off 7". Only consider numbers that are not part of
  // a percentage or a "N ways" phrase, both handled by their own patterns.
  const bare = text.match(/(?:^|\s)(\d{1,2})(?!\s*%)(?:\s|$)/g);
  if (bare) {
    for (const raw of bare) {
      const n = raw.trim();
      const hit = ctx.units.find((u) => normalise(u.label) === n);
      if (hit) return hit.id;
    }
  }
  return null;
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Resolves an item phrase against the catalogue.
 *
 * Scores by how much of the item's name the phrase accounts for, so "pinot"
 * beats a vaguer partial match, and an ambiguous phrase that ties against two
 * items is rejected rather than silently resolved to whichever was declared
 * first — ringing up the wrong item is worse than asking again.
 */
function matchItem(
  phrase: string,
  catalogue: readonly CatalogueItem[]
): { itemId: string } | { ambiguous: string[] } | null {
  const p = normalise(phrase);
  if (!p) return null;

  const scored = catalogue
    .map((item) => {
      const name = normalise(item.name);
      let score = 0;
      if (name === p) score = 1000;
      else if (name.startsWith(p)) score = 500 + p.length;
      else if (name.includes(p)) score = 250 + p.length;
      else {
        // Fall back to word overlap, so "yarra pinot" finds "Yarra Valley
        // pinot, glass".
        const words = p.split(" ").filter((w) => w.length > 2);
        const hits = words.filter((w) => name.includes(w));
        if (hits.length && hits.length === words.length) score = 100 + hits.length;
      }
      return { item, score };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score);

  const best = scored[0];
  if (!best) return null;

  const tied = scored.filter((s) => s.score === best.score);
  if (tied.length > 1) return { ambiguous: tied.map((t) => t.item.name) };
  return { itemId: best.item.id };
}

export function parseCommand(input: string, ctx: ParseContext): ParseResult {
  const text = normalise(input);
  if (!text) return { ok: false, reason: "Say or type a command to see it land on the order." };

  // Clearing a discount is checked before applying one, because "remove the
  // discount" also contains the word "discount".
  if (/\b(clear|remove|cancel|void)\b[^%]*\bdiscount\b/.test(text)) {
    return { ok: true, command: { kind: "clearDiscount" } };
  }

  const pctMatch = text.match(/(\d{1,3})\s*(?:%|per ?cent|percent)/);
  if (pctMatch && /\b(discount|off|reduce|take)\b/.test(text)) {
    const raw = pctMatch[1];
    if (raw === undefined) return { ok: false, reason: "I caught a discount but not the amount." };
    const pct = Number(raw);
    if (!Number.isFinite(pct) || pct <= 0 || pct > 100) {
      return { ok: false, reason: "A discount has to be between 1% and 100%." };
    }
    return { ok: true, command: { kind: "discount", pct, unitId: matchUnit(text, ctx) } };
  }

  if (/\bsplit\b/.test(text)) {
    const ways = text.match(/(\d{1,2})\s*(?:ways?|people|guests?|parts?)/);
    const between = text.match(/(?:between|among|across)\s+(\d{1,2})/);
    const n = ways?.[1] ?? between?.[1];
    if (n !== undefined) {
      const parsed = Number(n);
      if (parsed >= 2 && parsed <= 20) {
        return { ok: true, command: { kind: "split", ways: parsed } };
      }
      return { ok: false, reason: "I can split between 2 and 20 ways." };
    }
    // "Split bill evenly" with no count: the register decides from the cover.
    return { ok: true, command: { kind: "split", ways: null } };
  }

  if (/\bvoid\b|\bremove last\b|\bundo last\b/.test(text)) {
    return { ok: true, command: { kind: "void" } };
  }

  if (/\bsend\b|\bfire\b/.test(text)) {
    return { ok: true, command: { kind: "send", unitId: matchUnit(text, ctx) } };
  }

  const addMatch = text.match(/\b(?:add|ring up|put)\b\s+(?:(\d{1,2})\s*(?:x|×)?\s+)?(.+)/);
  if (addMatch) {
    const qty = addMatch[1] ? Number(addMatch[1]) : 1;
    const rest = addMatch[2];
    if (rest === undefined) return { ok: false, reason: "Add what, sorry?" };
    // Trim the destination off the phrase so "add negroni to table 7" looks up
    // "negroni", not "negroni to table 7".
    const phrase = rest.replace(
      new RegExp(`\\s+(?:to|on|for)\\s+(?:${escapeRe(normalise(ctx.orderNoun))}\\s*)?[\\w &]*$`),
      ""
    );
    const found = matchItem(phrase, ctx.catalogue);
    if (!found) {
      return { ok: false, reason: `Nothing in the catalogue matches "${phrase.trim()}".` };
    }
    if ("ambiguous" in found) {
      return { ok: false, reason: `Did you mean ${found.ambiguous.join(" or ")}?` };
    }
    if (!Number.isFinite(qty) || qty < 1 || qty > 20) {
      return { ok: false, reason: "Quantity has to be between 1 and 20." };
    }
    return {
      ok: true,
      command: { kind: "add", itemId: found.itemId, qty, unitId: matchUnit(text, ctx) },
    };
  }

  return {
    ok: false,
    reason: "Not a command I know. Try a discount, a split, adding an item, or sending the order.",
  };
}
