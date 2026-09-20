# Design & UX pass — status

_Last updated: 2026-09-19. Node v24.16.0, pnpm 11.5.0._

This is the plan-of-record for the design work done after the initial build, and
an honest ledger of what is finished, what is deliberately not, and what is
blocked. It complements `README.md` (which holds the detailed rationale for each
decision) rather than repeating it.

The SRS (`portfolio-srs-v2.0.md`) remains the source of truth. Where this work
departs from it, that is stated as a deviation, not hidden. **v3.0 is written
into the SRS itself** (§1 below), so the one-page restructure is no longer a
departure from anything.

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
  sixteen, so the two lines were sixteen times the noise there. Nothing about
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
  homepage only, because it is the contents page.
- **Whitespace rhythm** — grouped movements (tight within a group, large
  between), reverted to one uniform `--s-40` on 2026-09-17: the 01–04 ordinals
  already carry the grouping, and the tighter pair made TRAJECTORY read as a
  subdivision of the work. See _9. Page section hierarchy_ below.
- **Clarity pass** — capsule buttons/badges, decorative borders removed, the
  accent restricted to CTAs and true conversion links (body links keep full-
  contrast text with an accent underline).

### 3. `/work`, case study, `/about`, `/photography`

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

- Sticky **top bar**: Home · Work · Photography · About. Carries the site's
  single translucency.
- The name was removed from the bar at your request; **`Home` is the first tab**
  because the name had been the only link back to `/`.

### 6. Homepage collapsible archive ("More work") — removed

- Was a `<details>`-based accordion below the featured three: year · title · type
  rows, expanding in place to the full card, one open at a time, CSS-only
  animation, fully readable with JavaScript off.
- **Removed on 2026-09-16 at your request.** The homepage is back to the SRS
  §9.1 structure — HERO → FEATURED WORK (ending in the ARCHIVE LINK, §9.1
  amended v2.2) → TRAJECTORY → SHORT ABOUT → CONTACT — and `/work` is once
  again the only route carrying the full list, reached through the "All work"
  link.
- `ArchiveDisclosure.tsx` and the `.disclosure-panel` rules in `globals.css`
  went with it; the client-budget effect is noted below.

### 7. Verification tooling built during this work

These are new and repeatable, because §37 lists these checks as "manual" and
manual checks rot:

- `scripts/check-contrast.mjs` — WCAG ratios from the tokens (R29.1).
- `scripts/shoot.mjs` + `scripts/measure.mjs` — real-viewport geometry over the
  Chrome DevTools Protocol (R9.1, R28.7, R28.8), no dependency added.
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
- **Why a redirect and not a 503** — a 503 needs `src/proxy.ts` (Next 16's
  renamed middleware), which runs on every request and which Next's own docs
  call "a last resort". The 307 keeps all routes statically generated (R7.1) and
  is never cached, so un-pausing is immediate.
- **What still serves while paused** — `_next/` assets, the `/og` cards (so a
  link pasted into Slack still previews), and static files, `/cv.pdf` above all:
  a recruiter holding that link should not be blocked by a pause. Next checks
  redirects _before_ the filesystem, so those exclusions are explicit. Note that
  this keeps an *already-shared* CV link working; it is not a claim that the
  maintenance page links the CV, which it no longer does.
- **The `source` pattern is the fragile part of the feature, not an incidental
  detail.** Three things about it:
  - Getting it wrong ships a maintenance page whose own CSS and JS 404 — hence
    the matrix below, which is not optional.
  - Any path carrying a dot is excluded, rather than enumerating extensions,
    because `source` is parsed by `path-to-regexp`: the documented Next
    catch-all works at exactly one level of nesting, and a nested group such as
    `.*\.(?:pdf|png)$` adds a second. If that parses as a literal the source
    matches nothing and **the pause silently does nothing** — a worse failure
    than a loud one, because the site looks unpaused and is.
  - No route in §7 contains a dot, so the dot rule cannot swallow a real page.
    A future route with a dot in it would need that rule revisited.
- **Toggling means a redeploy** — the flag is read when the config is
  evaluated. That is inherent to routing config, and it matches R36.5.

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
| `/`             | hero                                    | `--s-40`    | 01 work · 02 archive · 03 trajectory · 04 about · 05 photography · 06 contact |
| `/photography`  | `h1` + one sentence                     | `--s-40`    | Gallery · Get in touch                                        |
| `/work/[slug]`  | back link + hero                        | `--s-16`    | cover · contribution · narrative · retrospective · related · contact |

`/about`'s R13.4 contact block survives the move as one text line — email,
GitHub, LinkedIn, availability — inside section 04. Delegating it to the page's
own contact section was the tidier-looking option and the wrong one: section 06
is four screens below and carries Email and CV buttons but not the socials.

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
| D8  | **`/maintenance` added; production can be paused**         | §7 route list is closed; R31.1 partially | You asked for a pause button. No OG image on it, because the `/og` route is `dynamicParams = false` and knows only sections and work slugs — the same deviation `/404` already makes. It renders with no header and no footer, so a paused site has no nav loop; the R8.1/R8.9 cost is D9. |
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
/            142.5 KB / 120 KB     framework floor: 131.4 KB (measured)
/work        142.7 KB / 120 KB     this project's own JS:
/work/[slug] 140.6 KB / 140 KB       /       11.1 KB
/photography 142.1 KB / 160 KB       /work   11.3 KB
```

The floor is measured from `_global-error`, which renders none of this project's
components and still ships 131.4 KB — that is Next 16.3.5 + React 19.2 before any
of our code exists, i.e. **11.4 KB above the 120 KB target**. This repository
cannot bring `/` and `/work` under budget by any change. Our own contribution is
~11 KB per route, which is the number R25.1 is really about, and it is small.

Recommendation (owner decision): revise §30.1 to `floor + ~15 KB` and keep the
gate on this project's own contribution, or accept the overage and rely on the
Lighthouse gate. `pnpm budget` stays red until this is decided — on purpose.

### Not done because it needs a real device / deploy (unchanged from launch checklist)

Focus order by hand, the keyboard pass through the photography lightbox, LCP on
4G, Lighthouse, the live `backdrop-blur` translucency, real SF-on-Apple
rendering, and the OG previews in Slack/LinkedIn/WhatsApp. These are §37 manual
items and cannot be closed from this environment.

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

Reveal is not deleted and not dead — `CaseStudyContent` still imports it, so it
ships in the case-study chunk. A fourth client component on `/` is now possible
again, but the free slot is not an invitation: it is the same budget as before,
and anything that takes it still wants a milestone note.

Three components are absent from `/` by requirement rather than by accident, and
each is worth knowing before someone "improves" the page:

- **`Modal`** — never mounted on a hard load of `/`; the `@modal` slot's
  `default.tsx` is a server component returning null (R11.13). It ships in the
  case-study chunk, exactly as `Lightbox` does.
- **`PhotoGrid`** — rejected for the `/` teaser for this reason alone; a client
  grid plus its lightbox state would have been a fourth (R12.14).
- **`Lightbox`** — still `/photography` only (R12.12).

An additional interactive homepage feature therefore needs one of the three
removed first, or a re-read of R25.1.
