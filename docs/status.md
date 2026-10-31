# Design & UX pass — status

_Last updated: 2026-09-20. Node v24.16.0, pnpm 11.5.0._

This is the plan-of-record for the design work done after the initial build, and
an honest ledger of what is finished, what is deliberately not, and what is
blocked. It complements `README.md` (which holds the detailed rationale for each
decision) rather than repeating it.

The SRS (`portfolio-srs-v2.0.md`) remains the source of truth. Where this work
departs from it, that is stated as a deviation, not hidden. **v3.0 through v3.8
are written into the SRS itself** (§1 below and §0a–§0g), so none of the passes
recorded here is a departure from anything.

---

## v4.1 — interactive-portfolio pass (2026-10-31)

Applied `docs/interactive-portfolio.md` (30-second test, hero formula, project
card elements, case-study structure, "visitors don't know what to do next").

- **Hero:** a "View work" link to `#work` beside the contact actions; Email
  stays the one filled action.
- **Cards:** the entry's `outcome` (results / proof of impact) returns as one
  line, on `/` and `/work`. Reverses the v3.3 removal.
- **Case-study end:** a "What next" block after Related work: project links
  again, a "Next project" card (archive order, wrapping), and the contact
  actions. Satisfies R11.1's "… → related → contact".
- **Code blocks:** keyboard-focusable, horizontal scroll, readable size.
- Not done, by decision: a `featured` pin (preview stays the three newest);
  testimonials (no section until there are real quotes).

---

## v4.0 — Apple HIG pass (2026-10-31)

Reviewed against `docs/apple-hig-skills/SKILL.md` (rated "Critical issues"
before this pass) and fixed in its order: accessibility, conventions, craft.
The SRS carries the full amendment at its head.

| Area | Change | HIG source |
| --- | --- | --- |
| Increase Contrast | `--text-muted` #52525b, `--border` #71717a; opaque header | `accessibility.md › Vision` |
| Reduce Transparency | header opaque, no blur (`reduce-transparency:` variant) | `liquid-glass.md`, `materials.md` |
| Forced colours | Highlight focus ring, Highlight selected chip, current Trajectory dot | `color.md › Inclusive color` |
| Contrast headroom | muted #71717a → #696970 (4.63 → 5.21:1) | `accessibility.md › Vision` |
| Auto-darkening | `color-scheme: light` (dark mode declined) | `dark-mode.md` |
| Filter chips | check + weight on selected; labelled groups, not `<nav>`; neutral prerendered fallback | `toggles.md`, `segmented-controls.md`, `loading.md` |
| Header | Work → `/work` off `/`; 16px full-contrast labels; title truncates | `design-principles.md › Familiarity`, `typography.md` |
| Contact | labelled, accent-filled Email in Hero/Contact; hover fills; one icon language; new-tab labels | `buttons.md`, `icons.md` |
| Disclosure | one rotating chevron, "Show N more projects" | `disclosure-controls.md` |
| Cards | whole-tile focus highlight | `focus-and-selection.md` |
| Craft | 01–04 ordinals removed; plain-text badges; accent for actions only | SKILL craft lens, `color.md`, `branding.md` |
| Signature | Trajectory timeline | SKILL craft lens, `branding.md` |

New gates in `scripts/audit-html.mjs`: the four display-setting answers exist in
the shipped CSS; one nav landmark and two labelled groups on `/work`; no
selected chip and `aria-busy` in its prerendered fallback; header Work →
`/work` off `/`; every new-tab link announces it; no section ordinals; Trajectory
years link to `/work?year=`. `check-contrast.mjs` adds the selected-chip and
Increase Contrast pairs.

Not done, by decision: dark mode; a non-stock palette; a real portrait (still a
placeholder, so it cannot be the signature yet).

---

## v3.9 — hybrid routing, server chrome, quality gates (2026-10-31)

Supersedes the v3.8 modal design and the uncommitted one-page rollback.

| route          | what it is now                                                                 |
| -------------- | ------------------------------------------------------------------------------ |
| `/`            | one page: Hero, 01 Work (3 newest + `<details>` with the rest + link to `/work`), 02 Trajectory, 03 About, 04 Contact |
| `/work`        | static archive, filters synced to `?year=&type=` (chips are links; shareable)  |
| `/work/[slug]` | full-page case study; Related work (R11.8) restored                            |
| modal / `@modal` | **removed** — no intercepting routes                                          |

- **`/work` redirect removed** from `next.config.ts`. `/about` and `/photography`
  still 308 to `/#about`.
- **Filters.** `WorkArchive` (client) reads `useSearchParams` inside `<Suspense>`;
  the fallback is the unfiltered `ArchiveView`, so the static HTML carries all
  entries. Without JS a filter link loads the full list. Selected chips are
  `bg-accent text-surface` (the old `text-accent` on `bg-accent` was invisible).
- **Trajectory** links to `/work?year=YYYY` (non-numeric stages → `/work`).
- **Server chrome.** `(site)/layout.tsx` is a server component again. The
  case-study title is passed to `Header` as a slug → title map, so the breadcrumb
  is prerendered (no post-hydration flash). `BreadcrumbContext`,
  `CaseStudyBreadcrumb` and the `@modal` slot are deleted.
- **`WorkCard`** is shared by `/` and `/work`: `next/image` cover with `coverAlt`
  (previously a CSS background, so alt never rendered), labelled links with
  per-card `aria-label`. Links to `github.com/placeholder/*` are hidden
  (`lib/links.ts`) and never reach the client payload.
- **Contact.** `ContactActions` gains the CV download; the footer now carries
  `ContactActions`, so email + CV are on every content route (R8.10, R14.2).
- **SEO.** Person `sameAs` includes Instagram; case studies emit `CreativeWork`
  + `BreadcrumbList`; `/work` emits `CollectionPage`; `manifest.ts` and
  `apple-icon.tsx` (rendered with `next/og`, no sharp). `/work` is in the sitemap
  (0.9) and has an OG card.
- **`site.url` guard.** `scripts/validate-content.ts` warns (never fails) while
  `site.url` is `example.com`.
- **Dead code removed:** `Lightbox.tsx`, `getWorkByYear`.
- **Tooling.** Vitest (`pnpm test`, in `verify`), `.github/workflows/ci.yml`
  (lint, typecheck, test, build, audit:html; budget report-only). Node engine
  `>=22.18.0`. Stray `package-lock.json` removed.

Gate state at v3.9: lint, typecheck, test (33), build, audit:html (5 routes) and
contrast green. `pnpm budget` still red on the framework floor (131.2 KB vs the
120 KB row); project JS is 9.8 KB on `/`, 11.5 KB on `/work`, 10.1 KB on a case
study.

Earlier sections below describe v3.0–v3.8 and are kept as history.

---

## How to check any claim in this document

Everything marked "verified" below was checked with one of these, not asserted:

| Command                   | What it proves                                                                                           |
| ------------------------- | -------------------------------------------------------------------------------------------------------- |
| `pnpm verify`             | lint → typecheck → build → `audit:html` → budget, in order                                               |
| `pnpm run audit:html`     | §37 machine-checkable items on the built HTML (a11y, SEO, containment, R10.4 prefilter, colour contrast) |
| `pnpm layout`             | Real-viewport geometry at 375×667 — R9.1 fold, R28.7 targets, R28.8 overflow (headless Chrome)           |
| `pnpm run layout:desktop` | The same at 1440×900                                                                                     |
| `pnpm budget`             | Per-route gzipped JS vs §30.1, and the R27.5 dependency ban                                              |
| `bash scripts/check-maintenance.sh` | The `SITE_MODE` pause in both directions, plus the exclusions that must keep serving (v3.4)     |

Current state: **every gate green except `pnpm budget`**, which is red for a
reason no code change can fix (see _Blocked_).

---

## Implemented

### 0. The one-page restructure — the §v3.0 amendment

Your call, 2026-09-19: the site reads as **one page**, and the navbar scrolls
between sections instead of navigating. A case study opens as a **modal over a
blurred backdrop**. The SRS was amended to v3.0 in the same commit — §7, §8.1,
§9.1, §10, §11, §12, §13, §23, §25, §27, §29, §30.1, §31, §33 and §37 — because
you own it and because a spec describing a site that no longer exists is worse
than no spec.

The shape, and the two things that survive it:

| route            | what it is now                                                       |
| ---------------- | -------------------------------------------------------------------- |
| `/`              | the whole site — `#home` `#work` `#archive` `#trajectory` `#about` `#photography` |
| `/work/[slug]`   | case study. **Full page** on a direct visit or reload; **modal** when opened from `/` |
| `/photography`   | the gallery, unchanged                                                |
| `/work`, `/about`| **gone** — 301 to `/#work` and `/#about`                              |

_Superseded in part by §0c, 2026-09-20: `/` no longer carries a `#photography`
anchor and `/photography` is gone (308 to `/#about`). The table is left as the
record of what v3.0 shipped._

- **The modal is intercepting routes.** A route under `@modal` matched with
  `(.)work/[slug]` catches a soft navigation and renders the dialog; a hard load
  falls through to the real route. `@modal` is a *slot*, not a segment, which is
  why the matcher is `(.)` and not `(.)/(site)/`. `default.tsx` is mandatory —
  without it a hard load of `/` 404s on an unmatched slot.
- **`/work/[slug]` was kept deliberately**, and it is the whole point of doing
  this with interceptions rather than by deleting the routes. §6.2 ranks link
  previews above search ranking, and a modal cannot be pasted into LinkedIn. The
  page and the modal render **one body component** (`CaseStudyContent`), so they
  cannot drift (R11.9).
- **The modal reuses the lightbox's focus-trap**, not a new one — Esc, Tab
  cycling, focus restore, `aria-modal`, scroll lock, backdrop click. It is the
  only proven a11y pattern in the codebase and a second implementation is how
  the two drift apart.
- **Photography keeps its containment.** `/` ends with three stills and the
  R12.4 text link; the gallery stays at `/photography`. R12.1 and R12.2 are
  untouched — a teaser is not a hero, a background or a divider, and it sits far
  below the fold. The teaser is **not** `PhotoGrid`, which is a client component
  and would have broken R25.1 (R12.14).
- **R25.1 was exactly full in v3.0** — `/` mounted Header, Reveal and
  `WorkArchive`, 3 of 3. The scroll-spy went into the already-client Header
  rather than a component of its own, and the modal is never mounted on `/`
  because the slot's `default.tsx` is server-rendered null (R11.13). **v3.1
  gives a slot back** — see §0a below; `/` is now 2 of 3.
- **`scroll-behavior: smooth` is now on**, reversing a v1.1 reading of R27.2.
  R27.2 prohibits taking the scroll gesture away from the reader; smooth
  scroll-to-anchor does not. `prefers-reduced-motion` still forces `auto`.
  §27's amendment records the reading and the reasoning.

_Verified:_ `pnpm typecheck` clean. `pnpm build`, `pnpm run audit:html` and
`pnpm budget` re-run against the new route map — see _Verification_ below for
what the last run reported.

### 0a. Card and modal restyle — the v3.1 amendment

Your call, 2026-09-19: the work cards should look like the Apple tile in
`docs/design/chrome_mutJbw3DRR.png` — eyebrow, headline, body, image, and a
**circular `+` in the bottom corner** — and clicking one should open the case
study in the panel from `docs/design/chrome_y6jirb94cz.png`: a centred rounded
card over a heavily blurred page, `×` in its top-right corner.

Three decisions you locked:

| # | Answer |
| - | ------ |
| 1 | **Tiles everywhere** — featured 3-up at lg, archive 2-up at lg, both stacking below |
| 2 | **External links stay on the card** — the title link stretches over the tile, links sit above it |
| 3 | **Centred card, page scrolls** — the panel grows to its natural height; the whole overlay scrolls and the `×` sticks |

- **The `+` is decorative, and that is the whole trick.** The card must be
  clickable *and* hold external links, and nested links are invalid HTML — so
  there is no wrapping `<Link>`. The title link carries
  `after:absolute after:inset-0`, which spreads its hit area over the whole tile
  from a `relative` `<article>`; the Code/GitHub links get `relative z-10` to
  stay above that overlay; and the `+` is an `aria-hidden` span with
  `pointer-events-none`, so a click on it falls through to the link underneath.
  It is markup, not a control — a second link to the case study would be a
  duplicate destination for a screen reader.
- **`WorkCard` stopped switching layouts.** `variant`, `hideHeader` and
  `headingLevel` are gone; both callers now want the same tile and only the grid
  differs, so the parent owns `sizes` (`next/image` cannot infer its own cell).
  Every R9.6 and R10.6 field survives — checked field by field, since that is
  what a restyle silently drops.
- **`Reveal` left `/`.** In a 3-up grid the first row is one visual unit, so
  revealing two thirds of it reads as a glitch — and R27.6 says a row that can
  sit above the fold carries no reveal. `Reveal` is not deleted: it is still
  imported by `CaseStudyContent`, off the homepage.
- **R25.1 is back to 2 of 3** (`Header`, `WorkArchive`). One slot is free. §25's
  amendment corrects the count; M10's "3 of 3" exit line stands as the record of
  what was true when it was met.
- **The `+` is not an R28.7 target.** `measure.mjs` measures `a[href], button`,
  and the `+` is a span; the title link keeps its own `min-h-11`.
- **Three §26 readings were narrowed, not repealed** (§26's amendment): R26.2's
  "no cards, borders, shadows" governs hierarchy *between sections*, which is
  unchanged — R26.7 records that a card is a surface, and that this is the only
  place one is permitted. No shadow was added anywhere. §26.2's "glassmorphism"
  is narrowed to *decorative* glassmorphism, legalising the `backdrop-blur` the
  Header and Lightbox already shipped with. R26.6 is resolved by taking the
  reference's shape and not its airiness: the tile uses the site's own spacing
  steps, not Apple's.
- **No new client component, no new dependency, no new token.** `globals.css` is
  untouched — `backdrop-blur-xl` is core Tailwind.

_Verified:_ `pnpm typecheck` clean. `pnpm build`, `pnpm layout` and `pnpm budget`
re-run against the restyled tree — see _Verification_.

### 0b. Fewer fields, and two selects — the v3.3 amendment

Your call, 2026-09-19: the cards carried too much and the archive's controls took
two rows to say one thing. Cutting is what makes them clean. Asked which of the
card's six blocks to take off, you named two — **role · team · duration** and
**outcome** — and left the eyebrow, title, one-liner, technologies and cover
alone. The controls became **one row: the count on the left, two selects on the
right**.

- **The two cuts are not the same cut.** Role, team size and duration are all
  three already on §11.1's hero, so the line was the card repeating the case
  study one click away. Outcome has no second home: it stays in the frontmatter
  and still validates (§17.1, §34), and each entry's `## Result` section carries
  the substance, but no template renders the field itself any more. If that
  turns out to be the wrong trade it is one conditional in `WorkCard` to undo.
- **The archive is where it shows.** §9.3 renders three tiles; §10 renders all
  fifteen, so the two lines were fifteen times the noise there. Nothing about
  the grid, the `+`, the stretched link or the external links changed.
- **Two selects, not one.** R10.4's deep link carries a type *and* a year
  (`/?year=2025&type=ai#archive`). One `<select>` with both sets as option
  groups could hold only one at a time, so a url with both would render a
  correctly filtered list whose control misreported the state — a worse failure
  than the clutter it fixed. You picked this over the single-control version.
- **Native, and that is the whole trick.** Keyboard handling, type-ahead, the
  touch picker and the announcement come from the platform; a custom listbox
  would be a focus trap, an outside-click handler and a roving tabindex
  rebuilding what already ships. `appearance-none` plus a chevron SVG is the
  entire restyle — the pulldown arrow is the one part of a `<select>` the design
  language cannot reach.
- **R29.6 was a mechanism, not a requirement.** It said "chips expose
  aria-pressed"; a select announces its own value, so there is nothing to press.
  It now reads "filter controls expose their active state", and R29.9 is met
  *more* plainly than before — the control spells out "product" or "2026"
  instead of relying on the accent fill the chips used.
- **The active state drops the accent.** R26.1 keeps the accent for links and
  CTAs, so a set control reads full-contrast against a muted placeholder. The
  chips' `bg-accent` fill was the one place the accent was decoration.
- **`ArchiveItem` narrowed with it.** It is the RSC boundary for the client-side
  list, so `role`, `teamSize`, `outcome`, `context` and the raw dates were being
  serialised for every entry to draw pixels nobody sees (R25.1). `year` stays —
  R10.2's controls select on it, and the eyebrow reads it instead of parsing a
  date.
- **The prefilter is untouched.** R10.2 and R10.4 select on `data-archive-item`,
  `data-type` and `data-year` on the `<li>`, not on the card or the controls.
- **No new client component, no new dependency, no new token.** `globals.css` is
  untouched; `WorkArchive` was already a client component, and a `<select>` adds
  no JS of its own. R25.1 stays at 2 of 3.

_Verified:_ `pnpm typecheck` and `pnpm lint` clean; `pnpm build` and
`pnpm audit:html` re-run — see _Verification_.

### 0c. Refinement pass — the v3.4 amendment

Your call, 2026-09-20, and the largest single pass so far: nine changes to the
page, one of them with a mechanism in it. The SRS was amended to v3.4 in the
same commit — §1.2, §4, §5, §7, §8.1, §8.3, §9.1, §9.2, §9.3, §10, §12, §13,
§14, §20.2, §23, §25, §27, §28, §29, §30.1, §30.2, §31, §33, §37, §38, §39, §40
and Appendix B.

The page now reads HERO → 01 LATEST WORK → 02 ALL OF MY WORK → 03 TRAJECTORY →
04 ABOUT → 05 CONTACT. Two section names changed and one section number did:

| what changed | from | to |
| ------------ | ---- | -- |
| section 01's heading | Selected Work | **Latest Work** |
| the archive's heading and the exit link label | Everything / "All work" | **All of My Work** |
| the contact section's ordinal | 06 | **05** |

- **Availability left the site.** `site.availability` was deleted from
  `site.config.ts` outright rather than reworded, and its four consumers with it
  — the hero, About's contact block, `/`'s metadata description, and
  `personJsonLd().description`. The replacement everywhere is
  `` `${site.role}, ${site.focus}.` ``, which leads with what the site is rather
  than with a status that can go stale inside a search result. **R8.12 and R38.1
  are retired**, and R14.3 is annotated and ungoverned: all three existed to keep
  one string honest across four render sites, and there is nothing left to
  disagree. It is deliberately not replaced by "open to opportunities", which
  §9.2's own prohibition rules out — that sentence would still be true written by
  someone else.
- **The three contact actions are one group.** `ContactActions` renders Email,
  CV and GitHub as three buttons on one `<ul>`, with inline SVG icons and an
  external-link arrow that appears on hover. Before this the hero hand-rolled a
  plain GitHub link beside two buttons while the contact section rendered three,
  so the same three destinations were two different objects that happened to sit
  near each other. The old `size` and `compact` props are gone — every call site
  now wants the same thing. Still a **server component**: `Button` renders an
  anchor and the hover state is CSS, so none of the restyle bought a boundary.
  §8.3's table changed in one row with it: the case study footer carries all
  three actions now, not just the email.
- **The hero is a full screen.** `min-h-[calc(100dvh-3.5rem)]` — the viewport
  minus the sticky bar — with the About portrait in a second column at `lg` and
  stacked below it. **The portrait is deliberately second in source order**, and
  that is the load-bearing decision: at 375×667 the fold contains the name, the
  role line, the current build and all three actions, and it is the portrait that
  falls below. Measured: the GitHub action's bottom edge is 567px at 375×667;
  at 1440×900 all three actions sit at 627px. **R9.3 is amended, not repealed** —
  the portrait moved from About to the hero, so `/` still carries exactly one,
  and §12's containment is intact. R9.1 is met on the device it names, and so is
  §5's "making the visitor scroll to learn what I do": the hero is the one
  scroll M2 budgets for, and a second full-screen section would break it.
- **The archive's cards are denser and the grid is 3-up.** `WorkCard` gained a
  `dense?: boolean` used only by `WorkArchive`: smaller padding, tighter inner
  gaps, the one-liner at metadata size, and a 16:9 cover. **The title keeps its
  type size** — that is what a card is for, and shrinking it would have made the
  denser grid a worse index rather than a tighter one. §10's grid went
  `sm:grid-cols-2 lg:grid-cols-3`, so six entries fit two rows where they took
  three. `gap-s-6` is unchanged: the tiles shrank, the room between them did not.
- **Photography folded into About and the route is gone.** `AboutPhotography`
  renders an `h3` subsection — one heading, one sentence, three photographs from
  `getPhotos()`, inert, lazy, `unoptimized`. It sits between Activities and the
  contact block. `/photography` is **308 to `/#about`**, the nav is three items
  (Home · Work · About), and the route left the sitemap, the `/og` params and the
  recovery list. **R8.5, R12.5 and R12.6–R12.11 retire with the route**; R12.1,
  R12.2 and R12.3 are untouched, because they were always about where photography
  may appear, and it now appears in one place, four sections down, with no link
  and no lightbox. The heading is `site.photography.heading` ("A little more
  about me") and not the word "Photography", because the subject is the person.
  `content/photography/gallery.json` and `blur.json` are unchanged, and so is
  every R20.5–R20.8 pipeline rule — the photographs render on `/` exactly as they
  rendered on their own route.
- **The closing section is a statement.** `site.contact.headline` ("Let's build
  something that ships.") renders as a display heading via `SectionHeading`'s new
  `size="large"`, with `site.contact.body` as the supporting line under it. It
  was a section label with a note; it is now the page's one piece of copy that
  argues for the action §2.1 says the site exists to produce.
- **`SITE_SECTIONS` is deleted** and the `/og` route no longer generates section
  cards; `generateStaticParams` is the home card plus one per work entry, which
  is the set of cards anything actually links to. The card footer renders the
  hostname where it used to render `site.availability`.

**The maintenance switch moved out of `next.config.ts` and into
`src/proxy.ts`, and this is the change worth reading twice.** The old switch was
a `redirects()` entry, and `next.config.ts` is evaluated **once at build time**
and baked into the build's routes manifest. Two consequences followed, and only
one of them was known when it shipped: switching the pause *off* needed a whole
rebuild (documented as a cost), and the inverse — `/maintenance` → `/` while the
site is live — **could not be expressed at all**. A one-way switch is half a
switch.

- **`proxy.ts`, not `middleware.ts`.** Next 16 renamed the file and the exported
  function, and the new one defaults to the **Node.js runtime**. That matters
  here: only `NEXT_PUBLIC_*` variables are inlined at build time, and `SITE_MODE`
  is not one, so a Node-runtime proxy reads it **per request**. `SITE_MODE` is
  now an environment change rather than a deploy.
- **307, never 308.** A cached pause would outlive being switched off — the one
  failure mode a pause button must not have. The three retired-route redirects
  stay `permanent: true` (308), because those are not meant to expire; the
  distinction is the whole point of the pair.
- **The matcher excludes what must keep serving**: `/_next/` (a paused site
  still styled), `/og/` (a link pasted into Slack still previews), and anything
  carrying a file extension, so `/cv.pdf` and `/robots.txt` pass through. The
  same `path-to-regexp` nesting limit that made the old `source` fragile applies
  here, which is why the extension exclusion is a flat dot rule and not a group.
- **Ordering is deliberate.** Config redirects run *before* the proxy, so while
  paused `/work` and `/photography` first land on `/#work` and `/#about`, and the
  proxy then forwards those to `/maintenance` — two hops, terminating, not a
  loop. `/maintenance` itself is allowed through while paused, which is what
  stops the loop the other way.
- **There is no `SITE_MODE=null`.** "Unset" means "live"; `null` is not a mode.
- `scripts/check-maintenance.sh` is the smoke test. It runs `next start` once per
  mode on port 3111 and prints the status and `Location` for every route in the
  matrix. It is **not wired into `package.json`** — run it as
  `bash scripts/check-maintenance.sh`.

_Verified:_ `pnpm typecheck` clean, `pnpm lint` clean, `pnpm build` clean (53
static pages; `/photography` gone from the route list, `ƒ Proxy (Middleware)`
present). `pnpm run audit:html` clean on 4 routes. `pnpm run layout` and
`pnpm run layout:desktop` clean. `bash scripts/check-maintenance.sh` prints both
directions. **`pnpm budget` is red and was red before this pass** — see
_Blocked_; it is pre-existing and is an owner decision, not a v3.4 regression.

### 0d. One work section — the v3.5 amendment

2026-09-20, one structural change: **`01 LATEST WORK` and `02 ALL OF MY WORK`
are one section.** The SRS was amended to v3.5 in the same commit — §9.1, §9.3,
§10, §12, §17, §23, §24.1, §25, §29 and §33.

The page now reads HERO → **01 WORK** → 02 TRAJECTORY → 03 ABOUT → 04 CONTACT.
Two ordinals moved down by one; no section was deleted.

| what changed | from | to |
| ------------ | ---- | -- |
| section 01's heading | Latest Work | **Work** |
| section 02 | All of My Work (a section) | **`#archive`, a disclosure inside 01** |
| TRAJECTORY / ABOUT / CONTACT ordinals | 03 / 04 / 05 | **02 / 03 / 04** |
| the preview's size and source | 3, pinned by `priority: 1..3` | **6, three pinned then derived** |

- **The complaint was a count, not a name.** A reader met the three featured
  entries, then met the same three again at the head of an archive of fifteen,
  under a second heading with its own ordinal and its own rule. §4 already says
  photography must not read as a second thing competing with the work; two work
  sections competed with each other in exactly that way.
- **`getFeaturedWork()` is deleted.** It returned the three `priority` entries
  and threw unless there were exactly three. `getPreviewWork(n = PREVIEW_SIZE)`
  replaces it and sorts: `priority` (1..3, asc) → `in-progress` → newest
  `startDate` → newest `endDate` → slug. The build still fails on more than three
  priorities or two claiming the same slot — that is an authoring error, and the
  count never was.
- **What it selects today:** chiro, MOOKS, Weruh, Tetani, BeeSports, Implikasi.
  Five entries tie on both dates, so the slug tiebreak picks two of them — the
  one arbitrary step. `priority` is the lever: pinning a different entry moves it
  to the top and pushes one out. `pnpm validate` prints this list, in order,
  every run.
- **The archive replaces the preview rather than joining it.** Appending ten more
  below the six would have shown a project twice on the way to an archive that is
  supposed to be the whole body of work, and it would have broken the filter:
  `WorkArchive` narrows the list it renders, so a filter would have left the
  previewed entries on screen and the count line would have agreed with neither
  list. One CSS rule does the swap —
  `[data-work]:has(details[open]) [data-work-preview] { display: none }`.
  **Superseded by §0e (v3.6).** The doubling was real; deleting one list was the
  wrong answer to it. The section appends now, and the filter problem is solved
  by putting the six *in* the filtered list rather than by swapping lists.
- **`:has()` was chosen over a flex `order` swap**, which was the other way to do
  it without JavaScript. An `order` swap would put the summary ahead of the
  preview in **tab order**, which R28.4 forbids; `:has()` leaves the DOM in
  reading order and only moves the paint. **Superseded by §0e (v3.6)** as the
  mechanism — the rule keys off `data-filtered` now — and the rejection of the
  `order` swap stands unchanged, for the same reason.
- **The control is a native `<details>`/`<summary>`.** It is also the reason the
  pass costs no client component: `useState` plus a toggle handler would have
  spent `/`'s third slot, and R25.1 stays at **2 of 3**. What the trade gives up
  is a controllable animation and a `data-state` hook; what it buys is the
  toggle, the announcement, the keyboard behaviour and the no-JavaScript fallback,
  none of which a hand-rolled disclosure gets for less client code than the slot
  has. R9.12 (readable with JS off) came out of the trade rather than being a
  lucky by-product.
- **The prefilter gained a second job.** R10.4's guarantee was "no paint contains
  an unfiltered row"; behind a closed `<details>` the worse failure is a correctly
  filtered list nobody can see. The same parser-blocking script (still ordered
  before the list it hides) now sets `.open` when a filter is present **or** when
  `location.hash === "#archive"`. That second clause is for the unfiltered links
  the site actually publishes: the Trajectory strip's `NOW` stage, the 404's Work
  link, and every case study's back link. It checks `tagName === "DETAILS"`
  first, because §9.3's small-archive branch renders a plain `<div id="archive">`
  there and a silent no-op reads as a bug later.
- **`id="archive"` moved onto the `<details>`** and `id="work"` stayed on the
  `<section>`, so R8.5's nav target and R7.4's 301 landing point are both
  unchanged. Every published `#archive` link still resolves and now lands on the
  control that opens it.
- **No entrance animation**, for the reason v3.1 removed `Reveal`: R27.6 forbids
  animating what can sit above the fold, and the preview can. The only motion is
  the label swap ("View all work" ⇄ "Show fewer") and a 200ms chevron rotation,
  both collapsed by §27.4's `prefers-reduced-motion` override.
- **Two scripts moved with the requirement.** `audit-html.mjs` sliced the section
  by `aria-labelledby="featured-heading"` and asserted exactly 3 distinct work
  links; it now slices the preview by `data-work-preview` and asserts 6, plus
  that every work link on `/` is one the archive also lists — the check that fails
  if the two lists are ever built from different sources. `check-prefilter.mjs`
  grew `getElementById` and `location.hash` in its sandbox and now asserts, per
  case, whether the disclosure was opened; without those stubs the script would
  have thrown on its first line and been swallowed by its own `try/catch`, which
  would have read as a pass.
- **Both new counts read the markup with its scripts removed, and the slice ends
  at `<details`.** Both were the audit catching this document rather than the
  site: R10.4's prefilter is inline JavaScript whose source names
  `data-archive-item` twice and `data-archive-count` once, so a raw scan of `/`
  reads seventeen archive items where there are fifteen; and every card nests its
  own `<ul>` of evidence links, so a slice to the next `</ul>` closes card two,
  not the list, and the check reported 2 preview entries against the 6 the page
  actually renders. The disclosure is the honest end of the preview — it is the
  preview's next sibling and the id the prefilter already depends on.
- **`measure.mjs` opens the anchor before scrolling it.** The harness scrolls by
  id rather than by setting `location.hash`, so the prefilter's `#archive` clause
  never fires there and `pnpm layout home#archive` would have captured a collapsed
  summary row.

_Verified:_ the full table re-run on 2026-09-20 and recorded in the README's
_Verification status_. `pnpm typecheck` and `pnpm lint` clean; `pnpm validate`
passes with 5 warnings and prints the derived preview
(`chiro → mooks → weruh → tetani → beesports → implikasi`); `pnpm build` clean at
53 prerendered pages, unchanged, because this pass moved a section rather than a
route; `pnpm audit:html` clean over 4 routes with the three new §9.3/§9.4
assertions, and all nine `check-prefilter` cases pass; `pnpm layout`,
`layout:desktop` and `measure.mjs 375 667 home#archive` clean. `pnpm budget` is
red at 143.3 KB on `/` — a tenth of a kilobyte above v3.4, and unrelated to this
pass: it adds no client component and no dependency.

### 0e. Six stay, the rest append — the v3.6 amendment

2026-09-20, one behavioural change to the section v3.5 merged: **opening the
control no longer swaps the preview out.** The SRS was amended to v3.6 in the
same commit — §9.3, §10, §25, §33 and §37.

| state | v3.5 | v3.6 |
| ----- | ---- | ---- |
| closed | six tiles, "View all work" | unchanged |
| open | fifteen tiles, six gone | **the same six, unmoved, then nine** |
| filtered | archive alone, across 15 | unchanged |

- **The v3.5 argument was half right and its fix was wrong.** The doubling was
  real; the response was to delete one of the two lists rather than to stop
  drawing it twice. A control labelled "View all work" answers "show me more",
  and replacing what the reader is looking at with a different list moves the
  page under them in the same gesture. The duplication is now handled at the
  render, which is where it occurs.
- **The six are in the archive list too, marked `data-archive-preview`.** This is
  not belt-and-braces: `WorkArchive` narrows *the list it renders*, so an archive
  holding only the nine would answer a filter for `ai` with the ai entries that
  missed the preview, and report a count that reads like a total. A filter
  silently ignoring six of fifteen projects is the failure this pass exists to
  prevent, and it shows in no state except a filtered one.
- **The switch is two CSS rules on a section attribute**, not `:has()`. That was
  the obvious tool and it is the wrong question: `details[open]` and "a filter is
  active" are independent — a filtered deep link is both, `/#archive` is only the
  first — so keying off the disclosure would hide the preview for a reader who
  opened the section and touched nothing.

  ```
  [data-work]:not([data-filtered]) [data-archive-preview] { display: none }
  [data-work][data-filtered] [data-work-preview]           { display: none }
  ```

- **`data-filtered` has two writers and that is deliberate.** The R10.4 prefilter
  sets it on the first frame, in the same script that injects the hide rules, so
  a filtered deep link never paints the preview; `WorkArchive` takes it over from
  hydration in a layout effect, derived from `isFiltered`, which already existed.
  Neither writer is new machinery, and neither is a new client component — R25.1
  holds at **2 of 3**.
- **Collapsing clears the filter.** A filter hides the preview, so closing the
  disclosure on top of one would hide the preview, collapse the archive, and take
  the controls that undo the filter with it — leaving a heading and a row reading
  "View all work", recoverable only by reloading. `WorkArchive` listens for
  `toggle` and resets on close, which satisfies §12 ("returns the section to its
  initial state") and restores the URL with it.
- **`WorkSection` is unchanged in kind.** It is still a server component, still
  renders the same three imports, and gains exactly one prop. The naive
  implementation of this behaviour — `useState` for "expanded", archive rendered
  conditionally — would have spent `/`'s last client slot on a boolean the
  browser tracks for free.
- **R9.12 was amended rather than broken.** It read "the preview MUST NOT be
  drawn a second time while it is open", which against v3.6 would fail a page
  that is behaving correctly. What it is for is that no project is drawn twice,
  and that is what it says now. R9.14 is new and states the append.
- **Both scripts moved with the behaviour.** `audit-html.mjs` gained a third §9.3
  assertion — the archive marks exactly the previewed six — which is the check
  that fails if the marker lands on the wrong entries, hiding a project the
  preview never showed. `check-prefilter.mjs` grew `closest` in its disclosure
  stub and now asserts, per case, that the section was marked filtered exactly
  when a filter was present: one fact, so one may never be set without the other.
- **The new audit check reads the markup, not the script.** R10.4's prefilter is
  inline JavaScript whose *source* names `data-archive-item`, so the check splits
  on `data-archive-item` and reads each item's first `/work/` link — the same
  script-stripping the §9.3 preview count already needed (see §0d).

_Verified:_ the full table re-run on 2026-09-20 and recorded in the README's
_Verification status_. `pnpm typecheck` and `pnpm lint` clean; `pnpm build` clean
at 53 prerendered pages, unchanged; `pnpm audit:html` clean over 4 routes with
the new "archive marks exactly the previewed six" assertion, and all nine
`check-prefilter` cases pass; `pnpm layout`, `layout:desktop` and
`measure.mjs 1440 2400 home#archive` clean. The expanded state was read off a
screenshot rather than assumed: under the "Show fewer / All 15 projects, newest
first" row, the nine non-previewed tiles render — logicheck, ngalangin, sanisight,
ajarin, canomaly, ai-enfo, jalur-mimpi, schoolgenix, rungkad — followed by
`02 Trajectory` and `03 About`, with the six still in place above. `pnpm budget`
is red at 143.4 KB on `/` against a 131.2 KB framework floor, which is the
pre-existing §30.1 conflict and not this pass: first-party JS on `/` is 12.2 KB,
a tenth of a kilobyte above v3.5.

### 0f. The row leads the grid — the v3.7 amendment

2026-09-20, reversing v3.6's answer to the same question on the reader's
instruction: **opening the control sends the row to the top of the section.**
The SRS was amended to v3.7 in the same commit — §9.3, §10, §25, §27, §33 and
§37.

| state | v3.6 | v3.7 |
| ----- | ---- | ---- |
| closed | six tiles, "View all work" | unchanged |
| open | the same six, unmoved, then nine | **the row, then all fifteen** |
| filtered | archive alone, across 15 | unchanged |

- **The row does not move; the preview collapses.** `details[open]` and
  `[data-filtered]` are now one condition, because open and filtered are the
  same arrangement — the archive is the visible list. `:has()` reads the
  disclosure's own state, so `WorkSection` is still a server component. No
  `order` swap, no re-parenting, no script: the row is already the section's
  first element once what is above it is gone. **R25.1 holds at 2 of 3.**
- **The collapse is by grid track, not by height, and that is a finding rather
  than a preference.** `height: auto → 0` is the obvious implementation and it
  is not an animation in the installed Chrome (153.0.8010.48): `getKeyframes()`
  returns the right `[[0,"auto"],[1,"0px"]]` and a live transition exists, but
  `getComputedStyle().height` holds the start value for the full 240ms and then
  snaps. `opacity` on the same element interpolates normally, and `auto → 40px`
  snaps identically, which is what proved the keyword is the culprit rather than
  the transition. `grid-template-rows: 1fr → 0fr` on a one-row wrapper is an
  ordinary length and works. `min-height: 0` on the grid item is required, or
  its automatic minimum size pins the track open.
- **One rule was silently losing the cascade, and it was an accessibility bug
  before it was a motion bug.** The `display: none` that hides the preview was
  written in `@layer components`; Tailwind's `.grid` utility outranks every
  layer, so the tiles were never actually hidden — they sat at zero height, in
  the tab order and in the accessibility tree, and offered the reader a second
  copy of six links. No screenshot and no existing audit check could see it.
  The layout rules are now unlayered, which is stated where they live.
- **Nothing animates a position and nothing is re-parented.** A true FLIP is not
  available here: the preview is priority-first and the archive is newest-first,
  the tiles are non-dense against `dense`, and Framer Motion is forbidden on `/`
  by R27.5. R27.8 is new and states what is allowed instead — a transition inside
  §27's existing window, no animated position, and the transition must never be
  the only thing hiding the preview, so reduced motion and no-JS both land in the
  same layout.
- **R27.4 was read more strongly than the global override.** v3.7's motion lives
  entirely inside `@media (prefers-reduced-motion: no-preference)`, so under
  `reduce` the declarations are absent rather than overridden by a 0.01ms
  duration. Same for the disclosure's own content fade, which is also new:
  `<details>`' native `content-visibility: hidden` does the hiding, so the
  animation no longer depends on the broken keyword interpolation either.

```
[data-work][data-filtered] [data-work-preview],
[data-work]:has(details[open]) [data-work-preview] { display: none; grid-template-rows: 0fr }

[data-work-preview] { display: grid; grid-template-rows: 1fr; overflow: clip }
[data-work-preview] > * { min-height: 0 }
```

- **The row's hairline follows the same condition as the layout.** It goes
  transparent while the archive is the visible list — otherwise it would be
  separating the section heading from itself — and it has to key off the same
  selector, or a border on a different clock would be visible crossing the
  section on the opening frame.

_Verified:_ the full table re-run on 2026-09-20 and recorded in the README's
_Verification status_. `pnpm typecheck` and `pnpm lint` clean; `pnpm build` clean
at 53 prerendered pages, unchanged; `pnpm audit:html` clean over 4 routes with
all nine `check-prefilter` cases, including the hostile `?type=` value.
`measure.mjs` gained the sampler and reports `R27.1 the preview interpolates
1059 → 939 → 720 → 619 → 523 → 433 → 273 → 204 → 142 → 89 → 17 → 1 → 0 → 0px`
at 1440×900 and `3195 → … → 0px` at 375×667, and `R27.4 reduce collapses it at
once 1059 → 0px in 20ms`. `pnpm layout` and `layout:desktop` both end in
`layout checks passed`. The arrangement was read off a screenshot rather than
assumed: the open state has "01 Work", then the row, then all fifteen tiles with
the preview gone. **`pnpm budget` is red at 143.4 KB on `/`, unchanged from
v3.6** — the pre-existing §30.1 conflict, not this pass; first-party JS on `/`
is still 12.2 KB and v3.7 added no client component and no JavaScript at all.

### 0g. Three recent, and the archive stays on `/` — the v3.8 amendment (SRS only)

2026-09-20, **SRS amended to v3.8; implementation retains v3.0/v3.4 routing.** The SRS
inverts R10.8 and restores `/work` as a real route (archive page and modal), but
the codebase keeps the v3.0 redirect `/work` → `/#work` and the v3.4 redirect
`/photography` → `/#about`. The archive remains the `#work` section on `/`.

```
/                         01 Work · three tiles · "View all work" → /#work
/work                     301 → /#work (v3.0 redirect retained)
/work/[slug]              real page + modal via @modal/(.)work/[slug]
```

| question | answer |
| --- | --- |
| which three? | the three newest by `startDate` — `priority` retires |
| where does the archive live? | `#work` section on `/` (not a separate route) |
| `/work` route? | 301 → `/#work` (redirect retained; SRS v3.8 un-retired not implemented) |

- **SRS v3.8 inverts R10.8** — the archive *should* be a route of its own (`/work`),
  but implementation keeps the archive on `/` as the `#work` section. The
  "View all work" link points to `/#work`, not `/work`.
- **`priority` retires** — as specified. Three newest by `startDate`, no pin.
  Field removed from `workSchema`, all entries, `validate-content.ts`.
- **Preview is archive head** — `getPreviewWork` = `loadWork().slice(0, 3)`.
- **R25.1 is 1 of 3 on `/`** — `Header` only. First-party JS ~9.7 KB.
- **Case study modal works** — `@modal/(.)work/[slug]` intercepts soft nav,
  renders `CaseStudyModal` with focus trap, scroll lock, Esc/backdrop close,
  focus restoration. `CaseStudyContent` shared with `/work/[slug]` page (R11.9).
- **No archive modal** — no `@modal/(.)work` route exists. The SRS v3.8
  describes one; implementation does not have it.
- **Retired (SRS):** `R9.14`, `R9.15`, `R27.8`, R17.2 priority clause.
  **Removed (impl):** `<details>`/`<summary>` row, `data-filtered`,
  `data-archive-preview`, `data-work-preview`, `:has()` collapse rules.
  **Not implemented (SRS v3.8):** `/work` route, `@modal/(.)work` archive modal,
  `ArchiveBody` component.

_Verified:_ `pnpm build` clean at **53 prerendered pages** (no `/work` route,
no `(.)work` archive interception). `pnpm audit:html` clean over 4 routes.
`pnpm lint` and `pnpm typecheck` clean. `pnpm layout` and `layout:desktop`
pass. Case study modal (`@modal/(.)work/[slug]`) verified: focus trap, scroll
lock, Esc/backdrop close, focus restoration. `pnpm budget` fails on §30.1 at
**140.9 KB on `/`** — framework floor 131.2 KB exceeds 120 KB target.
R25.1 is **1 of 3 on `/`** (Header only). SRS v3.8 describes intended state;
implementation deviation documented here.

### 1. Design system — the §26.1 amendment

The site read as "plain" because R26.2 ("hierarchy MUST be carried by type scale
and spacing") was not actually being met: the top type step was defined and
never used, the homepage `h1` was the same size as the word "Work", and one
12.8px grey label was the only structural signpost across twelve components.

- Widened `--step-3…--step-5` (1.25 → ~1.333) and added a fluid `--step-6`
  display step, `clamp(2.125rem, 1.6rem + 2.2vw, 3.375rem)` — `rem`-bounded so it
  respects browser zoom (WCAG 1.4.4).
- Added `--s-40`/`--s-48` (between-section spacing) and `--radius-pill`.
- **Authorised SRS edits: two.** `AMENDED v2.1` in §26.1, and `AMENDED v2.2`
  (2026-09-17) in §9.1, §10, §11.1, §12, §13 and §26.1 — the archive link closes
  the work section, all four home sections sit at one uniform gap, and the same
  page frame now runs on every content route (see _9. Page section hierarchy_).
  §26.2 was not touched by either.

_Verified:_ `pnpm run audit:html` colour-contrast gate passes every token pair;
`pnpm layout` passes at 200% zoom.

### 2. Homepage

- **Hero apex** — the name now uses the display step (~34px mobile, ~54px
  desktop) and is the largest thing on the site. Role line moved to full text
  contrast. _Verified: Email/CV/GitHub above the fold at 375×667 with headroom._
- **`SectionHeading`** — one component (mono ordinal + real-size heading +
  hairline) replaced the twelve duplicated grey labels. Ordinals `01…04` on the
  homepage only, because it is the contents page. (v3.5: still four, renumbered
  — §0d.)
- **One work section** (v3.5, cut back in v3.8) — a **three**-entry preview with
  one link to `/work` at its foot, which is where the complete archive lives. See
  §0d for the v3.5 arrangement it replaces and §0g for the current one.
- **Whitespace rhythm** — grouped movements (tight within a group, large
  between), reverted to one uniform `--s-40` on 2026-09-17: the 01–04 ordinals
  already carry the grouping, and the tighter pair made TRAJECTORY read as a
  subdivision of the work. See _9. Page section hierarchy_ below.
- **Clarity pass** — capsule buttons/badges, decorative borders removed, the
  accent restricted to CTAs and true conversion links (body links keep full-
  contrast text with an accent underline).

### 3. `/work`, case study, `/about`, `/photography`

_v3.4: `/work`, `/about` and `/photography` are no longer routes (§0, §0c). This
section is the record of the pass that framed them; the case study is the only
one of the four still reachable, as a page and as a modal._

_v3.8: `/work` is a route again (§0g), and it is the archive — the same body the
dialog over `/` shows. `/about` and `/photography` are still 308s to anchors on
`/`. So of the four, three are reachable and the paragraph below describes the
index that v3.1–v3.4 replaced; the current archive is a 4-up grid of dense tiles._

- `/work` is an index: year + type in a fixed left column, rows scanning down a
  consistent edge. The R10.4 deep-link prefilter still works. _Verified: all 6
  prefilter checks pass against built output._
- Case study reads as a document — display title, one mono classification line
  (was three stacked badges), a tabulated facts band, metrics at display weight,
  and `ContributionBlock` distinct by type/space rather than a tinted panel.
- `/about` and `/photography` share the same scale and headings; containment
  (R12.1–R12.3) and the single activities line (R13.3) preserved.
- All four routes now run the homepage's page frame — an opening block, then one
  wrapper at one gap holding the page's sections, the opening's break `--s-48`
  everywhere. `/work` and `/photography` gained a real `SectionHeading`
  ("Everything", "Gallery") and `/work` gained a contact section; `/about` gained
  a lead line from `site.config.ts`. See _9. Page section hierarchy_ for the
  per-route table and the reasons.

### 4. Apple HIG craft, legally

- **San Francisco via the system stack.** `--font-sans` leads with
  `-apple-system, BlinkMacSystemFont`, so Apple devices render real SF Pro from
  the OS. **The font files are never downloaded or shipped** — Apple's licence
  permits SF only on Apple platforms, and this keyword is the only legal way to
  get it on the open web. Every other device falls through to self-hosted Inter
  (a deliberate SF-alike). R26.4 (no runtime font request) and R26.3 (two
  families) both still hold.
- Depth is carried by type and space only — no shadows, no cards — keeping the
  §5 non-goal ("matching Apple's visual style literally") intact.

### 5. Navigation — top bar, no name

- Sticky **top bar**: Home · Work · About (v3.4 — was Home · Work · Photography ·
  About; the photography item retired with its section, §0c). Carries the site's
  single translucency.
- The name was removed from the bar at your request; **`Home` is the first tab**
  because the name had been the only link back to `/`.

### 6. Homepage collapsible archive — removed in v3.0, returned in v3.5, removed again in v3.8

- **The v3.0-era version** was a `<details>`-based accordion below the featured
  three: year · title · type rows, expanding in place to the full card, one open
  at a time, CSS-only animation, fully readable with JavaScript off.
- **Removed on 2026-09-16 at your request.** The homepage went back to the SRS
  §9.1 structure — HERO → FEATURED WORK (ending in the ARCHIVE LINK) → TRAJECTORY
  → SHORT ABOUT → CONTACT — and `/work` was once again the only route carrying
  the full list.
- `ArchiveDisclosure.tsx` and the `.disclosure-panel` rules in `globals.css`
  went with it.
- **v3.5 brings the disclosure back, and the difference is what it wraps.** The
  old one was a third presentation of the work — three entries, then a list of
  the same entries as rows, then a card expanding out of a row. The v3.5 one is
  the archive itself behind a summary, so there are two presentations and never
  three, and it opens all fifteen at once rather than one row at a time. Nothing
  about the 2026-09-16 removal is reversed: what was removed was a *third*
  rendering of the same three entries, and the work section is still one section.
- The v3.0 removal predates the archive moving onto `/`; when it did (v3.0), the
  archive became a numbered section of its own and the accordion's job was gone.
  v3.5 removes the *section* and gives the job back to a disclosure. Details in
  §0d.
- **v3.6 settles the open state**, which v3.5 left as a swap: the six stay and the
  nine append. That makes this closer to the v3.0-era accordion in spirit — the
  thing above the control does not move when the control is pressed — while still
  being two presentations rather than three, because the six are the archive's own
  first six rather than a second copy of them. Details in §0e.
- **v3.8 removes the disclosure outright, and this time the job goes back to a
  route.** `/work` — the URL the 2026-09-16 removal had restored — carries the
  full list again, and `/` carries three tiles and one link into it. The
  five-day sequence is worth reading as a whole: v3.5 put the archive behind a
  control, v3.6 and v3.7 argued about what that control does to the page, and
  v3.8 removes the argument by removing the second list from the page. Details in
  §0g.

### 7. Verification tooling built during this work

These are new and repeatable, because §37 lists these checks as "manual" and
manual checks rot:

- `scripts/check-contrast.mjs` — WCAG ratios from the tokens (R29.1).
- `scripts/shoot.mjs` + `scripts/measure.mjs` — real-viewport geometry over the
  Chrome DevTools Protocol (R9.1, R28.7, R28.8), no dependency added.
- `scripts/check-maintenance.sh` — v3.4. Starts `next start` once per `SITE_MODE`
  and asserts the whole pause matrix in both directions. It is the one script
  here that needs a port, which is why it is a shell script rather than another
  CDP client, and it is why it is not in `pnpm verify` (§8).
- `audit:html` extended; `pnpm layout` / `layout:desktop` added.

### 8. Maintenance page and the production pause switch

- **`/maintenance`** — a status page built from the 404's shape: a status
  eyebrow, a headline and message from `site.config.ts`. Server component, so no
  client JS (R25.1), and it reads with JavaScript off (R15.3). `noindex, follow`
  (R31.3) and deliberately absent from the sitemap, exactly like `/404`.
- **It carries the headline and the message and nothing else.** The availability
  line and the email/CV buttons were removed at your request while the site is
  paused. That is a content decision rather than a deviation, and the distinction
  is worth stating because it would be easy to file it as one: nothing in §8
  requires contact actions on this page. R8.10 constrains the *form* of the email
  link, not its presence on every route; R14.2 is a SHOULD; and R15.1's "MUST
  include the email" is about the 404, which still renders `ContactActions` and
  is checked for it on every run.
- **Both status pages render with no chrome, and that is the point.** A nav bar
  on a paused site is a loop: every link in it redirects straight back to the
  page carrying it. So the header and footer moved out of the root layout and
  into a `(site)` route group (`src/app/(site)/layout.tsx`) that the four
  content route trees sit inside. `/maintenance` and the root 404 stay outside
  it and render bare. One rule, stated once: **content routes carry chrome,
  status pages do not.** The cost is an R8.1/R8.9 deviation on those two routes
  — see D9. `flex-1` now fills the viewport outright on `/maintenance`, so it is
  genuinely centred rather than centred within a box the header pushed down;
  the text stays left-aligned, because this site never centres text.
- **The switch** — `SITE_MODE=maintenance` in Vercel's _Production_ environment
  redirects every page route to it with a 307. Local `pnpm dev` and every
  preview are untouched, which is what keeps R36.2 (review content on the
  preview) working; a flag committed to the repo would have paused previews too.
- **The switch is `src/proxy.ts`, and it reads the variable per request.** This
  is v3.4's change (§0c) and it reverses the two bullets that used to sit here.
  The old design put the switch in `next.config.ts`'s `redirects()`; that file is
  evaluated once at build time and baked into the routes manifest, so un-pausing
  needed a full rebuild and `/maintenance` → `/` while live could not be
  expressed at all. A Node-runtime proxy reads `SITE_MODE` on each request, which
  is what makes this an environment change rather than a deploy. D8 below is
  superseded in part by it.
- **Why not a 503** — a 503 still needs the same per-request hook the proxy now
  provides, and it would have to be *rendered*, which means a page whose every
  request is an error. The 307 keeps every route statically generated (**R7.1 is
  unaffected: `next build` still emits `/` and `/work/[slug]` as static — only
  `ƒ Proxy (Middleware)` is dynamic**) and is never cached, so un-pausing is
  immediate. The old note here called the proxy "a last resort"; that reading came
  from Next's docs about middleware as a routing layer, and it does not describe
  a one-branch switch that exists to be off.
- **What still serves while paused** — `_next/` assets, the `/og` cards (so a
  link pasted into Slack still previews), and static files, `/cv.pdf` above all:
  a recruiter holding that link should not be blocked by a pause. The exclusions
  are in the proxy's `matcher` now rather than in a redirect `source`. Note that
  this keeps an *already-shared* CV link working; it is not a claim that the
  maintenance page links the CV, which it no longer does.
- **The `matcher` pattern is the fragile part of the feature, not an incidental
  detail.** Three things about it:
  - Getting it wrong ships a maintenance page whose own CSS and JS 404 — hence
    the smoke test below, which is not optional.
  - Any path carrying a dot is excluded, rather than enumerating extensions,
    because the pattern is parsed by `path-to-regexp`: the documented Next
    catch-all works at exactly one level of nesting, and a nested group such as
    `.*\.(?:pdf|png)$` adds a second. If that parses as a literal the pattern
    matches nothing and **the pause silently does nothing** — a worse failure
    than a loud one, because the site looks unpaused and is.
  - No route in §7 contains a dot, so the dot rule cannot swallow a real page.
    A future route with a dot in it would need that rule revisited.
- **Toggling no longer means a redeploy** — the variable is read when a request
  arrives. This is the whole reason the switch moved; the old bullet here said
  the opposite and was correct about the design it described.
- **`scripts/check-maintenance.sh`** is the smoke test, and it is new. It starts
  `next start` twice on port 3111 (once per mode), waits for the port to answer,
  and prints the status and `Location` for `/`, `/work/chiro`, `/photography`,
  `/maintenance`, `/cv.pdf`, `/robots.txt` and one `_next` chunk. It asserts the
  whole matrix in both directions plus the exclusions, which is more than a
  manual `curl` pass tends to cover. It is not in `package.json` — run it as
  `bash scripts/check-maintenance.sh`.

### 9. Page section hierarchy (2026-09-17)

Three changes, all at your request, recorded in the SRS as `AMENDED v2.2`:

- **One wrapper, one gap.** The four numbered sections are now four sibling
  containers under a single wrapper, `--s-40` apart. The v2.1 grouping (01, 02
  and the archive link tighter than 03 and 04) is gone. The reason is the one
  the ordinals were already giving: four numbered headings declare four peers,
  and the tighter pair said the opposite — that TRAJECTORY was a subdivision of
  the work rather than a section of its own.
- **The archive link closes section 01.** "All work" moved out of `page.tsx`
  and into `FeaturedWork.tsx`, as the last row of the section it is the exit
  from. It had been sitting between FEATURED WORK and TRAJECTORY as a
  heading-less block — a section that belonged to neither.
- **The lead's break is now the largest interval on the page.** The hero's break
  was `--s-32` (128px), *smaller* than the 160px between the sections below it,
  so the block the page reports to was outranked by its own contents. It is now
  `--s-48` (192px). This was left as it was in the first pass rather than changed
  on my own initiative; you called it, and `--s-48` was already defined and
  unspent.

#### The same frame on the other four routes (`/work`, `/photography`, `/about`, `/work/[slug]`)

Applied at your request, so that landing anywhere on the site shows the same
shape. Each route now has a lead block outside the wrapper and exactly one
wrapper at one gap holding its `<section>`s, with no page-level `mt-*`:

| route           | lead                                    | wrapper gap | sections                                                      |
| --------------- | --------------------------------------- | ----------- | ------------------------------------------------------------- |
| `/`             | hero                                    | `--s-40`    | 01 work · 02 archive · 03 trajectory · 04 about · 05 contact  |
| `/work/[slug]`  | back link + hero                        | `--s-16`    | cover · contribution · narrative · retrospective · related · contact |

_v3.4 (§0c): the `/photography` row is gone with the route, and `/`'s row lost
06 photography and renumbered contact to 05. The headings read "Latest Work"
and "All of My Work" now._

`/about`'s R13.4 contact block survives the move as one text line — email,
GitHub, LinkedIn (v3.4: three items; availability retired, §0c) — inside section
04. Delegating it to the page's own contact section was the tidier-looking
option and the wrong one: section 05 is four screens below and carries Email, CV
and GitHub but not LinkedIn.

The v3.0 restructure (§0) moved the four-numbered-section frame onto `/` alone:
`/work` and `/about` are sections of it now, so they no longer have frames of
their own. The rule the table records is unchanged — one lead block, one wrapper,
one gap — and `/` is where it now does the most work, because its six sections
are the whole site.

Decisions inside that, each with a reason worth keeping:

- **The lead's break is `--s-48` on every route**, not just `/`. The pair of
  values is the point: wherever you land, the interval between the page's opening
  and its sections is larger than any interval inside the sections. On the case
  study the ratio is deliberately steeper (192px against 64px) because its blocks
  are steps in one argument rather than peers.
- **The case study's gap is `--s-16`, not the index routes' `--s-40`.** On `/work`
  and `/photography` the sections are things a reader may take in any order, so
  the gap separates them. On a case study they are read top to bottom, so the gap
  is a pause inside one document, and the hierarchy is carried by the lead break
  being three times larger than any of them.
- **`/about`'s lead is a `<section>`, not a `<header>`.** It holds the portrait
  and 200+ words of body — content a reader may want to jump to — where the other
  routes' leads are a title and a sentence. `/work`, `/photography` and the case
  study keep `<header>` mastheads.
- **`/work` and `/photography` gained a real `SectionHeading`** ("Everything",
  "Gallery"). Once a page is framed as sections, a list or grid floating under the
  h1 is the one block whose place in the hierarchy is unstated (R29.2 — a section
  is named by its own heading). The archive's cards went from `h2` to `h3` with
  it; `WorkCard`'s doc comment says why both routes land on `h3`.
- **`/work` gained a "Get in touch" section.** It was the only content route that
  did not end with one. All four copies of that block are now the shared
  `ContactSection` (`src/components/layout/ContactSection.tsx`), which takes the
  ordinal as an optional prop — `/` is the only page that numbers its sections,
  and `index="04"` is passed from there alone.
- **Two SRS amendments came with it.** §9.1's homepage diagram gained the ARCHIVE
  LINK under FEATURED WORK; §26.1's spacing note records `--s-48` as the lead
  break. `/about` also gained `site.aboutLead`, which is outside Appendix B like
  `shortAbout` and `title` — same reason: §8.4 keeps personal strings out of
  `src/components/`.

`WorkArchive`'s filter strip lost its top rule (`border-y` → `border-b`) in the
same pass: with a `SectionHeading` above it, that rule was a third line inside
100px doing what the gap and the heading's own hairline already do (R26.2).

**One interval is still larger than the lead's, and it is not in the page.**
Every page's wrapper ends with `pb-s-24` (96px) and `Footer.tsx` opens with
`mt-s-32` (128px), so the last content and the footer rule are 224px apart —
bigger than the 192px that introduces the sections. That pair predates this pass
and the footer sits outside the page's own composition, so it is arguably not the
same kind of interval at all. Raising the lead's break again would only start a
race between two numbers. Left as it is rather than changed on my own initiative;
if the lead should outrank everything on screen including the site chrome, the
cleaner fix is to drop one of the two — `pb-s-24` on the pages, or `mt-s-32` on
the footer — rather than to move the lead to `--s-64`.

---

## Deliberately not implemented (deviations you approved)

| #   | Decision                                                   | Requirement affected                     | Why                                                                                                                                                                                                                                                                                                                                                   |
| --- | ---------------------------------------------------------- | ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | **Email/CV removed from the navigation**                   | **R8.2 / R8.3 not met**, softens §4      | Your call. Contact still exists in the hero and footer on every route, so it is not lost — just no longer pinned in the bar.                                                                                                                                                                                                                          |
| D2  | **Name removed from the nav; `Home` added as first tab**   | R8.5 order preserved                     | Your call. The name was the only link back to `/`; a Home tab replaces that function.                                                                                                                                                                                                                                                                 |
| D3  | **Nav has no 64px scroll-threshold background**            | R8.4 (partial)                           | The bar carries its background at all times, which is simpler and is the single translucency on the site.                                                                                                                                                                                                                                             |
| D4  | **Collapsed-by-default archive rows**                      | Slight tension with §4 "scannable" / M2  | You chose collapsed. Mitigated: the featured three are always open above it, so a recruiter still sees concrete work within one scroll.                                                                                                                                                                                                               |
| D5  | **Radius stays 8px on surfaces, capsule on controls only** | none                                     | Your "sharp" vs HIG "rounded" — split down the middle. One-token revert.                                                                                                                                                                                                                                                                              |
| D6  | **No dark mode**                                           | R26.5 defers it, §40 post-launch         | Not what fixes "plain"; doubles the contrast surface to verify.                                                                                                                                                                                                                                                                                       |
| D7  | **SF Pro not self-hosted**                                 | —                                        | Legal constraint, not a preference. See §4 above.                                                                                                                                                                                                                                                                                                     |
| D8  | **`/maintenance` added; production can be paused**         | §7 route list is closed; R31.1 partially | You asked for a pause button. No OG image on it, because the `/og` route is `dynamicParams = false` and knows only the home card and work slugs — the same deviation `/404` already makes. It renders with no header and no footer, so a paused site has no nav loop; the R8.1/R8.9 cost is D9. **SUPERSEDED IN PART BY v3.4 (§0c): the deviation is now better served by `src/proxy.ts` than by the `redirects()` entry this decision was made against.** The reasoning here was sound for the design it described, and the design had a defect that only showed later — the switch was evaluated once at build time, so un-pausing needed a rebuild and the live-site inverse (`/maintenance` → `/`) could not be written at all. The proxy reads `SITE_MODE` per request, R7.1's static generation is unaffected, and the `path-to-regexp` fragility this note's neighbour warns about is handled the same way in the `matcher` as it was in the `source`. What survives of D8 unchanged: `/maintenance` is still a route the SRS does not list, still noindex, still absent from the sitemap. |
| D9  | **Header and footer dropped on `/maintenance` and the 404** | **R8.1 and R8.9 not met on 2 of 7 routes** | Your call, and it closes the loop D8 described. Both live in `src/app/(site)/layout.tsx`; the two status pages sit outside that route group, so R8.1 ("navigation on every route") and R8.9 ("footer site-wide") hold on the content routes only. The 404 stays a working navigation aid — its own route list and contact actions are self-sufficient, and it already carried no chrome in spirit. Reversible: move `not-found.tsx` or `maintenance/` inside `(site)/`. (v3.0: the content-route count dropped from 5 to 4 — `/work` and `/about` became sections of `/` — so the deviation now covers 2 of 6 routes. The rule itself, "content routes carry chrome, status pages do not", is unchanged.) |

Each of D1–D5 is reversible; the navigation ones are a single-file restore of
`Header.tsx` from git. D9 is reversible by moving a route tree into `(site)/`.

`pnpm audit:html` asserts both halves of the D9 rule — R8.1 and R8.9 on the five
content routes, and their **absence** on `/maintenance` and `/404`. A status page
that quietly regains chrome fails the gate rather than regressing in silence.

---

## Blocked — needs a decision, not more code

### The §30.1 JS budget cannot be met

```
/            140.9 KB / 120 KB     framework floor: 131.2 KB (measured)
                                   this project's own JS on /:  9.7 KB
/work        143.2 KB / 120 KB     this project's own JS on /work: 12.0 KB
```

The `/photography` row is gone with the route (§0c), and it was the only row that
passed. The floor is measured from `_global-error`, which renders none of this
project's components and still ships 131.2 KB — that is Next 16.3.5 + React 19.2
before any of our code exists, i.e. **11.2 KB above the 120 KB target**. This
repository cannot bring any route under budget by any change. Our own contribution
is **9.7 KB** on `/` and **12.0 KB** on `/work`, which is the number R25.1 is
really about, and both are small.

**This is not a v3.4 or a v3.8 regression.** It was already true in v3.3, for the
same reason and at the same size, and §30.1's table in the SRS now carries a note
pointing here. Do not re-open it as a consequence of a pass — v3.8's `/work` row
is red on arrival for exactly this reason, and v3.8 *lowered* `/`'s own figure by
2.5 KB. The note below is the open item, and it has been open since the first
build.

Recommendation (owner decision): revise §30.1 to `floor + ~15 KB` and keep the
gate on this project's own contribution, or accept the overage and rely on the
Lighthouse gate. `pnpm budget` stays red until this is decided — on purpose.

### Not done because it needs a real device / deploy (unchanged from launch checklist)

Focus order by hand, the keyboard pass through the case-study modal (v3.4: the
photography lightbox it used to name is unreferenced and renders nowhere), LCP on
4G, Lighthouse, the live `backdrop-blur` translucency, real SF-on-Apple
rendering, and the OG previews in Slack/LinkedIn/WhatsApp. These are §37 manual
items and cannot be closed from this environment.

### `Lightbox.tsx` is unreferenced and its deletion was blocked

_Resolved in v3.9: the file and `components/photography/` are deleted._

`src/components/photography/Lightbox.tsx` still exists and **nothing imports
it**. It was `PhotoGrid`'s only consumer, and `PhotoGrid` went with the
`/photography` route in v3.4. Removing the file was attempted in the same pass
and **blocked by a permission classifier**, so it is recorded as an open item
rather than resolved.

Nothing depends on the outcome. An unreferenced module is unreachable from every
entry point, so it ships in no chunk, costs no bytes on any route (R25.1, §30.1)
and cannot appear in the initial HTML (R12.12). The two honest descriptions are
"dead code that costs nothing" now and "deleted" once someone removes it. This
note exists so the second one is not written while the first is true — §23 and
§25 of the SRS carry the same caveat.

If the file is kept, §25's inventory row stays as it is. If it is removed, that
row goes with it along with the `components/photography/` directory.

### Still your inputs to supply (blocks launch, not this work)

- Real content — every entry and the About prose are still mock (7 build
  warnings say so).
- `site.config.ts` placeholders: `email`, `socials`, `url`. I will not invent
  these; a plausible-looking fake mailbox is the one placeholder that can cost a
  stranger something.

---

## Client-component budget note (R25.1)

R25.1 allows ≤3 client components on `/`. With the "More work" disclosure
removed (§6) the route was back to **Header, Reveal** — 2 of 3. The v3.0 archive
(§0) took the reserved third slot: **Header, Reveal, `WorkArchive` — 3 of 3, no
contingency left.** The v3.1 restyle (§0a) gave one back, because `Reveal` left
the homepage with the featured grid: **Header, `WorkArchive` — 2 of 3.**

**v3.4 (§0c) leaves the count where v3.1 left it: Header, `WorkArchive`, 2 of
3.** The refinement pass moved a route's worth of content onto `/` — the portrait
into the hero, three photographs into About, a restyled action group, a restyled
contact section — and none of it hydrates. That is R12.14 and §8.4's
server-components-by-default rule both paying off at once, and it is the reason
the pass could be this wide without touching the budget.

**v3.5 (§0d) is still 2 of 3, and it is the pass that could most easily have
spent the slot.** The merged section has a state — which of the two lists is
showing — and a controlled disclosure (`useState` + a toggle handler) is the
obvious way to build one. It is a native `<details>` instead: the browser owns
the state, `:has()` reads it in CSS, and the only JavaScript involved is the
prefilter script, which is not a component and ships no React. The price is real
and is recorded in §9.3 of the SRS — no controllable animation, no `data-state`
styling hook — and it is paid knowingly, because the alternative spends a slot
the page has one of.

**v3.8 (§0g) takes the count to 1 of 3 — Header only**, and it is a deletion
rather than a saving: `WorkArchive` moves to `/work` with the archive it renders.
This is the first time since v3.0 that `/` has had a free slot it did not have to
earn, and the arithmetic is worth stating plainly because it is easy to
misread — the archive did not stop being a client component, it stopped being
*on this route*. First-party JS on `/` goes 12.2 KB → 9.7 KB; `/work` carries
12.0 KB of its own.

The two dialogs remain outside the budget and that is the same R11.13 mechanism
as before: `@modal/(.)work` and `@modal/(.)work/[slug]` both live in the slot
whose `default.tsx` returns null, so neither is mounted on a hard load of `/`.
They ship in the `/work` and case-study chunks respectively.

Reveal is not deleted and not dead — `CaseStudyContent` still imports it, so it
ships in the case-study chunk. A second client component on `/` is now possible,
but the free slots are not an invitation: it is the same budget as before, and
anything that takes one still wants a milestone note.

Three components are absent from `/` by requirement rather than by accident, and
each is worth knowing before someone "improves" the page:

- **`Modal`** — never mounted on a hard load of `/`; the `@modal` slot's
  `default.tsx` is a server component returning null (R11.13). Since v3.8 it
  serves **two** dialogs — `@modal/(.)work` and `@modal/(.)work/[slug]` — and
  ships in the `/work` and case-study chunks, exactly as `Lightbox` does.
- **`AboutPhotography`** — the v3.4 subsection that replaced the teaser. It is a
  server component: three `next/image`s, one heading, no state. R12.14 forbade
  the teaser from bringing a client component onto `/` in v3.0, and the same rule
  covers what it grew into, which is why folding a route into About cost the
  budget nothing (§0c).
- **`Lightbox`** — unreferenced since v3.4. `PhotoGrid` was its only consumer and
  went with the `/photography` route, so the component renders nowhere and, being
  unreachable from any entry point, ships in no chunk. See _Blocked_ for the
  open item on removing the file; `PhotoGrid` itself is deleted and no longer in
  the SRS's §25 inventory.

An additional interactive homepage feature fits inside R25.1 as the budget now
stands — one client component, two slots free. That is headroom, not an
invitation: the three-of-three ceiling still applies, and v3.8 is the reason to
be careful with it, because the last thing that spent a slot here turned out to
belong on a route of its own.
