# Design & UX pass — status

_Last updated: 2026-09-17. Node v24.16.0, pnpm 11.5.0._

This is the plan-of-record for the design work done after the initial build, and
an honest ledger of what is finished, what is deliberately not, and what is
blocked. It complements `README.md` (which holds the detailed rationale for each
decision) rather than repeating it.

The SRS (`portfolio-srs-v2.0.md`) remains the source of truth. Where this work
departs from it, that is stated as a deviation, not hidden.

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
| `/`             | hero                                    | `--s-40`    | 01 work · 02 trajectory · 03 about · 04 contact               |
| `/work`         | `h1` + one sentence                     | `--s-40`    | Everything · Get in touch                                     |
| `/photography`  | `h1` + one sentence                     | `--s-40`    | Gallery · Get in touch                                        |
| `/about`        | `h1` + lead line + portrait + body      | `--s-40`    | Education · Activities · Get in touch                         |
| `/work/[slug]`  | back link + hero                        | `--s-16`    | cover · contribution · narrative · retrospective · related · contact |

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
| D9  | **Header and footer dropped on `/maintenance` and the 404** | **R8.1 and R8.9 not met on 2 of 7 routes** | Your call, and it closes the loop D8 described. Both live in `src/app/(site)/layout.tsx`; the two status pages sit outside that route group, so R8.1 ("navigation on every route") and R8.9 ("footer site-wide") hold on the content routes only. The 404 stays a working navigation aid — its own route list and contact actions are self-sufficient, and it already carried no chrome in spirit. Reversible: move `not-found.tsx` or `maintenance/` inside `(site)/`. |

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
removed (§6), the route is back to **Header, Reveal** — 2 of 3, so the "one
contingency" slot the SRS reserved is unused again. An additional interactive
homepage feature can take it without a re-read of R25.1.
