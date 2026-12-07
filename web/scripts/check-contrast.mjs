/**
 * Asserts the palette in tailwind.config.ts meets WCAG 2.1 AA for every pairing
 * the app actually ships.
 *
 * It reads the hex values out of the config rather than keeping its own copy,
 * so the check cannot drift from the thing it checks — the failure mode that
 * makes an audit worse than none.
 *
 * 4.5:1 for body text (1.4.3), 3.0:1 for large text and UI boundaries.
 * Hairlines are reported but not enforced: they are decorative separators and
 * never the only thing distinguishing one region from another.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(join(here, "..", "tailwind.config.ts"), "utf8");

const palette = {};
for (const [, name, value] of src.matchAll(/^\s{2}([a-zA-Z]+):\s*"(#[0-9A-Fa-f]{6})",/gm)) {
  palette[name] = value;
}

const required = [
  "ink", "surface", "raised", "border", "borderStrong",
  "text", "muted", "faint", "orange", "purple", "pink",
  "success", "warn", "danger", "purpleSolid", "pinkSolid",
  "dangerSolid", "onOrange", "onSuccess",
];
const missing = required.filter((k) => !palette[k]);
if (missing.length) {
  console.error(`check-contrast: could not read these from tailwind.config.ts: ${missing.join(", ")}`);
  console.error("If a token was renamed, update this script's pair list too.");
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

const grounds = ["ink", "surface", "raised"];
const textTokens = ["text", "muted", "faint", "orange", "purple", "pink", "success", "warn", "danger"];
const hairlines = ["border", "borderStrong"];

/** [foreground, background, minimum, label] */
const pairs = [];
for (const g of grounds) {
  for (const t of textTokens) pairs.push([t, g, 4.5]);
  for (const h of hairlines) pairs.push([h, g, 0]);
}
pairs.push(
  ["onOrange", "orange", 4.5],
  ["onOrange", "warn", 4.5],
  ["onSuccess", "success", 4.5],
  ["text", "purpleSolid", 4.5],
  ["text", "pinkSolid", 4.5],
  ["text", "dangerSolid", 4.5],
);

let failures = 0;
const rows = [];
for (const [fg, bg, min] of pairs) {
  const r = contrast(palette[fg], palette[bg]);
  const enforced = min > 0;
  const ok = !enforced || r >= min;
  if (!ok) failures++;
  rows.push(
    `  ${fg.padEnd(13)} on ${bg.padEnd(12)} ${r.toFixed(2).padStart(6)}  ` +
      (enforced ? (ok ? "ok" : `FAIL (needs ${min})`) : "hairline, not enforced")
  );
}

console.log(rows.join("\n"));
console.log(
  failures
    ? `\ncheck-contrast: ${failures} failing pair(s)`
    : `\ncheck-contrast: OK — ${pairs.filter(([, , m]) => m > 0).length} enforced pairs all meet WCAG 2.1 AA`
);
process.exit(failures ? 1 : 0);
