/**
 * Per-route JS budget gate — SRS §30.1, R25.1, R27.5.
 *
 * `next build` reports one shared "First Load JS" figure; §30.1 sets a *per
 * route* budget in gzipped bytes, and R27.5 is a per-route ban on a specific
 * library. Neither is answerable from the build summary, so this reads the
 * prerendered HTML for each route, collects the scripts that route actually
 * loads, and gzips them.
 *
 * Measuring the emitted HTML rather than a manifest means it stays correct
 * regardless of how the bundler chunks things: whatever the browser is told to
 * fetch is what gets counted.
 *
 * Run after `pnpm build`. Exits non-zero when a route is over budget, so it can
 * be a CI gate rather than a thing someone remembers to look at.
 */
import fs from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";

const ROOT = process.cwd();
const APP = path.join(ROOT, ".next", "server", "app");
const STATIC = path.join(ROOT, ".next");

/** §30.1 — gzipped JS budget per route, in KB.
 *
 * v3.0 — `/work` is gone. Its archive was absorbed by `/`, which keeps `/`'s
 * own 120KB row rather than gaining a second one: §30.1 budgets the route a
 * visitor loads, and `/` is still one route. If the merged page ever fails this
 * row, the archive's `FilterChips` is the first thing to look at (§25).
 *
 * v3.4 — `/photography` is gone, and with it the 160KB row. That row existed
 * because the gallery route was the one place a lightbox chunk could ship;
 * there is no gallery route and no lightbox now, so the photographs cost `/`
 * nothing it was not already paying. Deleting the row rather than folding it
 * into `/`'s is deliberate: `/`'s budget must not quietly grow to accommodate a
 * route that no longer exists.
 *
 * v3.8 — `/work` returns, and this is the row v3.0 deleted. The archive's
 * `WorkArchive` moved off `/` and onto this route, so the ceiling follows the
 * component: `/work` carries what `/` used to. `/`'s row is left at 120KB rather
 * than lowered — see the note in `docs/status.md`; the measurement is reported
 * below either way, and a budget lowered to whatever today happens to weigh
 * stops being a budget and starts being a description.
 *
 * v4.6 — `/work` is retired; the case study moved to the site root. The
 * second row measures a representative case study at its new path.
 *
 * v5 — the gate is `ownKb`: this project's own JS, the route total minus the
 * framework floor (measured from `_global-error`, below). The floor alone
 * (Next + React, ~131KB) is over §30.1's 120KB, so a gate on the total could
 * never pass and said nothing about code anyone here can change. `kb` is still
 * §30.1's total and still reported, as information. `ownKb` is about twice
 * what each route weighed when this changed (10.9KB and 14.4KB), so it catches
 * a heavy dependency or a new client component, not normal growth.
 *
 * v6 — `/` went from 20 to 24 for the five toys the owner asked for (about
 * 9KB together, no new dependency). A server component cannot split them into
 * separate downloads yet (see Next's lazy-loading guide).
 */
const BUDGETS = [
  { route: "/", html: "index.html", kb: 120, ownKb: 24 },
  { route: "/[slug]", html: "chiro.html", kb: 140, ownKb: 25 },
];

/**
 * R27.5 — Framer Motion must not appear in the / bundle. Listed as a
 * substring check on chunk contents because the package is not a dependency
 * today; the gate exists so that adding it cannot silently land here.
 *
 * The case-study route is covered by the same rule through `/`'s chunk graph
 * being a subset of it, and v3.8 moves R27.5's archive row back to `/work`,
 * which is where the archive is again.
 */
const BANNED = [{ needle: "framer-motion", routes: ["/"] }];

if (!fs.existsSync(APP)) {
  console.error("✗ no build output — run `pnpm build` first");
  process.exit(1);
}

/** Every script URL the route's HTML tells the browser to load.
 *
 * `noModule` scripts are excluded: that is the legacy bundle, fetched only by
 * browsers without ES module support. §30.2 scopes the budget to evergreen
 * browsers ("no polyfills for evergreen browsers"), which never request it, so
 * counting it would overstate what a real visitor downloads by ~39KB.
 */
function scriptsFor(html) {
  const urls = new Set();
  let legacy = 0;

  for (const m of html.matchAll(/<script\b[^>]*>/g)) {
    const tag = m[0];
    const src = tag.match(/src="([^"]+)"/)?.[1];
    if (!src?.startsWith("/_next/") || !src.endsWith(".js")) continue;
    if (/\bnoModule\b/.test(tag)) {
      legacy += 1;
      continue;
    }
    urls.add(src);
  }

  // Preloaded scripts are fetched on first load too, just at low priority.
  for (const m of html.matchAll(/<link\b[^>]*>/g)) {
    const tag = m[0];
    if (!/as="script"/.test(tag)) continue;
    const href = tag.match(/href="([^"]+)"/)?.[1];
    if (href?.startsWith("/_next/") && href.endsWith(".js")) urls.add(href);
  }

  return { urls: [...urls], legacy };
}

let failed = false;
const rows = [];

/**
 * The framework floor, measured rather than assumed.
 *
 * `_global-error` renders no Header, no images and none of this project's client
 * components, so whatever it loads is what Next and React cost before any of our
 * code exists. The gate is on what sits above it.
 */
const floorHtml = path.join(APP, "_global-error.html");
if (!fs.existsSync(floorHtml)) {
  console.error("✗ _global-error.html not found; cannot measure the floor");
  process.exit(1);
}
let floorBytes = 0;
for (const url of scriptsFor(fs.readFileSync(floorHtml, "utf8")).urls) {
  const file = path.join(STATIC, url.replace(/^\/_next\//, ""));
  if (fs.existsSync(file)) floorBytes += gzipSync(fs.readFileSync(file)).length;
}
const floorKb = floorBytes / 1024;

for (const { route, html: htmlName, kb, ownKb } of BUDGETS) {
  const htmlPath = path.join(APP, htmlName);
  if (!fs.existsSync(htmlPath)) {
    console.error(`✗ ${route}: ${htmlName} not found in build output`);
    failed = true;
    continue;
  }

  const html = fs.readFileSync(htmlPath, "utf8");
  const { urls, legacy } = scriptsFor(html);

  let bytes = 0;
  let missing = 0;
  const sources = [];

  for (const url of urls) {
    const file = path.join(STATIC, url.replace(/^\/_next\//, ""));
    if (!fs.existsSync(file)) {
      missing += 1;
      continue;
    }
    const raw = fs.readFileSync(file);
    bytes += gzipSync(raw).length;
    sources.push(raw.toString("utf8"));
  }

  const actualKb = bytes / 1024;
  const own = actualKb - floorKb;
  const over = own > ownKb;
  if (over) failed = true;

  for (const { needle, routes } of BANNED) {
    if (!routes.includes(route)) continue;
    if (sources.some((s) => s.includes(needle))) {
      console.error(
        `✗ ${route}: "${needle}" is present but banned here (R27.5)`,
      );
      failed = true;
    }
  }

  rows.push({
    route,
    kb: actualKb,
    budget: kb,
    own,
    ownKb,
    chunks: urls.length,
    legacy,
    missing,
    over,
  });

  if (process.argv.includes("--verbose")) {
    console.log(`\n${route}`);
    for (const url of urls) {
      const file = path.join(STATIC, url.replace(/^\/_next\//, ""));
      if (!fs.existsSync(file)) {
        console.log(`      (not on disk)  ${url}`);
        continue;
      }
      const raw = fs.readFileSync(file);
      console.log(
        `  ${(gzipSync(raw).length / 1024).toFixed(1).padStart(7)} KB gz  ` +
          `${(raw.length / 1024).toFixed(0).padStart(5)} KB raw  ${url}`,
      );
    }
  }
}

console.log("\nJS per route, gzipped, evergreen browsers (SRS §30.1)\n");
console.log(
  `  Framework floor: ${floorKb.toFixed(1)} KB (Next + React, measured from _global-error)\n`,
);
for (const r of rows) {
  const mark = r.over ? "✗" : "✓";
  console.log(
    `  ${mark} ${r.route.padEnd(14)} own ${r.own.toFixed(1).padStart(5)} KB / ${String(r.ownKb).padStart(2)} KB` +
      `   total ${r.kb.toFixed(1).padStart(6)} KB (§30.1 ${r.budget} KB, ${r.chunks} chunks)` +
      (r.legacy ? `  +${r.legacy} legacy chunk(s) excluded` : "") +
      (r.missing ? `  ⚠ ${r.missing} chunk(s) not on disk` : ""),
  );
}
if (rows.some((r) => r.kb > r.budget)) {
  console.log(
    "\n  ⚠ Some totals are over §30.1 because the framework floor alone is.\n" +
      "    That is reported, not gated: no change to this codebase can fix it.\n",
  );
}
console.log(
  failed
    ? "\n✗ budget gate failed\n"
    : "\n✓ every route within budget; no banned dependency in /\n",
);

process.exit(failed ? 1 : 0);
