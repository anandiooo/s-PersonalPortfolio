/**
 * Contrast gate for the §26.1 colour tokens — R29.1, WCAG 2.1 AA.
 *
 * R29.1 sets body text at ≥4.5:1 and large text at ≥3:1, and §37 lists contrast
 * as a manual check. Manual is the wrong tool for this one: the ratios are a pure
 * function of six hex values in one file, so they can be computed exactly, and
 * the design pass that motivated this touches every one of those values. A
 * spreadsheet done once rots the moment a token moves.
 *
 * Reads the tokens out of globals.css rather than duplicating them, so the file
 * under test is the file that ships.
 *
 * This checks the *token pairs the design system permits*. It cannot know which
 * pair a given element actually uses — `scripts/audit-html.mjs` covers structure,
 * and a real browser is still needed for images and overlap.
 */
import fs from "node:fs";
import path from "node:path";

const CSS = path.join(process.cwd(), "src", "styles", "globals.css");
const css = fs.readFileSync(CSS, "utf8");

/** Pulls `--name: #rrggbb;` out of the `:root` block. */
function token(name) {
  const m = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{3,8})`));
  if (!m) throw new Error(`token --${name} not found in globals.css`);
  return m[1];
}

function srgbToLinear(channel) {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** WCAG 2.1 relative luminance. */
function luminance(hex) {
  let h = hex.replace("#", "");
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return (
    0.2126 * srgbToLinear(r) +
    0.7152 * srgbToLinear(g) +
    0.0722 * srgbToLinear(b)
  );
}

function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

const C = {
  bg: token("bg"),
  surface: token("surface"),
  text: token("text"),
  muted: token("text-muted"),
  border: token("border"),
  accent: token("accent"),
  white: "#FFFFFF",
  ...contrastMore(),
};

/** v4.0 — the `prefers-contrast: more` overrides, read from the same file. */
function contrastMore() {
  const block = css.match(
    /@media \(prefers-contrast: more\)\s*\{([\s\S]*?)\n\}/,
  )?.[1];
  if (!block)
    throw new Error("prefers-contrast: more block not found in globals.css");
  const pick = (name) =>
    block.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{3,8})`))?.[1];
  return { mutedHC: pick("text-muted"), borderHC: pick("border") };
}

/**
 * `min` is the threshold the requirement imposes on that pair.
 *   4.5 — body text (R29.1)
 *   3.0 — large text ≥24px, and non-text UI boundaries (WCAG 1.4.11)
 */
const PAIRS = [
  { fg: "text", bg: "bg", min: 4.5, note: "body copy on the page" },
  {
    fg: "text",
    bg: "surface",
    min: 4.5,
    note: "body copy on a raised surface",
  },
  { fg: "muted", bg: "bg", min: 4.5, note: "secondary copy — the tight one" },
  { fg: "muted", bg: "surface", min: 4.5, note: "secondary copy on surface" },
  { fg: "accent", bg: "bg", min: 4.5, note: "links and the focus ring" },
  { fg: "accent", bg: "surface", min: 4.5, note: "links on a raised surface" },
  { fg: "white", bg: "accent", min: 4.5, note: "label inside the filled CTA" },
  { fg: "surface", bg: "accent", min: 4.5, note: "selected filter chip label" },
  {
    fg: "mutedHC",
    bg: "bg",
    min: 4.5,
    note: "secondary copy, Increase Contrast (7.4:1 = AAA)",
  },
  {
    fg: "mutedHC",
    bg: "surface",
    min: 4.5,
    note: "secondary on surface, Increase Contrast",
  },
  {
    fg: "borderHC",
    bg: "bg",
    min: 3.0,
    note: "control edge, Increase Contrast",
  },
  {
    fg: "border",
    bg: "bg",
    min: 1.0,
    note: "hairline — decorative, no minimum",
  },
];

let failed = 0;
const rows = [];

for (const { fg, bg, min, note } of PAIRS) {
  const ratio = contrast(C[fg], C[bg]);
  const ok = ratio >= min;
  if (!ok) failed += 1;
  rows.push({ fg, bg, ratio, min, ok, note });
}

console.log("\nColour token contrast — R29.1 / WCAG 2.1 AA\n");
for (const r of rows) {
  const mark = r.min === 1 ? "·" : r.ok ? "✓" : "✗";
  console.log(
    `  ${mark} ${`${r.fg} on ${r.bg}`.padEnd(20)} ${r.ratio.toFixed(2).padStart(6)}:1` +
      `  ${r.min === 1 ? "     " : `≥ ${r.min}`}   ${r.note}`,
  );
}

/**
 * Headroom warning. 4.63:1 passes, but it is 3% above the threshold — a token
 * nudge or an opacity utility applied over it would drop it below without
 * anything obviously changing. Worth knowing before that happens, not after.
 */
const tight = rows.filter((r) => r.min > 1 && r.ok && r.ratio < r.min * 1.15);
if (tight.length) {
  console.log(
    "\n  Little headroom (passes, but do not darken the background):",
  );
  for (const r of tight) {
    console.log(
      `    ${r.fg} on ${r.bg} — ${r.ratio.toFixed(2)}:1 against ${r.min}`,
    );
  }
}

console.log(
  failed
    ? `\n✗ ${failed} pair(s) below the required ratio\n`
    : "\n✓ every permitted token pair meets R29.1\n",
);

process.exit(failed ? 1 : 0);
