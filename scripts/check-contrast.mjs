/**
 * Works out the contrast of the site's colours from `globals.css`. The toys have
 * colours of their own, which are not in here.
 */
import fs from "node:fs";

const css = fs.readFileSync("src/styles/globals.css", "utf8");
const moreContrast = css.slice(css.indexOf("prefers-contrast: more"));

const colour = (name, from = css) =>
  from.match(new RegExp(`--${name}: (#[0-9a-f]{6});`))[1];

const page = colour("bg");
const surface = colour("surface");
const text = colour("text");
const muted = colour("text-muted");
const mutedMore = colour("text-muted", moreContrast);
const borderMore = colour("border", moreContrast);

/** What WCAG AA asks for: 4.5 to 1 for text, 3 to 1 for the edge of a button. */
const TEXT = 4.5;
const EDGE = 3;

const PAIRS = [
  ["text on the page", text, page, TEXT],
  ["text on grey", text, surface, TEXT],
  ["quiet text on the page", muted, page, TEXT],
  ["quiet text on grey", muted, surface, TEXT],
  ["text on a dark button", page, text, TEXT],
  ["quiet text, more contrast", mutedMore, page, TEXT],
  ["quiet text on grey, more contrast", mutedMore, surface, TEXT],
  ["edges, more contrast", borderMore, page, EDGE],
];

/** How bright a colour looks, from 0 to 1, as WCAG defines it. */
function brightness(hex) {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const part = parseInt(hex.slice(at, at + 2), 16) / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [dark, light] = [brightness(a), brightness(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
}

for (const [name, a, b, least] of PAIRS) {
  const ratio = contrast(a, b);
  const ok = ratio >= least;
  if (!ok) process.exitCode = 1;
  console.log(
    `${ok ? "✓" : "✗"} ${name.padEnd(34)} ${ratio.toFixed(1).padStart(4)} to 1, needs ${least}`,
  );
}
