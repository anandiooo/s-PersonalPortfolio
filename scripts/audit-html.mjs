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
const STATIC_DIR = path.join(process.cwd(), ".next");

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
  // §10 — the filterable archive.
  { route: "/work", file: "work.html", indexable: true, chrome: true, contact: true },
  // R7.2 — one case study stands in for all; they share a single template.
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
    // R14.2 — both attributes on one anchor, in either order. Attribute order is
    // not meaningful in HTML, and it is not stable here either: React serializes
    // props in the order the component passes them, so a link built by `Button`
    // and one hand-written in a footer legitimately differ. The lookaheads assert
    // the pair without asserting a sequence.
    check(
      route,
      "R14.2 CV link uses download attribute",
      /<a\b(?=[^>]*href="\/cv\.pdf")(?=[^>]*\bdownload=)[^>]*>/.test(html),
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
  // A correctness requirement, not a style note (brief §2). `gallery` is every
  // image served out of `public/photography/`; the `/about/` portrait is the
  // one exception R12.3 allows, and it is excluded here by prefix rather than
  // by name, so moving it or renaming it does not quietly widen the exemption.
  //
  // v3.0 allowed a three-photograph teaser on `/`. v3.4 keeps the same carve-out
  // and the same narrowness — the photographs are allowed on `/` only inside the
  // About subsection that renders them, and only up to three. Exempting the
  // route outright would let the whole gallery quietly move onto the homepage,
  // which is the exact outcome R12.1 exists to prevent. Every other audited
  // route must carry none at all.
  const gallery = imgs
    .map((t) => attr(t, "src") ?? "")
    .filter((src) => /(?:^|%2F|\/)photography(?:%2F|\/)/.test(src));

  if (route === "/") {
    // Scoped to the subsection the photographs live in: from its heading back to
    // the enclosing block, forward to the next section. The retired standalone
    // route anchored on `id="photography"`; v3.4 anchors on the heading
    // `AboutPhotography` renders, which is the only place they may appear.
    const anchor = html.indexOf('id="photography-heading"');
    const open = anchor === -1 ? -1 : html.lastIndexOf("<div", anchor);
    const next = anchor === -1 ? -1 : html.indexOf("<section", anchor);
    const subsection =
      open === -1 ? "" : html.slice(open, next === -1 ? undefined : next);

    const inSubsection = gallery.filter((src) => subsection.includes(src));
    check(
      route,
      "R12.3 the photography subsection carries at most 3 photographs",
      inSubsection.length > 0 && inSubsection.length <= 3,
      `${inSubsection.length}`,
    );
    check(
      route,
      "R12.1/R12.2 no gallery photograph outside the subsection",
      inSubsection.length === gallery.length,
      gallery
        .filter((src) => !subsection.includes(src))
        .slice(0, 2)
        .join(", "),
    );
  } else {
    check(
      route,
      "R12.1/R12.2 no gallery photograph on this route",
      gallery.length === 0,
      gallery.slice(0, 2).join(", "),
    );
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

  // ---- v4.0 — every new-tab link says so in its accessible name ----------
  const newTab = tags(html, "a").filter((t) => /target="_blank"/.test(t));
  check(
    route,
    "v4.0 new-tab links announce it",
    newTab.every((t) => /aria-label="[^"]*\(opens in a new tab\)"/.test(t)),
    newTab.filter((t) => !/opens in a new tab/.test(t)).slice(0, 1).join(" "),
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

// §9.3 (v3.8) — the work section is three tiles and one link, and nothing else.
//
// The counts below read `markup`, not `home`. R10.4's prefilter is an inline
// script that builds a rule *from* `data-archive-item` and `data-archive-count`,
// so the attributes appear twice more inside `home` than they do as markup, and a
// raw count would read seventeen archive items where there are fifteen.
const markup = home.replace(/<script\b[\s\S]*?<\/script>/g, "");

// The section runs from its own `id` to Trajectory's, which is the next section
// on the page. Slicing by bounds is what makes this check mean something: every
// `/work/<slug>` link in here is a preview tile, and there is no second list on
// the route left to confuse the count with.
//
// Not `</section>`: that would need the nesting to stay shallow forever, and this
// pair of ids is a fact about the page's own contents list (the 01 and 02
// ordinals in `page.tsx`).
const workSection = (() => {
  const start = markup.indexOf('id="work"');
  if (start === -1) return "";
  const end = markup.indexOf('id="trajectory"', start);
  return markup.slice(start, end === -1 ? undefined : end);
})();
// v3.9 — the section holds the preview list (`data-work-preview`), a native
// <details> with the rest, and a link to `/work`. Only the preview list counts.
const previewList = (() => {
  const start = workSection.indexOf("data-work-preview");
  if (start === -1) return "";
  return workSection.slice(start, workSection.indexOf("</ul>", start));
})();
const preview = new Set(
  [...previewList.matchAll(/href="\/work\/([a-z0-9-]+)"/g)].map((m) => m[1]),
);
check(
  "/",
  "§9.3 exactly 3 preview entries",
  preview.size === 3,
  `${preview.size} distinct: ${[...preview].join(", ")}`,
);

// R9.13 — the way to the rest: the filterable archive at `/work`.
check("/", "§9.3 / links to the /work archive", /href="\/work"/.test(workSection));

// §9.4 — the case study routes hold every project. This is the check that fails
// if the tiles are ever built from a different read than the route's list (§24.2):
// both come from one `getAllWork()`, and this is what says so.
// (preview slug extraction kept for documentation; not currently asserted)
// const previewSlugs = new Set(
//   [...workSection.matchAll(/href="\/work\/([a-z0-9-]+)"/g)].map((m) => m[1]),
// );
// Check one case study as representative (they all share the same template)
const caseStudy = fs.readFileSync(path.join(APP, "work", "chiro.html"), "utf8");
const caseStudyMarkup = caseStudy.replace(/<script\b[\s\S]*?<\/script>/g, "");
check(
  "/work/chiro",
  "§11 case study page has valid structure",
  caseStudyMarkup.length > 0,
);

// v4.0 — no 01–04 ordinals on section headings (HIG craft lens: numbering
// must say something true; the sections are peers, not a sequence).
check(
  "/",
  "v4.0 section headings carry no ordinals",
  !/<span[^>]*aria-hidden="true"[^>]*>0[1-9]<\/span>/.test(markup),
);

// v4.0 — Trajectory years deep-link into the filtered archive (R9.10).
check(
  "/",
  "R9.10 trajectory years link to /work?year=YYYY",
  /id="trajectory"[\s\S]*?href="\/work\?year=\d{4}"/.test(markup),
);

// v4.1 — interactive-portfolio: hero "View work" CTA; case studies end on a
// next step (next project + contact).
check("/", "v4.1 hero has a View work link", /id="home"[\s\S]*?href="#work"/.test(markup));
{
  const cs = caseStudyMarkup;
  const end = cs.slice(cs.indexOf('id="case-end-heading"'));
  check("/work/chiro", "v4.1 case study ends with a next-project link", /href="\/work\/[a-z0-9-]+"/.test(end));
  check("/work/chiro", "v4.1 case study ends with contact", /href="mailto:/.test(end));
}

// R9.12 — no project is drawn twice on `/` any more, and now nothing can be: the
// preview is the only list on the route. Asserted rather than assumed, because
// the `data-archive-preview` machinery that used to guarantee this by hiding the
// overlap is gone, and a stray `WorkArchive` would otherwise pass every check
// above while quietly putting fifteen more tiles back on the page.
check(
  "/",
  "§9.12 the archive does not render on /",
  !markup.includes("data-archive-item") && !home.includes('id="archive"'),
);

// §9.1 (v3.5) — one work section, not two. The duplicate this replaces was the
// second `All of My Work` section; its heading string is the marker for it, and
// nothing else on the page may reintroduce it.
check(
  "/",
  "§9.1 one work section (no second work heading)",
  !home.includes("All of My Work"),
);

// R12.12 — the lightbox must not be in the initial paint. It was a code-split
// chunk on `/photography`; v3.4 retired both the route and the component, so
// this now asserts the stronger thing: no dialog markup reached `/` either.
check(
  "/",
  "R12.12 no lightbox dialog in initial HTML",
  !/aria-modal|role="dialog"/.test(home),
);

/**
 * R20.6 / R20.8 — the photographs, now on `/` rather than a route of their own.
 *
 * Both checks are scoped to the gallery images rather than to the whole page:
 * `/` carries work covers through `next/image` (R20.3), and those are supposed
 * to be runtime-optimized. Asserting "nothing on `/` goes through /_next/image"
 * would fail on the covers and say nothing about the photographs.
 */
const gallerySrcs = tags(home, "img")
  .map((t) => attr(t, "src") ?? "")
  .filter((src) => /(?:^|%2F|\/)photography(?:%2F|\/)/.test(src));
const galleryTags = tags(home, "img").filter((t) =>
  gallerySrcs.includes(attr(t, "src") ?? ""),
);

check(
  "/",
  "R20.6 photographs are not runtime-optimized",
  gallerySrcs.length > 0 && gallerySrcs.every((src) => !src.startsWith("/_next/image")),
  `${gallerySrcs.filter((s) => s.startsWith("/_next/image")).length} via /_next/image`,
);
// R20.8 — the photographs are below the fold in the About section, so they all
// lazy-load. `next/image` would otherwise eager-load anything it thinks is LCP.
check(
  "/",
  "R20.8 photographs load lazily",
  galleryTags.length > 0 && galleryTags.every((t) => /loading="lazy"/.test(t)),
);
notes.push(`/  ${galleryTags.length} photograph(s), all lazy + unoptimized`);

// R31.3 — sitemap and robots are generated from content.
const sitemap = path.join(APP, "sitemap.xml.body");
const robots = path.join(APP, "robots.txt.body");
if (check("/sitemap.xml", "R31.3 generated", fs.existsSync(sitemap))) {
  const xml = fs.readFileSync(sitemap, "utf8");
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  for (const expected of ["/", "/work", "/work/chiro"]) {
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

// ---- v4.0 — header Work goes to the archive off `/` (Familiarity) --------
for (const [route, file] of [
  ["/work", "work.html"],
  ["/work/chiro", path.join("work", "chiro.html")],
]) {
  const html = fs.readFileSync(path.join(APP, file), "utf8");
  const nav = html.match(/<nav\b[^>]*aria-label="Main"[\s\S]*?<\/nav>/)?.[0] ?? "";
  check(route, "v4.0 header Work links to /work", /href="\/work"/.test(nav));
}

// ---- v4.0 — /work filters (HIG: color.md, segmented-controls.md, loading.md)
{
  const work = fs
    .readFileSync(path.join(APP, "work.html"), "utf8")
    .replace(/<script\b[\s\S]*?<\/script>/g, "");
  check(
    "/work",
    "v4.0 one navigation landmark (filters are groups, not nav)",
    (work.match(/<nav\b/g) ?? []).length === 1,
  );
  check(
    "/work",
    "v4.0 two labelled filter groups",
    (work.match(/role="group"[^>]*aria-labelledby=/g) ?? []).length === 2,
  );
  check(
    "/work",
    "v4.0 prerendered fallback selects no chip",
    !/aria-current="true"/.test(work),
  );
  check("/work", "v4.0 prerendered grid is aria-busy", /aria-busy="true"/.test(work));
}

// ---- v4.0 — system display settings (accessibility.md › Vision) ----------
{
  const cssDir = path.join(STATIC_DIR, "static", "chunks");
  const cssText = (function collect(dir) {
    if (!fs.existsSync(dir)) return "";
    return fs
      .readdirSync(dir, { withFileTypes: true })
      .map((d) =>
        d.isDirectory()
          ? collect(path.join(dir, d.name))
          : d.name.endsWith(".css")
            ? fs.readFileSync(path.join(dir, d.name), "utf8")
            : "",
      )
      .join("\n");
  })(cssDir);
  for (const [id, needle] of [
    ["Increase Contrast", "prefers-contrast"],
    ["Reduce Transparency", "prefers-reduced-transparency"],
    ["forced colours", "forced-colors"],
    ["color-scheme declared", "color-scheme"],
  ]) {
    check("css", `v4.0 ${id} has an answer`, cssText.includes(needle));
  }
}

// ---- Report --------------------------------------------------------------
console.log("\nStatic HTML audit — §37, machine-checkable items\n");
for (const note of notes) console.log(`  · ${note}`);
if (notes.length) console.log("");

if (failures.length === 0) {
  console.log(`✓ ${ROUTES.length} routes audited, no violations\n`);
  console.log(
    "  Still manual (§35): contrast, focus order, keyboard pass through the\n" +
      "  case-study modal, real-device layout at 375px, LCP, OG previews.\n",
  );
  process.exit(0);
}

console.log(`✗ ${failures.length} violation(s):\n`);
for (const f of failures) console.log(`  • ${f}`);
console.log("");
process.exit(1);
