/**
 * Static HTML audit — the machine-checkable half of the §37 launch checklist.
 *
 * §35 keeps automated testing deliberately light, and the a11y/SEO gates are
 * written as manual passes. A manual pass is the right tool for focus order and
 * colour, but it is the wrong tool for "every image has alt text on every route"
 * — that is a property of the output, it regresses silently, and re-checking it
 * by hand after every content change is exactly the work that stops happening.
 *
 * So this asserts the mechanical requirements against the prerendered HTML. It
 * needs no browser and no dependency (§22, brief §4). What it cannot see is
 * still manual: contrast, focus order, real-device layout, LCP.
 *
 * Run after `pnpm build`.
 */
import fs from "node:fs";
import path from "node:path";

const APP = path.join(process.cwd(), ".next", "server", "app");

if (!fs.existsSync(APP)) {
  console.error("✗ no build output — run `pnpm build` first");
  process.exit(1);
}

/**
 * Routes to audit, and what each one is.
 *
 * `chrome` records whether the route carries the site header and footer. Both
 * live in `src/app/(site)/layout.tsx`, and the two status pages sit outside that
 * group on purpose, so R8.1/R8.9 are only checked where they are actually
 * claimed. See docs/status.md.
 *
 * `contact` records whether the route carries the email/CV actions, and gates
 * R8.10 and R14.2 for the same reason: `/maintenance` carries neither while the
 * site is paused. Only `/maintenance` is `false` — the 404 keeps them, because
 * R15.1 requires the email there.
 */
const ROUTES = [
  { route: "/", file: "index.html", indexable: true, chrome: true, contact: true },
  {
    route: "/photography",
    file: "photography.html",
    indexable: true,
    chrome: true,
    contact: true,
  },
  // R7.2 — one case study stands in for all six; they share a single template.
  {
    route: "/work/chiro",
    file: path.join("work", "chiro.html"),
    indexable: true,
    chrome: true,
    contact: true,
  },
  // R31.1's canonical/OG do not apply: a 404 has no canonical URL and is
  // deliberately noindex. R15.1, R8.10 and R14.2 still do; R8.1/R8.9 do not,
  // because this route is chrome-free.
  {
    route: "/404",
    file: "_not-found.html",
    indexable: false,
    chrome: false,
    contact: true,
  },
  // A status page, same treatment as the 404 for chrome — no canonical, noindex,
  // and absent from the sitemap for the same reasons. It is the one route with
  // no contact actions, so R8.10/R14.2 are asserted in the negative below.
  {
    route: "/maintenance",
    file: "maintenance.html",
    indexable: false,
    chrome: false,
    contact: false,
  },
];

const failures = [];
const notes = [];

function check(route, id, ok, detail = "") {
  if (!ok) failures.push(`${route}  ${id}${detail ? ` — ${detail}` : ""}`);
  return ok;
}

/** Tags of a given name, as raw strings. */
const tags = (html, name) =>
  [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "g"))].map((m) => m[0]);

const attr = (tag, name) => tag.match(new RegExp(`${name}="([^"]*)"`))?.[1];

for (const { route, file, indexable, chrome, contact } of ROUTES) {
  const full = path.join(APP, file);
  if (!fs.existsSync(full)) {
    failures.push(`${route}  missing from build output (${file})`);
    continue;
  }
  const html = fs.readFileSync(full, "utf8");

  // ---- Global elements -----------------------------------------------------
  // R8.1 — persistent navigation. It is a sticky top bar (a
  // <nav aria-label="Main">), not a <header>, so this checks the nav exists
  // rather than the element the original top-header design happened to use.
  //
  // R8.1 and R8.9 are only claimed on the content routes: the status pages are
  // chrome-free by design, which is what `chrome` above records.
  if (chrome) {
    check(
      route,
      "R8.1 primary navigation present",
      /<nav\b[^>]*aria-label="Main"/.test(html),
    );
    check(route, "R8.9 footer present", /<footer\b/.test(html));
  } else {
    // Asserted rather than assumed. A status page that quietly regains chrome
    // — and with it the nav loop `/maintenance` exists to avoid — fails here.
    check(
      route,
      "status page carries no chrome",
      !/<nav\b[^>]*aria-label="Main"/.test(html) && !/<footer\b/.test(html),
    );
  }
  // R8.10 / R14.2 — the contact actions. Asserted where claimed, and asserted
  // absent where not: `/maintenance` carries neither while the site is paused,
  // and a maintenance page that grows a stray mailto or CV link should be a
  // deliberate act, not something that slips past a check nobody was making.
  if (contact) {
    check(route, "R8.10 real mailto: link", /href="mailto:[^"]+@/.test(html));
    check(
      route,
      "R14.2 CV link uses download attribute",
      /<a\b[^>]*href="\/cv\.pdf"[^>]*download=/.test(html),
    );
  } else {
    check(
      route,
      "R8.10/R14.2 no contact actions (page carries headline only)",
      !/href="mailto:[^"]+@/.test(html) && !/href="\/cv\.pdf"/.test(html),
    );
  }

  // R29.7 — the skip link must be the *first* focusable element, not merely
  // present, or it lands after other controls.
  const focusables = [
    ...html.matchAll(/<(?:a\b[^>]*href=|button\b)[^>]*>/g),
  ].map((m) => m[0]);
  check(
    route,
    "R29.7 skip link is the first focusable element",
    /#main/.test(focusables[0] ?? ""),
    focusables[0]?.slice(0, 70),
  );
  check(route, "R29.7 skip target exists", /id="main"/.test(html));

  // ---- Headings ------------------------------------------------------------
  const levels = [...html.matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1]));
  check(
    route,
    "R29.2 exactly one h1",
    levels.filter((l) => l === 1).length === 1,
    `found ${levels.filter((l) => l === 1).length}`,
  );

  let skipped = null;
  for (let i = 1; i < levels.length; i += 1) {
    if (levels[i] > levels[i - 1] + 1)
      skipped = `h${levels[i - 1]} → h${levels[i]}`;
  }
  check(
    route,
    "R29.2 heading levels never skip",
    skipped === null,
    skipped ?? "",
  );

  // ---- Images --------------------------------------------------------------
  const imgs = tags(html, "img");
  check(
    route,
    "R29.5 every image has an alt attribute",
    imgs.every((t) => /\balt=/.test(t)),
    `${imgs.filter((t) => !/\balt=/.test(t)).length} without alt`,
  );
  check(
    route,
    "R11.6 every image has explicit dimensions",
    imgs.every((t) => /\bwidth=/.test(t) && /\bheight=/.test(t)),
    `${imgs.filter((t) => !(/\bwidth=/.test(t) && /\bheight=/.test(t))).length} without width/height`,
  );

  // ---- §12.1 photography containment --------------------------------------
  // A correctness requirement, not a style note (brief §2). The gallery lives
  // under /photography/; the About portrait under /about/ is the one exception
  // R12.3 allows.
  //
  // v3.0 added a second exception, and it is carved out narrowly on purpose:
  // `/` now ends with a three-photograph teaser (R12.3 as amended), so the
  // images are allowed there — but only inside the section that renders them,
  // and only up to three. Exempting the route outright was the tempting version
  // and it is the wrong one: it would let the whole gallery quietly move onto
  // the homepage, which is the exact outcome R12.1 exists to prevent.
  if (route !== "/photography") {
    const gallery = imgs
      .map((t) => attr(t, "src") ?? "")
      .filter((src) => /(?:^|%2F|\/)photography(?:%2F|\/)/.test(src));

    if (route === "/") {
      const anchor = html.indexOf('id="photography"');
      const open = anchor === -1 ? -1 : html.lastIndexOf("<section", anchor);
      const next = anchor === -1 ? -1 : html.indexOf("<section", anchor + 1);
      const teaser =
        open === -1 ? "" : html.slice(open, next === -1 ? undefined : next);

      const inTeaser = gallery.filter((src) => teaser.includes(src));
      check(
        route,
        "R12.3 teaser carries at most 3 photographs",
        inTeaser.length > 0 && inTeaser.length <= 3,
        `${inTeaser.length}`,
      );
      check(
        route,
        "R12.1/R12.2 no gallery photograph outside the teaser",
        inTeaser.length === gallery.length,
        gallery
          .filter((src) => !teaser.includes(src))
          .slice(0, 2)
          .join(", "),
      );
    } else {
      check(
        route,
        "R12.1/R12.2 no gallery photograph outside /photography",
        gallery.length === 0,
        gallery.slice(0, 2).join(", "),
      );
    }
  }

  // ---- External links ------------------------------------------------------
  const external = [
    ...html.matchAll(/<a\b[^>]*href="https?:\/\/[^"]*"[^>]*>/g),
  ].map((m) => m[0]);
  const unsafe = external.filter(
    (t) =>
      !/rel="[^"]*noopener[^"]*"/.test(t) ||
      !/rel="[^"]*noreferrer[^"]*"/.test(t),
  );
  check(
    route,
    "R32.3 external links are noopener noreferrer",
    unsafe.length === 0,
    unsafe.slice(0, 2).join(" "),
  );

  // ---- R32.1 no third-party anything --------------------------------------
  const thirdParty = [
    ...html.matchAll(/<script\b[^>]*src="(https?:[^"]+)"/g),
  ].map((m) => m[1]);
  check(
    route,
    "R32.1 no third-party script",
    thirdParty.length === 0,
    thirdParty.join(" "),
  );

  // ---- Metadata ------------------------------------------------------------
  check(route, "R31.1 title", /<title>[^<]+<\/title>/.test(html));
  check(
    route,
    "R31.1 description",
    /<meta name="description" content="[^"]+"/.test(html),
  );
  if (indexable) {
    check(
      route,
      "R31.1 canonical",
      /<link rel="canonical" href="[^"]+"/.test(html),
    );
    check(route, "R31.1 og:title", /property="og:title"/.test(html));
    check(route, "R31.1 og:image", /property="og:image"/.test(html));
    check(route, "R31.1 twitter card", /name="twitter:card"/.test(html));
  } else {
    // R31.3 — for the two status pages: no canonical, no OG, and never indexed.
    // The label is deliberately generic; `route` is printed alongside it.
    check(route, "R31.3 is noindex", /noindex/.test(html));
  }
}

// ---- Route-specific ------------------------------------------------------
const home = fs.readFileSync(path.join(APP, "index.html"), "utf8");

// R31.4 — JSON-LD Person with the four fields the requirement names.
const ld = home.match(
  /<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/,
)?.[1];
if (!check("/", "R31.4 JSON-LD present", Boolean(ld))) {
  // nothing more to check
} else {
  let parsed = null;
  try {
    parsed = JSON.parse(ld);
  } catch {
    /* reported below */
  }
  check("/", "R31.4 JSON-LD parses", parsed !== null);
  if (parsed) {
    check("/", "R31.4 @type Person", parsed["@type"] === "Person");
    for (const field of ["name", "jobTitle", "alumniOf", "sameAs"]) {
      check("/", `R31.4 ${field}`, Boolean(parsed[field]));
    }
  }
}

// R9.5 — exactly three featured entries in the "Selected work" section.
//
// Scoped to that section on purpose: R9.5 is about the featured section — the
// one labelled by `featured-heading` — not about how many work links the
// document contains. (Both readings give 3 now that the homepage's collapsible
// "More work" disclosure is gone, but the slice keeps the check measuring the
// thing the requirement names.) The slice runs from that section to the next
// <section>.
const featuredSection = (() => {
  const start = home.indexOf('aria-labelledby="featured-heading"');
  if (start === -1) return "";
  const from = home.lastIndexOf("<section", start);
  const next = home.indexOf("<section", start + 1);
  return home.slice(from, next === -1 ? undefined : next);
})();
const featured = new Set(
  [...featuredSection.matchAll(/href="\/work\/([a-z0-9-]+)"/g)].map(
    (m) => m[1],
  ),
);
check(
  "/",
  "R9.5 exactly 3 featured entries (in Selected work)",
  featured.size === 3,
  `${featured.size} distinct: ${[...featured].join(", ")}`,
);

// R12.12 — the lightbox is code-split and must not be in the initial paint.
const photo = fs.readFileSync(path.join(APP, "photography.html"), "utf8");
check(
  "/photography",
  "R12.12 lightbox not in initial HTML",
  !/aria-modal|role="dialog"/.test(photo),
);

// R20.8 — lazy below the first row; the first row stays eager so it can be LCP.
const lazy = (photo.match(/loading="lazy"/g) ?? []).length;
const eager = (photo.match(/loading="eager"/g) ?? []).length;
check("/photography", "R20.8 gallery lazy-loads below the first row", lazy > 0);
notes.push(`/photography  ${eager} eager + ${lazy} lazy image(s)`);

// R20.6 — the gallery must not go through runtime optimization (Vercel quota).
const optimized = [
  ...photo.matchAll(/<img\b[^>]*src="(\/_next\/image[^"]*)"/g),
];
check(
  "/photography",
  "R20.6 gallery is not runtime-optimized",
  optimized.length === 0,
  `${optimized.length} image(s) via /_next/image`,
);

// R31.3 — sitemap and robots are generated from content.
const sitemap = path.join(APP, "sitemap.xml.body");
const robots = path.join(APP, "robots.txt.body");
if (check("/sitemap.xml", "R31.3 generated", fs.existsSync(sitemap))) {
  const xml = fs.readFileSync(sitemap, "utf8");
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  for (const expected of [
    "/",
    "/photography",
    "/work/chiro",
  ]) {
    check(
      "/sitemap.xml",
      `R31.3 lists ${expected}`,
      urls.some((u) =>
        u.replace(/\/$/, "").endsWith(expected.replace(/\/$/, "")),
      ),
    );
  }
  notes.push(`/sitemap.xml  ${urls.length} URL(s)`);
}
if (check("/robots.txt", "R31.3 generated", fs.existsSync(robots))) {
  const txt = fs.readFileSync(robots, "utf8");
  check("/robots.txt", "R31.3 references the sitemap", /[Ss]itemap:/.test(txt));
}

// ---- Report --------------------------------------------------------------
console.log("\nStatic HTML audit — §37, machine-checkable items\n");
for (const note of notes) console.log(`  · ${note}`);
if (notes.length) console.log("");

if (failures.length === 0) {
  console.log(`✓ ${ROUTES.length} routes audited, no violations\n`);
  console.log(
    "  Still manual (§35): contrast, focus order, keyboard pass through the\n" +
      "  lightbox, real-device layout at 375px, LCP, OG previews in Slack/LinkedIn.\n",
  );
  process.exit(0);
}

console.log(`✗ ${failures.length} violation(s):\n`);
for (const f of failures) console.log(`  • ${f}`);
console.log("");
process.exit(1);
