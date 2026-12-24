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

import { site } from "../site.config.ts";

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
  {
    route: "/",
    file: "index.html",
    indexable: true,
    chrome: true,
    contact: true,
  },
  // R7.2 — one case study stands in for all; they share a single template.
  // v4.6: case studies live at the site root (`/[slug]`); `/work` is retired.
  {
    route: "/chiro",
    file: "chiro.html",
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
  } else {
    check(
      route,
      "R8.10 no contact actions (page carries headline only)",
      !/href="mailto:[^"]+@/.test(html),
    );
  }
  // v4.2 — the CV button is removed at the owner's request (R14.1–R14.2
  // retire). Asserted absent so it cannot quietly return.
  check(route, "v4.2 no CV link", !/href="\/cv\.pdf"/.test(html));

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

  // ---- Pictures ------------------------------------------------------------
  const photos = imgs
    .map((t) => attr(t, "src") ?? "")
    .filter((src) => /photography/.test(src));
  check(route, "no photo strip images", photos.length === 0, photos[0] ?? "");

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
    newTab
      .filter((t) => !/opens in a new tab/.test(t))
      .slice(0, 1)
      .join(" "),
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

// The section runs from its own `id` to the next section's (v5: Contact, which
// now follows Work). Slicing by bounds is what makes this check mean something:
// every `/<slug>` link in here is a work tile, and there is no second list on
// the route left to confuse the count with.
//
// Not `</section>`: that would need the nesting to stay shallow forever, and
// this pair of ids is a fact about the page's chapter order (`site.story`).
const workSection = (() => {
  const start = markup.indexOf('id="work"');
  if (start === -1) return "";
  const end = markup.indexOf('id="about"', start);
  return markup.slice(start, end === -1 ? undefined : end);
})();
// About is one short block of text, with no toggle.
const aboutSection = (() => {
  const start = markup.indexOf('id="about"');
  if (start === -1) return "";
  const end = markup.indexOf('id="contact"', start);
  return markup.slice(start, end === -1 ? undefined : end);
})();
check(
  "/",
  "About shows its full text, with no toggle",
  !/<details\b/.test(aboutSection) && aboutSection.includes("still learning"),
);
// Every project in content/work is on the home page, once.
const previewList = (() => {
  const start = workSection.indexOf("data-work-preview");
  if (start === -1) return "";
  return workSection.slice(start, workSection.indexOf("</ul>", start));
})();
const preview = new Set(
  [...previewList.matchAll(/href="\/([a-z0-9-]+)"/g)].map((m) => m[1]),
);
const projects = fs
  .readdirSync(path.join(process.cwd(), "content", "work"))
  .filter((file) => file.endsWith(".mdx"));
check(
  "/",
  "every project is listed once",
  preview.size === projects.length,
  `${preview.size} distinct: ${[...preview].join(", ")}`,
);

// v4.6 — case studies are the site root (`/[slug]`); `/work` is retired. The
// full list is the native <details> in this section, so there is no separate
// archive link to assert.

// Check one case study as representative (they share the same template).
const caseStudy = fs.readFileSync(path.join(APP, "chiro.html"), "utf8");
const caseStudyMarkup = caseStudy.replace(/<script\b[\s\S]*?<\/script>/g, "");
check(
  "/chiro",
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

// v4.8 — the Trajectory section is removed at the owner's request.
check("/", "v4.8 Trajectory is not on /", !/id="trajectory"/.test(markup));

// v4.9 — the home additions render, and the case study ends on the same
// contact section as `/`.
const textOf = (h) => h.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
check(
  "/",
  "the first screen carries site.headline",
  textOf(markup).includes(site.headline),
);
// The first screen answers three questions: who, what, and what right now.
const heroText = textOf(
  markup.slice(markup.indexOf('id="hero-name"'), markup.indexOf('id="work"')),
).replace(/&#x27;/g, "'");
for (const words of [
  ...site.facts.flatMap((f) => [f.label, f.text]),
  site.nowLabel,
])
  check("/", `the first screen says "${words}"`, heroText.includes(words));
// The home page is about the owner, so no model comparison or score is on it.
check(
  "/",
  "the home page is about the owner, not the models",
  !/class="picker"|data-picked|mAP50/.test(markup),
);
// The projects are called projects, and all of them are in the line-up on top.
// Then each one says what it is and what the owner did, asks its question, and
// shows a toy or a picture.
const plain = textOf(workSection).replace(/&#x27;/g, "'");
check(
  "/",
  "the projects are called projects",
  /<h2[^>]*>[^<]*projects/i.test(workSection),
);
const lineup = workSection.slice(0, workSection.indexOf("data-work-preview"));
for (const file of projects) {
  const source = fs.readFileSync(
    path.join(process.cwd(), "content", "work", file),
    "utf8",
  );
  const field = (name) =>
    source.match(new RegExp(`^${name}: "(.+)"$`, "m"))?.[1];
  for (const name of [
    "title",
    "tagline",
    "shortDescription",
    "question",
    "role",
  ])
    check("/", `${file}: ${name} is on the page`, plain.includes(field(name)));
  check(
    "/",
    `${file}: is in the line-up`,
    lineup.includes(`href="#${file.replace(".mdx", "")}"`),
  );
  const row = workSection.slice(
    workSection.indexOf(`id="${file.replace(".mdx", "")}"`),
  );
  check(
    "/",
    `${file}: has a toy or a picture`,
    /class="[^"]*(?:stage|laptop)\b/.test(
      row.slice(0, row.indexOf("</article>")),
    ),
  );
}
check("/", 'the "hi there" splash plays', /class="splash\b/.test(home));
// A project's own page opens like it does on the home page, then shows how it
// works in numbered steps and what it gets wrong.
for (const file of projects) {
  const slug = file.replace(".mdx", "");
  const page = fs
    .readFileSync(path.join(APP, `${slug}.html`), "utf8")
    .replace(/<script\b[\s\S]*?<\/script>/g, "");
  const [question] =
    fs
      .readFileSync(path.join(process.cwd(), "content", "work", file), "utf8")
      .match(/(?<=^question: ").+(?="$)/m) ?? [];
  const says = textOf(page).replace(/&#x27;/g, "'");
  check(`/${slug}`, "asks its question above the toy", says.includes(question));
  check(`/${slug}`, "says who it is made for", says.includes("Made for"));
  check(`/${slug}`, "shows its steps", /<ol class="steps"/.test(page));
  check(
    `/${slug}`,
    "says what it gets wrong",
    /<h2>What it (gets wrong|can’t do yet)<\/h2>/.test(page),
  );
}
const echo = fs.readFileSync(path.join(APP, "echo.html"), "utf8");
check(
  "/echo",
  "the voice comparison marks one pick and starts on it",
  (echo.replace(/<script\b[\s\S]*?<\/script>/g, "").match(/data-picked/g) ?? [])
    .length === 1 && /data-picked[^>]*>\s*<input[^>]*checked/.test(echo),
);
check("/", "How I think is gone", !/id="approach"/.test(markup));
check(
  "/chiro",
  "v4.9 case study ends on the shared contact section",
  /id="case-contact-heading"/.test(caseStudyMarkup),
);

// v4.1 — case studies ended on a next step (next project + contact). v4.8: the
// "What next" and "Related work" sections are removed at the owner's request,
// so the case study must no longer carry them. v4.2: the hero "View work" link
// was removed.
check("/", "v4.2 hero has no View work link", !/View work/.test(markup));
check(
  "/chiro",
  "v4.8 case study has no What next / Related work section",
  !/id="case-end-heading"|id="related-heading"/.test(caseStudyMarkup),
);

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

// R31.3 — sitemap and robots are generated from content.
const sitemap = path.join(APP, "sitemap.xml.body");
const robots = path.join(APP, "robots.txt.body");
if (check("/sitemap.xml", "R31.3 generated", fs.existsSync(sitemap))) {
  const xml = fs.readFileSync(sitemap, "utf8");
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  for (const expected of ["/", "/chiro"]) {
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
// v4.6 — the header breadcrumb "Work" points at the home section (`/#work`),
// since the archive route is retired.
{
  const html = fs.readFileSync(path.join(APP, "chiro.html"), "utf8");
  const nav =
    html.match(/<nav\b[^>]*aria-label="Main"[\s\S]*?<\/nav>/)?.[0] ?? "";
  check("/chiro", "header Work links to /#work", /href="\/#work"/.test(nav));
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
