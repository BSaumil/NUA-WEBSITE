/**
 * Asserts the palette in tailwind.config.ts meets WCAG 2.1 AA for every
 * pairing this app ships.
 *
 * It reads the hex values out of the config rather than keeping its own copy,
 * so the check cannot drift from the thing it checks.
 *
 * 4.5:1 for body text (1.4.3), 3.0:1 for large text and UI boundaries (1.4.11).
 *
 * Two tokens are deliberately exempt and the reasons are production's own:
 *   - `mutedSoft` is decorative by definition and is asserted NOT to be used
 *     for text anywhere, by a source scan rather than a contrast sum.
 *   - `border` and `borderStrong` are hairline separators that never carry
 *     meaning alone; `borderControl` is the one that marks a control and so is
 *     held to 3:1.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const src = readFileSync(join(root, "tailwind.config.ts"), "utf8");

const palette = {};
// Token names may contain digits (ink2). An alpha-only pattern dropped it
// silently, which is how an audit ends up reporting clean on a palette it
// never fully read.
for (const [, name, value] of src.matchAll(/^\s{2}([a-zA-Z][a-zA-Z0-9]*):\s*"(#[0-9A-Fa-f]{3,8})",/gm)) {
  palette[name] = value;
}

const required = [
  "bg", "bgAlt", "surface", "white",
  "burgundy", "burgundyDark", "burgundyBright", "burgundyWash",
  "ink", "ink2", "muted", "mutedSoft",
  "border", "borderStrong", "borderControl",
  "dark", "darkText", "darkBody", "darkAccent",
  "orange", "purple", "pink", "coral",
  "error", "success",
];
const missing = required.filter((k) => !palette[k]);
if (missing.length) {
  console.error(`check-contrast: missing from tailwind.config.ts: ${missing.join(", ")}`);
  process.exit(1);
}

const toRgb = (h) => {
  const s = h.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
};
const luminance = (h) => {
  const [r, g, b] = toRgb(h).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (hi + 0.05) / (lo + 0.05);
};

const lightGrounds = ["bg", "bgAlt", "surface", "white", "burgundyWash"];
const lightText = ["ink", "ink2", "muted", "burgundy", "burgundyDark", "burgundyBright", "error", "success"];

/**
 * [foreground, background, minimum] — 0 means report only.
 *
 * Two combinations are reported but NOT enforced, because the production
 * palette cannot satisfy them and this app is not allowed to invent colours.
 * Each is instead turned into a design rule, asserted by a source scan below:
 *
 *   - `muted` on `burgundyWash` is 4.36:1. Burgundy-wash panels use `ink2`.
 *   - `borderControl` is 2.88:1 on `bg` and 2.79:1 on `bgAlt`, clearing 3:1
 *     only on `surface`. Every control therefore sits on a `surface` ground.
 */
const pairs = [];
for (const g of lightGrounds) {
  for (const t of lightText) {
    const unreachable = g === "burgundyWash" && t === "muted";
    pairs.push([t, g, unreachable ? 0 : 4.5]);
  }
}

// The dark band, used sparingly for the footer and the agent strip.
for (const t of ["darkText", "darkBody", "darkAccent"]) pairs.push([t, "dark", 4.5]);

// Text sitting on a burgundy fill.
pairs.push(["white", "burgundy", 4.5], ["white", "burgundyDark", 4.5], ["white", "burgundyBright", 4.5]);

// Control borders are UI components: 3:1, which only `surface` affords.
pairs.push(["borderControl", "surface", 3.0]);
pairs.push(["borderControl", "bg", 0], ["borderControl", "bgAlt", 0]);

// Hairlines: reported, not enforced.
for (const g of ["bg", "surface"]) for (const h of ["border", "borderStrong"]) pairs.push([h, g, 0]);

let failures = 0;
const rows = [];
for (const [fg, bg, min] of pairs) {
  const r = contrast(palette[fg], palette[bg]);
  const enforced = min > 0;
  const ok = !enforced || r >= min;
  if (!ok) failures++;
  rows.push(
    `  ${fg.padEnd(15)} on ${bg.padEnd(13)} ${r.toFixed(2).padStart(6)}  ` +
      (enforced ? (ok ? "ok" : `FAIL (needs ${min})`) : "hairline, not enforced")
  );
}
console.log(rows.join("\n"));

/*
  mutedSoft is 3.45:1 on ivory. Production keeps it for decorative use only,
  so rather than exempting it silently, assert it never appears as a text
  colour in this app's source. A contrast table cannot catch that; a grep can.
*/
function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else if (/\.(ts|tsx)$/.test(entry)) out.push(p);
  }
  return out;
}
const files = walk(join(root, "src")).map((f) => [f.replace(root + "/", ""), readFileSync(f, "utf8")]);

/** Reports offending files for a rule, and counts them as failures. */
function rule(label, test) {
  const hits = [];
  for (const [name, text] of files) if (test(text)) hits.push(name);
  if (hits.length) {
    failures += hits.length;
    console.log(`\n  ${label}`);
    for (const h of hits) console.log(`    FAIL ${h}`);
  }
  return hits.length === 0;
}

const scans = [
  rule(
    "mutedSoft used as a TEXT colour (3.45:1 on ivory — decorative only):",
    (t) => /\btext-nua-mutedSoft\b/.test(t)
  ),
  rule(
    "muted text on a burgundyWash ground (4.36:1 — use ink2 there):",
    // Same element carrying both: the one case a scan can see reliably.
    (t) => /class[^"']*["'][^"']*\bbg-nua-burgundyWash\b[^"']*\btext-nua-muted\b/.test(t) ||
           /class[^"']*["'][^"']*\btext-nua-muted\b[^"']*\bbg-nua-burgundyWash\b/.test(t)
  ),
  rule(
    "ink text on a solid burgundy fill (both are dark — white is the only readable pairing):",
    (t) => {
      for (const m of t.matchAll(/"[^"]*"/g)) {
        const cls = m[0];
        if (/bg-nua-burgundy(?![\w/-])/.test(cls) && /\btext-nua-ink\b/.test(cls)) return true;
      }
      return false;
    }
  ),
  rule(
    "a control whose border is borderControl is not on a surface ground (needs 3:1):",
    (t) => {
      for (const m of t.matchAll(/\bborder-nua-borderControl\b/g)) {
        // Look at the class string containing the match.
        const start = t.lastIndexOf('"', m.index ?? 0);
        const end = t.indexOf('"', (m.index ?? 0) + 1);
        const cls = start >= 0 && end > start ? t.slice(start, end) : "";
        if (!/\bbg-nua-surface\b/.test(cls)) return true;
      }
      return false;
    }
  ),
];
void scans;

console.log(
  failures
    ? `\ncheck-contrast: ${failures} failing pair(s)`
    : `\ncheck-contrast: OK — ${pairs.filter(([, , m]) => m > 0).length} enforced pairs meet WCAG 2.1 AA, ` +
        `and all ${scans.length} source rules hold`
);
process.exit(failures ? 1 : 0);
