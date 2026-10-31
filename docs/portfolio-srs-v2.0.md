Portfolio Website — Software Requirements Specification
Version: 2.0 (full build spec) Supersedes: v1.1, v1.2 Date: September 2026 Status: Approved for implementation
Amendments: v2.1, v2.2 (2026-09-17), v3.0 (2026-09-19), v3.1 (2026-09-19), v3.2 (2026-09-19), v3.3 (2026-09-19), v3.4 (2026-09-20), v3.5 (2026-09-20), v3.6 (2026-09-20), v3.7 (2026-09-20), v3.8 (2026-09-20), v3.9 (2026-10-31), v4.0 (2026-10-31) — each marked in place where it applies.

v3.0 is the one-page restructure. The site is now a single page whose navbar
scrolls between sections, and a case study opens as a modal over that page
instead of navigating away. `/work` and `/about` are gone (301 to their
sections); `/photography` and `/work/[slug]` survive, because the gallery is too
large to inline and a case study needs a URL of its own for link previews
(§6.2). Sections §7, §9.1, §10, §11, §12, §13, §23, §25, §27, §29, §30.1, §31,
§33 and §37 carry the changes; everything else stands.

v3.1 is the card and modal restyle that follows it. A work card is now a filled
tile with a corner affordance rather than a row of type, and the modal is a
centred panel over the blurred page rather than a full-bleed sheet. Sections
§9.3, §10, §11, §25, §26 (including §26.2's prohibitions), §33 and §37 carry the
changes. **R26.2, R26.6 and the §26.2 glassmorphism prohibition are each narrowed
rather than repealed** — the first two still govern sections, and the third has
always been violated in a narrow way by the header and the lightbox.

v3.2 is a width pass. The content column narrows to 950px via a new `--page`
token, and the case-study modal's panel widens to 900px. No requirement changes:
the modal's extra width is R11.14's frame answering to the design reference, and
the narrower column is §26.1 alone.

v3.3 narrows the card and the archive's controls. R9.6 and R10.6 each lose two
fields — the role / team / duration line and the outcome line — because a tile
carrying six blocks reads as a résumé rather than as a card, and §10's grid
multiplies that by fifteen. The two chip rows above the archive become two
native `<select>`s on one row with the count line, which rewrites R10.2's
"chips" and restates R29.6 as an outcome rather than an ARIA attribute. §9.3,
§10, §23, §25 and §29 carry the changes; everything else stands. This is the
first amendment that **takes a field off the rendered site rather than
rearranging it**, and §9.3 records which of the two has a second home and which
does not.

v3.4 is a refinement pass, and it is the first amendment to touch the page at
every level at once. Availability leaves the site rather than moving
(`site.availability` and its four consumers), the three contact actions become
one group, the hero becomes the first full screen and takes the About portrait
with it, the archive's cards gain a dense variant in a 3-up grid, photography is
folded into About as an inert subsection and `/photography` is retired, and the
closing section becomes a statement rather than a label. §1.2, §4, §5, §7, §8.1,
§8.3, §9.1, §9.2, §9.3, §10, §12, §13, §14, §20.2, §23, §25, §27, §28, §29,
§30.1, §30.2, §31, §33, §37, §38, §39, §40 and Appendix B carry the changes.

Two of those are retirements rather than rearrangements, and both are recorded
because a requirement that quietly stops being met is worse than one that is
withdrawn: **R8.12 and R38.1 go with `site.availability`** — they existed to keep
one status string from disagreeing with itself, and with the field gone there is
nothing left to disagree — and **R12.5 goes with the nav item it described**.
R9.3, R12.3 and R13.2 are amended, not repealed: there is still exactly one
portrait on `/`, it has simply moved from About into the hero. §12's page
requirements (R12.6–R12.11) retire with the route they described, and R14.3 is
the third requirement left annotated and ungoverned: it names a coupling between
the CV and the availability string, and one half of that pair no longer exists.

Two sections that are not requirement tables changed with the rest, and both
changed because a mechanism they named was removed rather than because they
were wrong: §4's "photography has its own room and stays in it" now reads as the
principle alone, with §12's containment as the replacement mechanism, and §39's
Risk 5 loses the separate room from its mitigation column so that the containment
rules are visibly the whole answer.

The last change is the one with a mechanism in it. **The paused-site switch moved
out of `next.config.ts` and into a new `src/proxy.ts`.** `next.config.ts` is
evaluated once at build time and baked into the build's routes manifest, so a
pause installed there needed a whole rebuild to switch off and could not express
its own inverse at all. A proxy reads the variable per request, which is what
makes `SITE_MODE` an environment change rather than a deploy. docs/status.md's D8
is superseded by it: the deviation's reasoning was sound for the switch it
described, and this pass establishes that the switch it described had a defect
the proxy does not.

v3.5 is a single structural change: **the page has one work section, not two.**
`01 LATEST WORK` and `02 ALL OF MY WORK` were the same body of work drawn twice —
the first showed three pinned entries, the second showed all fifteen including
those three, and the second section's heading and its exit link were the only
things distinguishing them. §9.3 and §10 merge into §9.3, TRAJECTORY, ABOUT and
CONTACT each move down one ordinal, and the archive becomes a disclosure at the
foot of the merged section rather than a peer of it.

The one requirement this touches is R9.5, and it is amended rather than repealed:
the preview is six entries instead of three, and five of the six are *derived*
from the archive rather than pinned, so the section can no longer be a second
hand-maintained list to keep in step with the first. This is the same principle
R21.1 already applies to publishing — an entry becomes eligible without anyone
editing a component — extended to the composition of the homepage itself.
R9.6, R9.7 and R9.8 are untouched, and every R10.# requirement keeps its meaning:
the filter still narrows a client-side list, the deep link is still correct on
first paint, and the archive is still not a route. §9.1, §9.3, §10, §17, §23,
§24.1, §25 and §33 carry the changes.

v3.6 settles one question v3.5 left open: **what the control does to the six.**
v3.5 swapped the preview out and showed the archive in its place, on the argument
that appending would draw a project twice. That argument was sound and its
conclusion was wrong — it treated the duplication as the thing to avoid, when the
duplication is what a filter needs. The six are in the archive list as well,
marked `data-archive-preview`, and the CSS hides the marked ones while no filter
is active. Opening the control therefore leaves the six exactly where they were
and reveals the remaining nine underneath them, and a filter narrows all fifteen
rather than only the nine a reader had not already seen.

No requirement changes meaning. R9.12's second clause is amended in place — what
it forbids was never "the preview is on screen while the archive is open", it was
one project drawn twice, and it now says so. R9.14 is new and states the append.
§9.3, §10, §25, §33 and §37 carry the changes; everything else stands.

v3.7 reverses v3.6's answer to the same question, on the reader's instruction.
Opening the control now puts the control row **above** the grid it governs: the
six collapse away, the row rises to sit under the section heading, and all
fifteen tiles follow it. v3.6 kept the six in place because it read the control
as a disclosure; v3.7 reads it as what its own label says — "View all work" and
then a row of controls for the list you are looking at, which belongs above that
list, not stranded beneath a preview. The two readings are the same size and the
simpler one won.

Nothing else moves. The archive still lists all fifteen, the six are still in it
and still marked, a filter still narrows the whole collection, and the section is
still one collection in one arrangement per state. R9.14 is superseded. The
change is a collapse and a wrapper `<div>` — still no client component (R25.1
stays at two of three) and still no JavaScript deciding the layout.

The motion this introduces is specified rather than incidental. R27.8 is new: the
row's arrival MUST be a transition inside §27's existing window, MUST not animate
a position, and MUST NOT be the only thing that hides the preview — with
reduced motion the same two states must be reachable with no transition at all.
§9.3, §10, §25, §27, §33 and §37 carry the changes.

v3.8 stops rearranging and changes the shape. **`/` shows three recent projects
and a link; the archive is a route again.** v3.5, v3.6 and v3.7 each refined
where the control sat and which list was on screen — three passes at the same
question, because the archive and the preview were both on `/` and something had
to decide between them. Take the archive off `/` and the question does not exist:
there is no disclosure, no collapse, no preview/archive switch, and no motion to
specify. The section is three tiles and one `<Link href="/work">`.

Two decisions are worth recording because each is a loss as well as a change.

**R9.5 is amended, and `priority` retires with it.** The preview is the three
newest entries by `startDate` — the archive's own head, so the two can no longer
disagree. What that costs is the pin: there is no longer any way to lead with a
project the dates do not favour. The field is removed from `workSchema` rather
than left validated-and-unread, because `.strict()` would have gone on checking a
value nothing consumed, which is a trap for whoever writes the sixteenth entry.
(`photoSchema.priority` is a different field that happens to share the name —
`next/image`'s eager-load flag — and it stays.)

**`/work` is un-retired.** v3.0 gave it a 308 to `/#work`; that redirect is
deleted, because it would now shadow the page it forwards to. The archive needs a
URL for three reasons, and only the first is about this pass: it is what a reader
without JavaScript gets (R9.12, R29.8 — satisfied by a route existing rather than
by a disclosure that worked without a script), it is what a shared deep link gets
(R10.2), and it is where "View all work" can point without a dialog being the only
way to reach the list.

The dialog is still the dialog. `@modal/(.)work` renders the same archive body
inside `Modal`, wider — 1200px against the case study's 900px, with the extra
width spent on a fourth tile column rather than on larger tiles. Because the
`@modal` slot holds one route at a time, tapping a project inside it swaps the
dialog for the case study rather than stacking a second one, and Back unwinds one
step at a time with no history handling of ours. R11.9's shared-body principle is
extended to the archive: `ArchiveBody` is the one implementation both shells
render, for the same reason `CaseStudyContent` is.

Three requirements retire outright — **R9.14** and **R9.15** described a
disclosure that no longer exists, and **R27.8** specified the motion of a
collapse that no longer happens. **R10.8 is inverted** rather than retired: it
forbade the archive from being a route of its own, and that is now what it must
be. §7, §9.1, §9.3, §9.4, §10, §11, §17, §24.1, §25, §27, §28, §30.1, §31, §33
and §37 carry the changes; everything else stands.

v3.9 (2026-10-31) is hybrid routing. **The modal is withdrawn**: no `@modal`
slot, no intercepting routes, no `Modal` or `ArchiveBody`. `/` shows the three
newest entries, the rest of the list inside a native `<details>` (no client
JS), and a link to `/work`. `/work` is a static archive whose year and type
filters live in the URL (`?year=&type=`); the chips are links, so every filtered
view is shareable and Trajectory years deep-link into it (R9.10). Without
JavaScript a filter link loads the unfiltered list. Case studies are full pages
and regain Related work (R11.8). The site chrome is a server component again;
the case-study breadcrumb is prerendered. Where the v3.8 text below describes a
dialog, read it as superseded by this paragraph.

v4.0 (2026-10-31) applies Apple's Human Interface Guidelines as design
principles (`docs/apple-hig-skills`; citations are to its `references/hig/`
pages). It is a web site, so the principles and foundations apply and native
component conventions do not. The amendments, each overriding the text below
where they conflict:

- **R29.1 / §26.1 — contrast.** `--text-muted` moves from #71717a (4.63:1) to
  #696970 (5.21:1 on bg, 5.45:1 on surface). Under `prefers-contrast: more` it
  becomes #52525b (7.39:1) and `--border` #71717a (4.63:1). The sticky header is
  95% opaque, and fully opaque with no blur under `prefers-reduced-transparency`
  or `prefers-contrast: more`. Focus rings use the system Highlight colour under
  `forced-colors`. `color-scheme: light` is declared. Dark mode was considered
  and declined by the owner; R26.5's token structure still allows it.
  (`accessibility.md › Vision`, `liquid-glass.md`, `color.md`.)
- **R10.2 — filter chips.** The selected chip carries a check and weight as well
  as the fill, and maps to Highlight/HighlightText under forced colours. Each
  row is a visibly labelled group ("Year", "Type"), not a navigation landmark.
  The prerendered fallback selects no chip and announces no count, so a deep
  link never paints a state its URL contradicts. (`color.md › Inclusive color`,
  `toggles.md`, `segmented-controls.md`, `loading.md`.)
- **R8.5 / R8.6 — navigation.** Off `/`, "Work" links to `/work` (it is the
  archive's route, and it is the item marked current there). Nav labels are body
  size (`--step-0`) at full contrast; weight and underline still carry the
  active state. A long case-study title truncates rather than wrapping the bar.
  (`design-principles.md › Familiarity`, `typography.md`.)
- **R8.10 / R14.2 — contact actions.** Email is a labelled button; in the Hero
  and Contact section it is the one accent-filled control on the page. Hover
  strengthens a control rather than fading its label. Outline icons share a 1.5
  stroke; the three brand marks are all filled. Every new-tab link says so in its
  accessible name. The footer carries the contact actions. (`buttons.md › Style`,
  `buttons.md › Content`, `icons.md`.)
- **§9.3 — disclosure.** One chevron that points at the hidden list and rotates
  down when open; the label says what it discloses ("Show 12 more projects" /
  "Show fewer projects"). (`disclosure-controls.md`.) Work cards highlight the
  whole tile on keyboard focus. (`focus-and-selection.md`.)
- **R26.2 — section ordinals retire.** The "01–04" markers numbered peers, not a
  sequence; numbering must say something true about the content. Badges become
  plain text — the capsule shape is for things that can be pressed. The accent
  means "act here / you are here" only: blockquote and Callout rules move to the
  text colour. (`design-principles.md › Simplicity`, `color.md › Best
  practices`, `branding.md`.)
- **§9.4 — Trajectory is the signature element.** Large years on a continuous
  timeline, the current stage marked with the accent, each year a link into the
  filtered archive. It is the one place the page spends boldness; everything
  else stays quiet. R9.9 and R9.11 still hold.

Table of Contents
Part I — Product

Purpose & Scope
Objectives & Success Metrics
Audience
Principles
Non-Goals
Constraints & Assumptions
Part II — Functional Requirements 7. Site Map & Routes 8. Global Elements 9. Home 10. Work Archive 11. Case Study 12. Photography 13. About 14. CV & Static Files 15. Error States

Part III — Content System 16. Content Model 17. Frontmatter Schema 18. Case Study Frameworks 19. Editorial Rules 20. Asset Pipeline 21. Authoring Workflow

Part IV — Technical Specification 22. Stack 23. Repository Structure 24. Content Layer 25. Component Inventory 26. Design System 27. Motion 28. Responsive Behaviour 29. Accessibility 30. Performance Budgets 31. SEO & Metadata 32. Privacy & Security

Part V — Build 33. Milestones 34. Definition of Done 35. QA & Testing 36. Deployment 37. Launch Checklist 38. Maintenance 39. Risks 40. V2 Roadmap

Appendices A. Example MDX entry B. site.config.ts C. Zod schema D. Entry inventory & disposition E. Glossary

Part I — Product

1. Purpose & Scope
   1.1 Purpose
   A personal portfolio and engineering archive presenting who I am, what I have built, how my capability has developed, and how to contact me.

Who I am → what I build → how I've grown → how to reach me.

1.2 In scope
A statically generated marketing-quality website with five route types, a file-based content system, and no backend.

AMENDED v3.4 (2026-09-20). Five route types, not six, and the curated photography
    section is no longer one of the things the site is — it is three photographs
    and a sentence inside About (§12). The route count moved for the third time:
    v3.0 retired `/work` and `/about`, and this pass retires `/photography`. What
    is left is `/`, `/work/[slug]`, `/cv.pdf`, the two status pages and the two
    generated files, which is §7's list and not a coincidence — the two sections
    are read together.

    The photography is still curated, still in the content layer, and still
    subject to §12's containment rules. What changed is that it is no longer a
    destination a visitor can navigate to.

1.3 Out of scope
CMS, authentication, database, comments, search, blog, i18n, e-commerce, any server-side runtime beyond static rendering.

1.4 Definitions
"Entry" = a single item of work. "Case study" = the detail page for an entry. "Visitor" = anyone on the site. "Recruiter" = the primary audience.

2. Objectives & Success Metrics
   2.1 Primary objective
   Generate inbound contact. Every structural decision is subordinate to this.

2.2 Metrics

# Metric Target

M1 Email/CV reachable without scrolling 100% of breakpoints
M2 Time to first concrete work item < 1 scroll on desktop, < 2 on mobile
M3 Lighthouse Performance (/, /work/[slug]) ≥ 95 mobile
M4 LCP on 4G mobile < 2.0s
M5 JS shipped on / < 120KB gzipped
M6 Entries with a working live or repo link ≥ 50%
M7 Entries with a stated personal contribution 100%
M8 Time to publish a new entry < 15 min, no code changes
2.3 Anti-metrics
Number of projects, number of technologies listed, number of animations, lines of code. None of these are goals.

3. Audience
   Priority Audience Needs Time on site
   1 Technical recruiters / hiring managers Level, stack, recency, proof it runs, CV, availability, contact 30–60s
   2 Engineers reviewing work Architecture decisions, personal contribution, code 3–10 min
   3 Potential clients Evidence of delivery, range, contact 1–3 min
   4 Peers, friends, curious visitors Story, personality, photography Varies
   Where audiences conflict, audience 1 wins.

4. Principles
   Contact-first. Conversion paths are always visible, never a destination.
   Evidence-driven. Every entry states what I personally did and what resulted.
   Depth over breadth. Fewer entries, written properly.
   Growth is argued, not logged. Demonstrated by honest annotation and contrast, not a date axis.
   Maintainability. New entry = one MDX file + one asset folder.
   Scannable. Information is never gated behind scroll animation.
   Restraint. Motion and styling support hierarchy; they do not perform.
   Photography is adjacent, not equal. It is mentioned in passing and never
   argues for itself.

AMENDED v3.4 (2026-09-20). The principle above loses its mechanism and keeps its
    claim. "It has its own room and stays in it" was written when photography had
    a route: the room was what kept it from competing with the work. v3.4 removes
    the room, so the sentence would be describing something that no longer exists
    while still reading as if it were the safeguard.

    The claim is that photography is adjacent rather than equal, and that is
    unchanged — arguably more true now, since a visitor can no longer reach it
    without scrolling past the archive, the trajectory and the about body. What
    replaces the room is §12's containment: R12.1 keeps it below the fold, R12.2
    keeps it out of every hero, background and divider, and R12.13 caps it at
    three inert images inside About. A smaller container is a stricter one.

5. Non-Goals
   Being visually impressive at the expense of being scannable
   Documenting everything I have ever done
   Proving breadth of technologies
   Making the visitor scroll to learn what I do
   Matching Apple's visual style literally
   Shipping a blog with no posts

AMENDED v3.4 (2026-09-20). The hero is now a full screen — `min-h-[calc(100dvh
    - 3.5rem)]`, the viewport minus the sticky bar — which walks up to two
    non-goals above and has to answer for both.

    "Making the visitor scroll to learn what I do" is the one that could actually
    be broken, and the hero is arranged so that it is not: **the portrait comes
    after the text in source order**, so the fold at 375×667 contains the name,
    the role line, the current build, the email button, the CV button and the
    GitHub link, and it is the portrait that falls below. Measured: the GitHub
    action's bottom edge is 567px at 375×667, and at 1440×900 all three actions
    sit at 627px. R9.1 is met on the device it names, which is also R28.1 and
    M1 — a full-screen hero that pushed the contact actions under the fold would
    fail three requirements at once, so `dvh` is a styling choice and the source
    order is the thing doing the work.

    M2 ("Time to first concrete work item | < 1 scroll on desktop") is the metric
    that pays for it. A hero that fills the screen a visitor lands on is exactly
    one scroll before the work begins, so M2's desktop target is met with nothing
    left over — this is the ceiling on the hero, and a second full-screen section
    would break it. §9.1's amendment records the same constraint from the page's
    side.

    "Matching Apple's visual style literally" is not at risk: the hero borrows
    the shape of a large opening block and none of the material — no gradient, no
    glass, no shadow, one accent colour, and the only motion on it is none at all
    (§27).

6. Constraints & Assumptions
   6.1 Hard constraints
   ID Constraint
   C1 Free hosting and free tooling only (custom domain ~$10/yr is the sole permitted cost)
   C2 No backend, no database, no auth
   C3 All routes statically generated at build time
   C4 Content published via git push
   C5 Single maintainer (me), part-time, while studying
   6.2 Assumptions
   Content volume stays under ~30 entries for the foreseeable future.
   Traffic is low (hundreds/month), bursty around applications.
   Most recruiter traffic arrives from a link in an application, LinkedIn, or email — so link previews (OG) matter more than search ranking.
   Part II — Functional Requirements
   Requirements use MUST / SHOULD / MAY.

7. Site Map & Routes
   / Home — every section, in page order
   #home #work #trajectory #about (addressable sections of /)
   /work All work — full page on a direct visit or reload; a modal over / when opened from /
   /work/[slug] Case study — full page on a direct visit or reload; a modal over / when opened from /
   /cv.pdf Static file
   /404 Not found
   /maintenance Paused site (see docs/status.md D8)
   /sitemap.xml Generated
   /robots.txt Generated
   /og/[slug] Generated OG image (build time)
   Removed relative to earlier drafts: /projects, /experiences, /activities, /timeline, /writing.
   Removed in v3.0: /work, /about — both 301 to /#work and /#about.
   Removed in v3.4: /photography — 308 to /#about.
   Restored in v3.8: /work — un-retired, redirect deleted (§10, R10.1).

AMENDED v3.0 (2026-09-19). The site is one page. `/` carries every section the
    seven route types used to spread across four of them, and the navbar scrolls
    between them (§8.1) rather than navigating.

    Two routes deliberately survive, and for the same reason in both cases —
    they are the two things a single page cannot do:

      /photography   the gallery is 15–25 images with a lightbox; inlined it
                     would make photography a peer of the work rather than
                     adjacent to it (§4, §12.1).
      /work/[slug]   a case study needs a URL of its own. §6.2 says link
                     previews matter more than search ranking, and a modal
                     cannot be pasted into LinkedIn.

    The redirect sources MUST be exact (`/work`, not `/work/:path*`).
    `public/work/[slug]/cover.webp` and `public/about/placeholder-portrait.svg`
    are real files served under those prefixes, and a wildcard source would
    swallow every cover image on the site.

AMENDED v3.4 (2026-09-20). Two changes to this section, and the second is the
    only place in the document where the *mechanism* of a requirement moved
    rather than its wording.

    **`/photography` is the third retired route.** The gallery is now a
    subsection of About (§12.1), so the route 308s to `/#about` — the section
    the photographs actually live in, not the top of the page. It is a third
    `permanent: true` entry in `next.config.ts`'s `redirects()`, beside `/work`
    and `/about`, and exact-match for the same reason those are: the sources are
    strings, and a wildcard would swallow the real files served under those
    prefixes. `scripts/audit-html.mjs` no longer audits the route, `sitemap.ts`
    no longer lists it, and `metadata.ts`'s `SITE_SECTIONS` — a table of fixed
    routes kept so a page's `<head>` and its OG card could not disagree — is
    deleted outright, because `/photography` was its last member and an empty
    mechanism waiting for a caller is exactly what R21.1 says should not need to
    exist.

    **The paused-site switch is no longer in `next.config.ts`.** It lives in
    `src/proxy.ts`, which is `middleware.ts` under its Next 16 name: the
    framework renamed it in v16, and a proxy defaults to the Node.js runtime
    since v16.0.0. The reason is the one thing `next.config.ts` cannot do — it is
    evaluated *once*, at build time, and the result is baked into the routes
    manifest. Two consequences followed from that and both were bugs:

      switching the pause off needed a whole rebuild. On a deployment where the
      variable is edited in place, the site stayed paused, because the redirect
      was already compiled in.

      the inverse could not be expressed at all. `redirects()` is a static
      table, so "when NOT paused, send `/maintenance` home" had no entry to live
      in — which is why `/maintenance` stayed directly reachable with the site
      live, as a second stale copy of the site that nothing linked to.

    `SITE_MODE` is not `NEXT_PUBLIC_`, so it is never inlined into a bundle; a
    proxy reads it from the real environment on every request, and a change
    takes effect on the next request rather than the next deploy. Three
    properties of the implementation are load-bearing rather than incidental:

      the status is 307, never 308. A permanent redirect is cached indefinitely
      by browsers and search engines, which would let the pause outlive being
      switched off. The three retired-route redirects above are the opposite
      case and stay 308: those routes are gone for good and the result is
      allowed to be cached.

      the matcher excludes `/_next/`, `/og/` and anything carrying a dot, so a
      paused site still serves its own CSS and JS, its social cards still
      resolve, and `/cv.pdf` above all still downloads — a recruiter holding
      that link should not be blocked by a pause. Next tests the matcher before
      the filesystem, so those exclusions have to be stated.

      config `redirects()` run BEFORE the proxy. While the site is paused,
      `/work` and `/photography` therefore land on `/#work` and `/#about` and
      the proxy then forwards them to `/maintenance` like any other page route —
      two hops, terminating, not a loop.

    `next.config.ts` keeps a pointer comment to `src/proxy.ts` and nothing else
    of the switch. `scripts/check-maintenance.sh` is the smoke test: it runs
    `next start` once per mode and prints the status and `Location` for every
    route above.

AMENDED v3.8 (2026-09-20). **`/work` is a route again in the SRS** (R10.8 inverted),
    and its v3.0 redirect is deleted in the spec. Implementation retains the
    redirect `/work` → `/#work` (archive stays the `#work` section on `/`).
    `/about` and `/photography` keep theirs.

    In the SRS, the route is the archive (§10), and it is the same archive the
    dialog over `/` shows. Two shells, one body: `@modal/(.)work` is the
    intercepted presentation and `(site)/work/page.tsx` is the real one. Which one
    a reader gets is decided by how they arrived, not by a flag. In the current
    implementation the archive is the `#work` section on `/`, not a separate route,
    so `#work` remains the navbar's second target and no `(.)work` archive modal
    exists. Case studies at `/work/[slug]` are real prerendered pages and still
    open as a modal over `/` via `@modal/(.)work/[slug]`.

    R7.4's scope narrows in the SRS to the two routes that still retire; in
    implementation all three redirects remain. Wording unchanged where it applies.

ID Requirement
R7.1 All routes MUST be statically generated (generateStaticParams, no ISR, no runtime fetch).
R7.2 /work/[slug] MUST 404 for unknown slugs at build time, not runtime.
R7.3 Slugs MUST be stable once published; renames MUST add a redirect in next.config.
R7.4 (v3.0) A retired route MUST 301 to the section that replaced it, and MUST use an exact-match source. (v3.4: "301" here means a permanent redirect, which `next.config.ts` spells `permanent: true` — 308 in HTTP terms. All three retired routes ship that way, and the distinction that matters is against the pause's 307, not against 301.)
 8. Global Elements
8.1 Header
[Name] Home Work About [Email] [CV]
ID Requirement
R8.1 Header MUST be present on every route.
R8.2 Email and CV MUST be rendered as visually distinct actions (button treatment), not plain links.
R8.3 Email and CV MUST remain visible at 375px width (icon-only form permitted).
R8.4 Header MUST be sticky with a translucent/solid background after 64px of scroll.
R8.5 Nav order MUST place Photography after Work. (v3.4: retired — the item is gone.)
R8.6 Active route MUST be indicated (weight or underline, not colour alone).
R8.7 Header MUST NOT contain a hamburger menu on mobile for 3 links — render them inline.
R8.13 (v3.0) Nav items MUST be scroll anchors on /, and the same anchors reached through / elsewhere.
R8.14 (v3.0) The active item MUST be the section currently under the bar, tracked without a scroll listener.

AMENDED v3.0 (2026-09-19). The nav is now four anchors — Home · Work ·
    Photography · About — into `/`'s sections, not four route links. Off `/`
    the same four become `/#work` and so on rather than a second list that has
    to be kept in step (§8.4's "one source" principle applied to the nav).

    R8.6 reads "section" on `/` and "route" everywhere else, which is why it is
    stated as two requirements above rather than one. The scroll-spy lives in
    the existing `Header` client component: R25.1's three-component budget on
    `/` is exactly full (see §25), so a component of its own would break it.

    The spy MUST use an IntersectionObserver, not a scroll listener — R27.2
    forbids the kind of scroll handling that would justify the cost of one.

AMENDED v3.4 (2026-09-20). The nav is three anchors — Home · Work · About.
    Photography is gone with its section (§12). **R8.5 and R12.5 are retired
    with it**: both existed to give the gallery a place in this bar, and with
    photography a paragraph inside About there is no section left for an item to
    point at. A link to `#about` labelled "Photography" would name a destination
    something it is not, which is worse than not offering it.

    Nothing else here moves. R8.13 and R8.14 read the same with three items as
    with four, and `NAV` in `Header.tsx` is still the only place the order is
    expressed — which is what made this a one-line change rather than a sweep.
8.2 Footer
ID Requirement
R8.8 Footer MUST contain: email (mailto:), GitHub, LinkedIn, CV, and copyright year.
R8.9 Footer MUST render on every route including 404.
8.3 Contact surfaces
Surface Required elements
Hero Email, CV, GitHub
Header Email, CV
Case study footer One-line CTA + Email, CV, GitHub
About Email, LinkedIn, GitHub
Site footer Email, socials, CV
ID Requirement
R8.10 Email MUST be a real mailto: link.
R8.11 A contact form MUST NOT be implemented (third-party dependency, failure mode, spam surface).
R8.12 Availability status MUST come from a single source in site.config.ts. (v3.4: retired with the field.)

AMENDED v3.4 (2026-09-20). Two changes, one of them a deletion.

    **The availability line is gone from the site.** `site.availability` was
    removed from `site.config.ts` entirely rather than reworded, and its four
    consumers with it: the hero (§9.2), About's contact block (§13), the page's
    metadata description, and `personJsonLd().description`. **R8.12 is retired**
    — it existed to keep that one string from disagreeing with itself across
    four render sites, and with the field gone there is nothing left to disagree.
    The replacement description everywhere is `${site.role}, ${site.focus}.`,
    which leads with what the site is rather than with a status that could go
    stale inside a search result.

    It is deliberately not replaced by a softer status line. §9.2's prohibition
    is on sentences that would still be true written by someone else, and "open
    to opportunities" is exactly that.

    **The three actions are one group.** `Email`, `CV` and `GitHub` are rendered
    by `ContactActions` as a single row, and every surface in the table above
    that names them gets the same component. Until now the hero hand-rolled a
    plain GitHub link beside two buttons while the contact section rendered
    three buttons, so the same three destinations were two different objects
    that happened to sit near each other. R8.2's hierarchy is kept rather than
    flattened: the email is the only filled control, because §2.1 says the page
    exists to produce one action. R8.10 (real `mailto:`), R8.11 (no form), R14.2
    (`download` on the CV) and R32.3 (`noopener noreferrer` on the external one)
    are all unchanged and all now enforced in one place.

    **The table above changed with it, in one row.** The case study footer is
    `ContactActions` like the hero and the page's own contact section, so it
    carries all three actions and not just the email — the requirement named a
    one-line CTA and an email because that is all there was; the row now says
    what the surface actually renders. `Header` keeps Email and CV alone, and the
    site footer keeps its own list: both are their own components, not
    `ContactActions` call sites, which is why the grouping did not reach them.

    `Photography footer` leaves the table with the route. §12 records where its
    one remaining photo line went.
8.4 Configuration
All identity strings (name, email, socials, hero copy) MUST live in site.config.ts. No hardcoded personal strings in components.

9. Home
   9.1 Structure
   HERO (full screen; portrait + contact + CV — anchor #home, unnumbered)
   01 WORK (three newest — anchor #work)
     └ "View all work" → /work (§10; a route, not an anchor)
   02 TRAJECTORY (one screen)
   03 ABOUT (body + education + activities + photography — anchor #about)
   04 CONTACT
   AMENDED v3.8 (2026-09-20). The shape above is unchanged — four numbered
   sections, the same four, in the same order — and the two lines under WORK are
   restated. The preview is three entries rather than six, and the `└` line is a
   link to another route rather than an anchor into this one.

   Nothing else in §9.1 moves, including the ordinals: 01–04 are still 01–04,
   and About is still `#about`. The v3.5 amendment above that renumbered them
   down one from five is still the record of why there are four.

   **The diagram's `└` is the load-bearing part and always was.** It says the
   archive belongs to WORK rather than sitting beside it as a fifth section, and
   that is still true: `/work` is reached from WORK's foot, it is the same
   collection WORK previews the head of, and it is linked from nowhere on `/`
   except that one row. Moving the list to its own URL changes what `└` points
   at; it does not change the relationship the symbol drew.
   AMENDED v2.2 (Sept 2026). The archive link was a block of its own between
   TRAJECTORY and SHORT ABOUT, which read as a heading-less sixth section: the
   reader met "All work" after a section it has nothing to do with. It is now
   the last row of FEATURED WORK, under that section's own ordinal. The four
   numbered sections also now sit in one wrapper at one uniform gap — the
   tighter grouping of the first two said TRAJECTORY was a subdivision of the
   work, which the 01–04 ordinals already deny (R26.2). The order and the
   number of sections are unchanged; only where the link sits and how far apart
   the sections are.
   AMENDED v3.0 (Sept 2026). `/` is now the whole site, so the page has six
   numbered sections instead of four: the archive (§10), the about body (§13)
   and a photography teaser (§12) moved onto it from the routes that no longer
   exist. HERO stays unnumbered and outside the wrapper — it is the block the
   rest of the page reports to, not a peer of the six under it.

   The order is a reading order and not a preference: who I am → the three
   things I would show first → everything else → how I got here → who is behind
   it → the adjacent thing → how to reach me. CONTACT stays last for the reason
   §2.1 gives.

   AMENDED v3.4 (2026-09-20). Four changes to the shape above, and the diagram
   is the requirement rather than a description of one.

   **Photography is not a section any more.** It is an `h3` subsection of About
   (§12.1, §13) — three photographs, one sentence, inert. §4's "adjacent, not
   equal" was being enforced by a route boundary; a heading two levels down
   under About enforces it structurally, because it cannot claim the rank a
   numbered section with a rule and an ordinal could.

   **CONTACT moves 06 → 05 rather than leaving a gap.** The ordinals are this
   page's contents list, and a gap in it is the one way a reader could tell a
   section had been deleted rather than moved.

   **The hero is a full screen.** `min-h-[calc(100dvh-3.5rem)]` — `dvh` rather
   than `vh`, because on a mobile browser whose toolbar hides on scroll `vh` is
   the *larger* viewport and a `100vh` hero is taller than the screen it is on;
   the subtraction is the sticky bar's own height (R8.4), so the hero fills the
   space under the bar rather than the whole window. It takes the portrait with
   it, which is why `04 ABOUT` is no longer the section described as
   "portrait + …". The hero stays unnumbered and outside the wrapper.

   **The two work sections are renamed.** `01`'s heading is "Latest Work" and
   `02`'s is "All of My Work". `02`'s heading read "Everything" while the link
   that opened it read "All work", so the same section was named two ways on the
   same page; one name is used for both now.

   **The order is otherwise unchanged** and is still a reading order, not a
   preference.

   AMENDED v3.5 (2026-09-20). `01` and `02` are **one section**, and the four
   that follow it move down one ordinal. The v3.4 paragraph above that renames
   the two sections is superseded by this one: there is one section and its
   heading is "Work".

   **What was wrong was not the naming, it was the count.** A reader met the
   featured three, then met the same three again at the head of an archive of
   fifteen, under a second heading carrying a rule and an ordinal of its own.
   §4's "adjacent, not equal" already says photography must not read as a second
   thing competing with the work; two work sections competed with each other in
   exactly that way, and the second one's heading was doing the job of a "more"
   control.

   **The archive is a disclosure inside the section, not a section.** `#archive`
   survives on the `<details>` itself, so every published link to it still
   resolves and now lands on the control that opens it. It has no ordinal and no
   rule of its own: it is the rest of section 01, not a peer of it. The ordinals
   stay a complete contents list — 01–04 with no gap — for the reason v3.4 gives
   about CONTACT.

   SUPERSEDED v3.8 — the paragraph above, in both halves. There is no disclosure,
   so there is no `#archive` for a published link to resolve; those links are
   broken by design and the route is the fix (see §7 v3.8 on R7.4, and §10 v3.8).
   The second half survives in a different form: the archive has no ordinal of its
   own and is still not a peer of the numbered sections, because it is not on this
   page at all. `/work` is reached from section 01's foot and from nowhere else on
   `/`, which is the same relationship the `└` glyph in §9.1 draws.

   **The order is otherwise unchanged.** Work still comes first, which is what
   metric M2 ("time to first concrete work item < 1 scroll on desktop") and
   §2.1's contact-first principle both require; the merge moves the archive
   *toward* the top of the page rather than away from it, because it is now one
   disclosure below the preview instead of a second section further down.

   9.2 Hero
   ID Requirement
   R9.1 Hero MUST contain, above the fold at 375×667: name; role + institution + technical focus; current build with link; email button; CV button; GitHub link.
   R9.2 Hero copy MUST come from site.config.ts.
   R9.3 (v3.4) Hero MUST NOT contain video, canvas, or an animated background. The portrait — one image, moved here from About (§13) — is the only photograph it MAY carry.
   R9.4 Hero text MUST NOT animate in on first paint (it is the LCP element).
   Reference copy — density is the requirement, wording is mine to finalise:

[NAME]

Computer Science undergraduate at BINUS University,
building AI systems and agents.

Currently building Chiro — a personal AI agent that turns
ideas into actions. →

[ Email ] [ CV ] [ GitHub ]
Prohibited copy: "and things I find interesting", "passionate about", "aspiring", "turning coffee into code", and any sentence that would still be true if written by someone else.

AMENDED v3.4 (2026-09-20). Three things, and the first is a deletion rather than
an edit.

**R9.1 loses "availability."** The reference block above loses its line with it —
"Open to SWE / ML internships, 2027." is gone, and `site.availability` with it
(§8.3). The hero states who I am and what I am building and makes no claim about
being available. It is deliberately not replaced by a softer status line: §9.2's
own prohibition is on sentences that would still be true written by someone
else, and "open to opportunities" is exactly that.

**R9.3 is amended, not repealed.** The hero now carries the portrait, which R9.3
as written forbids outright. A *portrait* is not what §12 was written against.
§12 exists so photography does not become a second professional identity
competing with the work (§4), and R12.3 has always carved the portrait out of
the containment rule by name. v3.4 moves that one portrait from About into the
hero rather than adding a second, so the site still has exactly one photograph
of its subject — and the video, canvas and animated background the requirement
also forbids are all still forbidden.

The portrait is deliberately **after** the text in source order, and that is
load-bearing rather than cosmetic. At 375×667 the two stack, and R9.1's list
stays above the fold only because the portrait is what falls below it; putting
the image first would have pushed the CV button off a small screen to buy a
picture. It is `priority` (eager) because it is the LCP element on a wide screen,
which is not a conflict with R20.8 — that rule is about images below the fold,
and this one is not.

The decorative "Scroll" cue at the foot of the hero is static and
`aria-hidden`. The navigation directly above already offers every destination it
hints at, so a second link would be a duplicate for a screen reader to step
through to say the same thing; and a bouncing arrow is precisely what R9.4 and
R27.6 forbid on first paint. Its one literal string, "Scroll", is interface copy
rather than an identity string, so R8.4 does not reach it.

9.3 Work (section 01 of /, anchor #work)
ID Requirement
R9.5 (v3.5, amended v3.8) The section MUST open on a 3-entry preview, then one link to the complete archive at /work. The preview MUST be the three newest entries by `startDate` — the archive's own head, derived rather than hand-listed.
R9.6 Each card MUST show: title, one-line description, technologies, cover, and at least one of live/repo link.
R9.7 Technologies MUST render as secondary metadata, never as the card headline.
R9.8 Cards MUST be stacked vertically on mobile, not a horizontal scroller.
R9.12 (v3.5, amended v3.6, restated v3.8) The archive MUST be reachable with JavaScript disabled, and no project MUST be drawn twice on /.
    v3.8 restates rather than amends: the second clause is now true by construction, because `/` renders one list and the archive renders on another route. The first clause is met by `/work` being a real route — a reader with no JavaScript follows an ordinary `<a href="/work">` and lands on prerendered HTML with working filters.
R9.13 (v3.5, restated v3.8) The link that opens the archive MUST have an accessible name that says what it does, and MUST NOT be a duplicate of the section heading. It reads "View all work" and the heading reads "Work".
R9.14 (v3.6) SUPERSEDED v3.8 — it described a disclosure that no longer exists. Its second sentence, which required the archive to list every entry and a filter to narrow that whole collection, is restated in R10.1 and R10.3, where it always belonged.
R9.15 (v3.7) SUPERSEDED v3.8 — it specified the arrangement of a control row and a collapsing preview, neither of which is rendered.
    R9.12 and R9.13 are numbered after §9.4's R9.11 rather than after R9.8 on
    purpose: R9.9–R9.11 are cited by §9.4 and by `scripts/`, and renumbering a
    requirement that is already referenced is how a spec starts lying to its own
    code. The ids are append-only for the same reason the SUPERSEDED lines are
    written in place rather than by deletion.
    R9.12's second clause is the one v3.6 amended, and it is left in the table
    with both tags so the change is visible from the table alone. v3.5 wrote it
    as "the preview MUST NOT be drawn a second time while it is open", which
    forbade the append the v3.6 paragraph below requires; read literally against
    v3.6 it would fail on a page that is behaving correctly. What the clause is
    actually for — and what it still enforces — is that no project appears twice,
    which is a property of the render rather than of the disclosure's state.
    R9.14 and R9.15 described the disclosure's arrangement, and there is no
    disclosure: v3.7's arrangement is not superseded by a better arrangement, it
    is void because the two lists are no longer on one page.

AMENDED v3.1 (2026-09-19). The cards are tiles: eyebrow (type, year), title,
one-liner, role · team · duration, outcome, technologies, cover, then the corner
affordance — and 3-up from `lg`, 2-up from `sm`, stacked below. R9.6's field list
is unchanged and every field is still on the card; only the arrangement moved.

R9.8 still holds, because it forbids a horizontal scroller and a grid is not one.
R9.6's duration is `context.duration` where the entry has it and the date range
where it does not — `context` is optional in the content model (§17.1), so
without that fallback the requirement would be met on some entries and not
others, which is the same as not meeting it.

The corner `+` is decorative markup, not a control: the title link stretches over
the whole tile (`after:inset-0` against a `relative` card) so a click anywhere on
it opens the case study, and a second link to the same destination would be a
duplicate for a screen reader. The external links sit above that overlay via
`z-10`, which is why they stay clickable and the `+` does not.

AMENDED v3.3 (2026-09-19). R9.6's field list loses the role / team / duration
line and the outcome line. The tile carries four blocks plus its cover now —
eyebrow, title, one-liner, technologies — and the v3.1 sentence above that says
the field list is unchanged is superseded by this paragraph.

    The two fields are not the same kind of loss, and the difference is the
    reason this is an amendment rather than a quiet deletion:

      role / team / duration  §11.1's hero states all three, so the card was
                              repeating itself one click away. Nothing leaves
                              the site.
      outcome                 Has no second home. It stays in the frontmatter
                              and still validates (§17.1, §34 — an outcome
                              states a number or states what shipped), and
                              every entry's `## Result` section carries the
                              substance in the body, but **no template renders
                              the field itself any more**. Re-rendering it is
                              one conditional in `WorkCard` if that turns out
                              to have been the wrong trade.

    R9.7 is untouched and now does more work: with the outcome gone, the
    technologies line is the only secondary metadata left on the tile.

AMENDED v3.4 (2026-09-20). Two changes, both of them naming rather than
    shaping.

    **The heading is "Latest Work".** It read "Selected Work". `audit-html.mjs`
    slices this section by `aria-labelledby="featured-heading"` rather than by
    that text, so the identifier the R9.5 check depends on did not move; only
    the check's own message names the new heading.

    **`WorkCard` gains a `dense?: boolean` prop, and this section does not pass
    it.** §10's archive does. The featured row is a pitch and keeps the larger
    tile; the archive is an index and takes the smaller one — see §10 for what
    the dense variant changes and what it deliberately leaves alone. Nothing in
    R9.5–R9.8 moves: R9.8 still holds with three tiles in a grid, and R9.6's
    field list is untouched by either variant.

AMENDED v3.5 (2026-09-20). The section absorbs §10 — there is one work section
    now — and R9.5 is rewritten. Everything the v3.1, v3.3 and v3.4 paragraphs
    above say about the *card* still stands: the tile is unchanged, the `dense`
    variant is unchanged, and R9.6's field list is what it was after v3.3.

    **The preview is six entries, and only the top of it is pinned.** R9.5 said
    "exactly 3 entries, selected by `priority: 1..3`", and `getFeaturedWork()`
    threw otherwise. That worked while the homepage showed three and the archive
    was a separate section; at six it would have meant six hand-maintained pins,
    which is a second list to keep in step with the archive — precisely what
    R21.1 exists to prevent for content, applied here to the composition of the
    page. Three may still be pinned, and they still occupy the first three
    places; the other three are derived:

      `priority` (1..3, asc) → `in-progress` → newest `startDate` → newest
      `endDate` → slug

    The last two steps only ever separate entries that began in the same month,
    and the slug tiebreak exists so the result never depends on directory read
    order. Where that leaves an arbitrary choice — the current archive has five
    entries tied on both dates — **`priority` is the lever**: pinning a different
    entry moves it to the top and pushes one out. A diversity rule ("no more than
    N of one type") was considered and deliberately not written: the natural
    order already yields three types and both in-progress entries, and a rule
    that reshuffles a six-item list to defend a property it already has is a rule
    that will misfire later.

    `getFeaturedWork()` is deleted; `getPreviewWork(n = PREVIEW_SIZE)` replaces
    it and does not throw. What the build still fails on is the thing that is
    actually an authoring error: **more than three entries setting a `priority`,
    or two claiming the same slot.** That check stays exactly where it was.

    **The preview is not drawn twice.** Opening the disclosure replaces the six
    tiles with the archive rather than appending ten more below them. Appending
    would have shown a project twice on the way to an archive that is meant to be
    the whole body of work, and it would have broken R10.3: `WorkArchive` filters
    the list it renders, so a filter would have left the previewed entries on
    screen while the count line disagreed with both lists. Swapping means the
    filter always narrows everything.

    SUPERSEDED v3.6 — the mechanism, not the principle. The section does append
    now (R9.14), and the duplication this paragraph avoided is avoided instead by
    not rendering it: see the v3.6 block below. R10.3 is still met, and by the
    route the paragraph did not consider — the six are in the filtered list too.

    UNSUPERSEDED v3.7 — v3.7 goes back to swapping and keeps only the *reason*
    the paragraph above gives for it. The arrangement it describes is the one
    that ships again, minus the claim that appending would break R10.3, which
    v3.6 showed is answered by the six being in the filtered list rather than by
    the swap. Read the paragraph for its principle, which holds, and not for its
    citation of R10.3, which does not.

    The swap is one CSS rule (`[data-work]:has(details[open]) [data-work-preview]
    { display: none }`) rather than state lifted into React, which is what keeps
    the section a server component — R25.1 stays at 2 of 3 on `/`. A flex `order`
    swap would have been the other way to do it without JavaScript, and it is
    rejected: it would put the control ahead of the preview in tab order, which
    R28.4 forbids.

    SUPERSEDED v3.6 — that rule is gone. `:has()` keyed off the disclosure's open
    state; v3.6 keys off whether a filter is active, which is a different question
    with a different answer, and the rule is now two rules on a section attribute.
    The `order` swap is still rejected for the same reason as before, and the
    section is still a server component.

    UNSUPERSEDED v3.7 — the rule is back, and it is the one v3.7's arrangement
    runs on. v3.6 was right that open and filtered are different questions; v3.7
    answers both with one condition rather than picking between them, because
    both are the same layout: the archive is the visible list whenever either is
    true. The `order` swap is still rejected, and for a sharper reason than
    before — it would move the control *in the DOM*, and v3.7 gets the row to the
    top without moving anything, by collapsing what is above it.

    **The control is a native `<details>`/`<summary>`.** It brings the toggle,
    the expanded state it announces, and keyboard operation with it, so there is
    no `aria-expanded` to maintain and no focus management to write. R9.12's
    no-JavaScript clause is satisfied by the element rather than by a fallback:
    with scripting off the summary still opens and the archive is still there
    (R29.8). R9.13 is the one requirement the old exit link failed — it read "All
    of My Work", the heading of the section it pointed at, so the same thing was
    named twice on one page. The control now reads "View all work" / "Show
    fewer".

    **No entrance animation**, for the reason v3.1 removed `Reveal`: R27.6
    forbids animating what can sit above the fold, and the preview can. The only
    motion is the label swap and a 200ms chevron rotation, both of which
    §27.4's `prefers-reduced-motion` override already collapses.

AMENDED v3.6 (2026-09-20). R9.14 is new. The control now **appends** rather than
    swaps: the six tiles stay exactly where they are and the remaining nine
    arrive underneath them.

    SUPERSEDED v3.7 — the arrangement only. v3.7 puts the control row above the
    grid, so the six collapse instead of staying put, and R9.14's first sentence
    is replaced by R9.15. Everything below this line about *what the lists
    contain* is still the state of the world; read it for the marking, the count
    line and the filter reset, and not for where the tiles sit.

    The v3.5 reasoning was that appending "would have shown a project twice on
    the way to an archive that is meant to be the whole body of work". The first
    half of that is a real problem and the second half is the wrong fix for it.
    A reader pressing a control labelled "View all work" is asking to see more;
    replacing what they were looking at is an answer to a question they did not
    ask, and it moves the page under them in the same gesture. So the duplication
    is solved where it occurs — at the render — rather than by removing one of
    the two lists.

    **The six are in the archive list too, marked `data-archive-preview`.** This
    is not redundancy; it is what R9.14's second sentence requires. R9.14 is why
    the swap could not simply be reversed: `WorkArchive` narrows *the list it
    renders*, so an archive holding only the nine would answer a filter for `ai`
    with the ai entries that happened to miss the preview, and the count line
    would report a subset while reading like a total. A filter that silently
    ignores six of fifteen projects is the failure mode this pass exists to
    prevent, and it is invisible in every state except a filtered one.

    **Two views, one rule each**, in `globals.css`:

      `[data-work]:not([data-filtered]) [data-archive-preview]` → hidden
      `[data-work][data-filtered] [data-work-preview]`           → hidden

    The first hides the marked six while nothing is filtered, which is the
    duplication the v3.5 paragraph was right about. The second hides the preview
    once a filter is active, because in that state the archive is the list and
    the preview would be a second, unmoved copy of six of its rows. `data-filtered`
    is written by the prefilter on the first frame and by `WorkArchive` from
    hydration onward; both halves are needed and neither is an animation, so
    §27.4 has nothing to collapse here.

    **`:has()` was the obvious tool and it is the wrong one.** The rule v3.6 needs
    depends on whether a filter is set, not on whether the disclosure is open, and
    those are independent: a filtered deep link opens the disclosure *and* sets
    `data-filtered`, while an unfiltered `/#archive` opens it and must still show
    the six. Keying off `details[open]` would have hidden the preview for a reader
    who opened the section and touched nothing. The section attribute is also the
    one thing left for a *client* component to own — `WorkArchive` writes it in a
    layout effect — which is where the state's real owner already is.

    SUPERSEDED v3.7 — the reasoning is sound and its premise is gone. Under v3.7
    the unfiltered-and-open state is *supposed* to hide the preview, so the two
    conditions agree and `:has()` comes back alongside `data-filtered` rather than
    instead of it. The last sentence still holds: `data-filtered` is still
    `WorkArchive`'s to write, and still the one thing CSS cannot see for itself.

    **Collapsing clears the filter.** A filter hides the preview, so closing the
    disclosure on top of one would hide the preview, collapse the archive, and
    take the controls that undo the filter with it: the section would be a heading
    and a row reading "View all work". R9.12's state would be recoverable only by
    reloading. §12's rule that collapsing returns the section to its initial state
    already covers this — the filter is part of the state — so `WorkArchive`
    listens for the disclosure's `toggle` and resets the filter on close, which
    also restores the URL.

    v3.7 makes this load-bearing rather than tidy. The preview is now hidden
    whenever a filter is set, so a close that left the filter in place would hide
    the preview *and* collapse the archive, leaving a heading and a row over
    nothing at all. The reset is what makes the closed state always the six.

    **What did not move.** R9.5's derivation, R9.6's field list, the `dense`
    variant, the `<details>`/`<summary>` control, R9.13's labels, the ordinals in
    §9.1, the prefilter's first-paint guarantee and R25.1's two of three are all
    untouched. `WorkSection` is still a server component and still imports the
    same three components; the pass added one prop and one attribute.

AMENDED v3.7 (2026-09-20). R9.14 is superseded and R9.15 is new. The control row
    now leads the grid: the preview collapses away, the row rises to sit under the
    section heading, and all fifteen tiles follow it.

    v3.6 argued that a reader pressing "View all work" is asking to see more, so
    nothing they were looking at should move. That is a fair reading of the label
    and it is not the one that won: the same control carries the count, the type
    filter and the year filter, and controls for a list belong above the list they
    govern. Left below, the row is a control panel for fifteen tiles that the
    reader has to scroll past six other tiles to reach. Both readings are
    defensible; the user's instruction settled it, and this block records the
    reading rather than only the verdict.

    **Everything v3.6 established about the collection survives.** The archive
    still lists all fifteen (R9.14's second sentence is not superseded and is now
    restated inside R9.15), the six are still in it marked `data-archive-preview`,
    a filter still narrows the whole collection, and the count line still reports
    a total. v3.7 changes which of the two lists is drawn, and nothing about what
    either of them contains.

    **Open and filtered are one arrangement, so they are one condition.** v3.6
    had two rules because it had two different layouts; v3.7 has one layout for
    both, so `[data-work]:has(details[open])` and `[data-work][data-filtered]`
    hide the same thing in the same way. The v3.6 block's objection — that keying
    off `details[open]` would hide the preview for a reader who opened the section
    and touched nothing — was an objection to hiding the preview in that state,
    which is now precisely the intent. `data-filtered` remains, and remains
    `WorkArchive`'s to write, because a filter can be set while the disclosure is
    open and the section has to render identically either way.

    **The row reaches the top by collapsing what is above it.** Nothing is
    re-parented and no `order` is set: the preview becomes `display: none`, so the
    `<details>` is the first visible child of the section's column and the flex
    column puts it at the top. That is also why the arrangement holds with no
    transition running — the motion is what makes the change readable, not what
    makes it true (R27.8).

    **Two findings from building it, both recorded because both were invisible
    from the outside.** The collapse is by `grid-template-rows: 1fr → 0fr` on a
    wrapper, not by `height: auto → 0`. The latter needs
    `interpolate-size: allow-keywords`, and a browser that parses that declaration
    and does not honour it does not fall back to an instant change — it holds the
    start value for the full duration and then snaps, which is a jump wearing a
    transition's timing and looks correct in every screenshot.
    `scripts/measure.mjs` samples the height across the transition and is what
    caught it. And the hiding rules are written **outside any `@layer`**: Tailwind
    puts `.grid` on the preview, utilities outrank `@layer components`, and a
    `display: none` written in a layer loses that comparison and hides nothing —
    the six tiles sit at zero height and stay in the tab order and the
    accessibility tree. The same script reports the collapsed height as zero
    either way; what distinguishes them is `display` in the computed style.

    **What did not move.** R9.5's derivation, R9.6's field list, R9.7, R9.8, the
    `dense` variant, R9.12, R9.13, the `<details>`/`<summary>` control, the
    ordinals in §9.1, R10.1–R10.8, the prefilter's first-paint guarantee and
    R25.1's two of three are all untouched. `WorkSection` is still a server
    component; the pass added one wrapper `<div>` and no prop at all. `WorkArchive`
    is unchanged below its comments.

AMENDED v3.8 (2026-09-20). **The section ends at three tiles and a link.** The
    v3.5, v3.6 and v3.7 blocks above are three arrangements of a page that held
    both lists, and each one argued about which of the two the reader should be
    looking at. v3.8 removes the question: the preview is three entries, the
    archive is another route, and there is nothing on `/` to open, collapse,
    append or swap.

    ```
    /                     01 Work · three tiles · "View all work"
       "View all work" →  <Link href="/work">   (intercepted → archive dialog)
    /work                 count · type ▼ · year ▼ · 15 tiles, 4-up, dense
       tap a tile →       <Link href="/work/x"> (intercepted → detail dialog)
    /work/x               ← All work  + the case study body, unchanged
    ```

    **R9.5 loses `priority`, and this is the pass's one editorial cost.** The
    three newest by `startDate` are whatever the dates say; there is no longer a
    way to lead with a project the dates do not favour. The field is out of
    `workSchema`, out of all fifteen entries in `content/work/`, and out of
    `scripts/validate-content.ts`. The user chose this explicitly and it is what
    "3 recent" means literally — but it is a capability removed, not a bug fixed,
    and if it turns out to matter the fix is one tier in `getPreviewWork` and the
    field back in the schema, which is cheap to add and was expensive to remove.

    **The preview is the archive's head, not a second sort.** §24.1 already sorts
    newest-first, so `getPreviewWork` reduces to `loadWork().slice(0, 3)`. v3.5
    through v3.7 derived the preview from the archive *plus* a tier on top of it;
    there is no tier now, so `preview[i] === archive[i]` for the first three by
    construction rather than by two orderings happening to agree. `PREVIEW_SIZE`
    is 3 and the three are not marked in the archive — there is no second copy of
    them anywhere for a marker to distinguish.

    **R9.12 gets stronger by getting simpler.** Its old second clause was a claim
    about a render state ("no project twice in any state of the section"); `/`
    now draws one list and `/work` draws another, so the clause is true by
    construction and the section has no states. Its first clause — reachable with
    JavaScript disabled — was the reason the `<details>` was native and is now
    met by the archive being a prerendered route a reader can reach with an
    ordinary link.

    **R9.13 keeps its wording and changes its spelling.** The control was a
    `<summary>` reading "All of My Work"; it is now a `<Link>` reading "View all
    work", with the count line beside it as the summary's supporting text was.
    The requirement was always that the accessible name says what it does and is
    not the heading again — the heading reads "Work" and the link reads "View all
    work", so both halves still hold. It is the same class of change v3.5 made in
    the other direction.

    **R9.14 and R9.15 retire.** R9.14 named an append and R9.15 named a collapse
    and a control row; neither has a subject. They are marked SUPERSEDED rather
    than deleted because the reasoning inside R9.14's second sentence — the
    archive lists every entry, a filter narrows the whole collection — is real and
    is now stated where it belongs, in R10.1 and R10.3. See §10 v3.8.

    **What did not move.** R9.6's field list, R9.7, R9.8, the `dense` variant
    (which the archive still uses, now 4-up), R9.9–R9.11, the ordinals in §9.1,
    and the whole of R10.1–R10.7. `WorkSection` is still a server component. It
    lost the `<details>`, the `<summary>`, the `data-work-preview` wrapper and the
    `hasMore` toggle; it gained no state, no prop and no client component. `/`
    drops from two client components to one (§25).


9.4 Trajectory
ID Requirement
R9.9 Trajectory MUST occupy one screen or less and MUST NOT be a separate route.
R9.10 Four stages with manually authored labels; each links to /work?year=YYYY.
R9.11 MUST NOT use scroll hijacking, pinning, or horizontal scroll capture.
2024 ————— 2025 ————— 2026 ————— NOW
Learning Building AI systems Independent
to build with teams & product systems

AMENDED v3.0 (Sept 2026). R9.10's link target moved with the archive. It is a
    query string on `/` plus an anchor, not a route, and it MUST be a plain
    `<a>` rather than a client-side link: R10.4's first-paint guarantee comes
    from a parser-blocking script that runs on document load, and a soft
    navigation would change the query string without re-running it — a filter
    that silently does nothing.

    SUPERSEDED v3.8 — both sentences. v3.8 restores R9.10's original target:
    the archive is a route again, so the link is `/work?year=YYYY` and there is
    no anchor. The `<a>`-over-`<Link>` argument above inverts with it. R10.4's
    guarantee still comes from a parser-blocking script, and that is now the
    reason a `<Link>` is *worse* rather than better: a soft navigation renders
    the target's markup through React, and a `<script>` that arrives as
    React-rendered markup does not execute. The script tag would be in the
    HTML and the filter would not run — the same silent no-op, reached from the
    other direction. See `Trajectory.tsx`.

9.5 Short About
One paragraph, portrait photo, and one text line linking to photography: "I also shoot. →" — text only, no image preview.

AMENDED v3.0 (Sept 2026). Short About and §13's About were two descriptions of
    one thing, kept apart only because they lived on two routes. They are one
    section now (§13), because on one page two Abouts in a row is what the
    reader would actually meet. `site.shortAbout` opens §13's body rather than
    sitting in a section of its own; the contrast between a one-paragraph
    summary and a 200–350 word body was a route boundary, not an editorial one.

    The photography line R9.5 describes is R12.4's link, and it now points at
    §12's own teaser section on the same page rather than at another route.

10. Work Archive (/work)
    ID Requirement
    R10.1 Single page listing all entries, newest first.
    R10.2 Filter controls for year and type. State MUST be reflected in the URL query string.
    R10.3 Filtering MUST be client-side over pre-rendered items (no route change, no refetch).
    R10.4 Deep links (/work?year=2025&type=ai) MUST render correctly on first paint.
    R10.5 Empty filter result MUST show a message and a reset action.
    R10.6 Each row/card MUST show: title, one-liner, year, type, technologies, cover thumbnail.
    R10.7 Entries MUST NOT be paginated in V1.
    R10.8 (v3.0, INVERTED v3.8) The archive MUST be a route of its own, and MUST NOT be a section of `/`.

AMENDED v2.2 (Sept 2026). The page now follows the same frame as every
    other content route (see §26.1): title and one sentence, then the list under
    a section heading of its own ("Everything"), then a contact section. The
    heading is new because the entries previously hung directly off the h1, so
    nothing said where the archive began (R29.2). The contact section is R10's
    addition to §9.1's CONTACT pattern; the route was the only content route
    with no way to make contact from the page. No requirement above changes.

AMENDED v3.0 (Sept 2026). The archive is section 02 of `/`, reached by the
    navbar's Work item, the "All work" exit at the foot of section 01, and the
    Trajectory strip's year links. `/work` 301s here (R7.4).

    R10.2 and R10.4 keep their meaning with a new spelling: the query string
    still carries the filter and the deep link is still correct on first paint,
    but the URL is now `/?year=2025#archive`. The prefilter that guarantees
    first paint is unchanged and still runs before the list parses — which is
    why R9.10's year links navigate rather than soft-navigate.

AMENDED v3.1 (2026-09-19). The archive is a 2-up grid of the same tiles §9.3
    uses, rather than a list of index rows. R10.6 already says "row/card", so its
    field list needs no change; the tiles carry type and year in the eyebrow, as
    the index column did. R10.7 (no pagination) and R10.4 (first-paint deep link)
    are untouched — the prefilter selects on `data-archive-item`, `data-type` and
    `data-year`, which are still on the `<li>` and not on anything this pass
    moved.

AMENDED v3.3 (2026-09-19). The archive's controls are **two native `<select>`s
    on one row with the count line**, replacing the two chip rows that sat above
    it. R10.2's "chips" is now "controls"; everything it requires of them is
    unchanged.

    **Two of them, not one.** R10.4's deep link carries a type *and* a year at
    once (`/?year=2025&type=ai#archive`), and a single `<select>` holding both
    sets as option groups could express only one at a time — it would render a
    correctly filtered list whose control misreported the state, which is a
    worse failure than the chips' clutter. Each control keeps an empty "All
    types" / "All years" option, which is the state R10.5's reset returns to and
    the filter's neutral value in the URL.

    **Native, not a custom listbox.** The platform brings keyboard handling,
    type-ahead, the touch picker and the announcement; a custom one would be a
    focus trap, an outside-click handler and a roving tabindex reimplementing
    what already ships. R29.6 changes with it — see §29.

    R10.6 loses `role` and `outcome` in the same pass — see §9.3 for what each
    one costs. The archive is where that matters most: it renders every entry, so
    those two lines were fifteen times the noise the featured row carried three
    times. R10.6 gains `technologies`, because the tiles show it and the
    requirement had never named it.

    Nothing else in §10 moves. The data attributes R10.2 and R10.4 depend on are
    on the `<li>`, not on the card or the controls, so the prefilter is
    untouched by this pass — as it was by v3.1.

    `ArchiveItem` (`src/lib/content.ts`) narrows with the requirement: it is the
    RSC boundary for the client-side list, so a field the card no longer draws is
    payload the serializer still sent for every entry (R25.1).

AMENDED v3.4 (2026-09-20). The archive is a **3-up grid from `lg`**
    (`sm:grid-cols-2 lg:grid-cols-3`) of the **dense** tile — the variant
    `WorkCard`'s `dense` prop exists for (§9.3). Six entries now fit in two rows
    where they took three, which is §10 doing its job: the reader scans an index
    rather than paging through one.

    `CARD_SIZES` moves with the grid, and it is the section rather than the card
    that owns it. The third column is the main lever on card size, and
    `next/image` cannot infer its own cell, so a tile that guessed would fetch a
    source too small for its slot and render soft.

    What `dense` changes is frame, not content: smaller padding, tighter inner
    gaps, the one-liner stepping down to the metadata size, and the cover
    16/10 → 16/9. **The title keeps its step.** Shrinking it with everything else
    would scale the card without changing what it says, and the title is the one
    thing on the tile a reader is actually looking for — the hierarchy comes
    from everything else stepping down. The `gap-s-6` between columns is
    unchanged even though the columns are narrower: the tiles shrank, the
    breathing room between them did not.

AMENDED v3.6 (2026-09-20). The archive lists **all fifteen** entries in every
    state, where v3.5 hid the whole list until the disclosure was open. It is the
    section's second half now rather than a panel behind a control (§9.3), and the
    six the preview draws are in it too, marked `data-archive-preview`.

    R10.1 ("single page listing all entries") and R10.7 ("not paginated") were
    never in question; what this settles is R10.3. The filter narrows **the
    collection**, and the collection is fifteen — not the nine a reader has not
    already scrolled past. §9.3's v3.6 block has the reasoning; the consequence
    for this section is that the marked six are hidden by CSS rather than absent
    from the list, so `visible.length` and the count line are computed over all
    fifteen and the empty state (R10.5) can still be reached from any filter.

    Nothing else in §10 moves. R10.2's two `<select>`s, R10.4's prefilter, the
    `data-archive-item` / `data-type` / `data-year` attributes on the `<li>` and
    `CARD_SIZES` are untouched — the pass added one attribute to each `<li>` and
    left the ones the prefilter selects on exactly where they were.

    STILL IN FORCE UNDER v3.7 — every sentence above about the collection. What
    v3.7 changes is when this list is *drawn*, not what it holds: it is the only
    list whenever the control is open or a filter is set, and the marked six are
    hidden from it only while the preview is the list. `visible.length` and the
    count line are still computed over all fifteen, R10.5's empty state is still
    reachable from any filter, and the prefilter's attributes are still where
    they were.

    R10.1–R10.8 are otherwise untouched. Everything the dense variant must still
    carry is unchanged — R9.6/R10.6's field list, R9.7's technologies, the badge,
    the hover, the stretched link and the `z-10` on the evidence links. And the
    data attributes the R10.2 controls and the R10.4 prefilter select on are
    still on the `<li>`, not on the card, so the prefilter is untouched by this
    pass — as it was by v3.1 and v3.3. The link at the foot of §9.3 that opens
    this section is relabelled "All of My Work", matching the heading it points
    at; see §9.3.

AMENDED v3.5 (2026-09-20). **Every R10.# requirement is unchanged.** The archive
    is still a section of `/` (R10.8), still filtered client-side over
    pre-rendered items (R10.3), still unpaginated (R10.7), and its deep links are
    still correct on first paint (R10.4). What changed is where it sits: it is a
    disclosure inside §9.3 rather than a numbered section of §9.1 — the v3.4
    paragraph above that calls it "the archive" of a section 02 is superseded.

    **R10.4 needed a second job.** The prefilter's guarantee was "no paint can
    contain an unfiltered row"; with the archive behind a closed `<details>`, the
    stronger failure is that a correctly filtered list sits behind a summary
    nobody has opened. So the same parser-blocking script now opens the
    disclosure when a filter is present *or* when the hash is `#archive`, and it
    still runs and still precedes the list — the ordering guarantee is unchanged.
    The `#archive` clause is not only for filtered links: the Trajectory strip's
    `NOW` stage, the 404's Work link and every case study's back link carry no
    filter, and all of them would otherwise land on a closed control.

    Nothing about the prefilter's *filtering* changed, so R10.1–R10.7 keep their
    meaning without qualification. The one thing v3.5 adds is the case where
    `#archive` is a plain `<div>` — when the archive is no larger than the
    preview, §9.3 renders it alone and the script checks the tag name before
    touching `.open` rather than assuming a `<details>`.

    `scripts/check-prefilter.mjs` grows the same clause: its sandbox gains
    `getElementById` and `location.hash`, and each case now asserts whether the
    disclosure was opened. Without the stubs the script would have thrown on its
    first line and been swallowed by its own `try/catch`, which would have read
    as a pass.

AMENDED v3.8 (2026-09-20). **R10.8 is inverted, and every other requirement in
    this section is unchanged.** The archive is a route of its own again —
    `/work` — for the first time since v3.0 retired it. The v3.0 308 is out of
    `next.config.ts`, `/work` is in `sitemap.ts` at 0.9, and the 404's Work link
    and every case study's lead point at it.

    R10.8's inversion is worth writing down rather than quietly deleting,
    because v3.0 had a real reason for it and v3.8 does not overturn that
    reason — it removes its premise. v3.0 said the archive must not be a route
    because the site was becoming one page, and a route would have been a second
    place the same list lived. Under v3.8 the list lives in exactly one place
    and that place is `/work`; `/` draws three tiles and a link. There is no
    second copy for the requirement to protect against, so "must not be a route"
    would now forbid the only arrangement that satisfies it.

    **The anchor goes with it.** `#archive` is gone from every link, the
    prefilter's hash clause is gone from the script and from
    `check-prefilter.mjs`, and `/?year=2025#archive` becomes `/work?year=2025`.
    R10.2 and R10.4 keep their meaning with the new spelling; R10.4's guarantee
    is still the parser-blocking prefilter, and it is still the reason R9.10's
    stage links are plain `<a>` elements.

    **What the route buys that the anchor could not.** A reader with JavaScript
    disabled now reaches the whole archive by following an ordinary link, which
    is what R9.12 asks for and what a `<details>` inside `/` could only satisfy
    by rendering the list closed and unreachable. `/work` is prerendered, so the
    no-JS reader gets fifteen entries and working `<select>`s.

    **The HTML `title` and the frame.** The route renders a `← Work` lead (to
    `/#work`) and an `h1` of "All work", the same as any content route (§26.1).
    Reached from `/`, it is intercepted into the `@modal` slot instead and
    renders as a dialog — R10.8 is satisfied either way, because the
    interception is a rendering of the route rather than a second route. Which
    one a reader gets is a fact about how they navigated, not about what they
    asked for.

    **`getAllWork()` is the single source.** R10.1's "newest first" is §24.1's
    sort, and §9.3's three-tile preview is `loadWork().slice(0, 3)` — the head
    of this same list. Before v3.8 the preview had its own tier on top of the
    sort (the retired `priority` field); now the two agree by construction
    rather than by two orderings happening to match.

    **`WorkArchive` lost its state machine.** v3.5–v3.7 gave it a `previewSlugs`
    prop, a `data-filtered` attribute, a `toggle` listener and a filter reset on
    collapse, because it had to decide whether it was the preview or the archive.
    On its own route it is only ever the list, and all of that is gone. The
    filter, the count line, the empty state (R10.5), the `<li>` attributes and
    `CARD_SIZES` keep working exactly as §10 has described them since v3.3 —
    except `CARD_SIZES` and the grid, which move to 4-up (§10 v3.4's paragraph
    describes a 3-up that no longer exists in this frame).

11. Case Study (/work/[slug])
    11.1 Page frame
    HERO title · one-liner · role · team size · dates · context badge · links
    BODY framework sections (§18)
    CONTRIBUTION mandatory when teamSize > 1
    RETROSPECTIVE optional
    LINKS + CTA
    RELATED 2 entries
    ID Requirement
    R11.1 Sections with empty content MUST NOT render (no empty headings, no "Coming soon").
    R11.2 "My Contribution" MUST render when teamSize > 1; build MUST fail if contribution is missing in that case.
    R11.3 context.eventNote MUST render next to any competition name.
    R11.4 Body text MUST be constrained to max 68ch.
    R11.5 Rendered body sections MUST NOT exceed 6.
    R11.6 Images MUST have explicit dimensions and alt text; build MUST fail on missing alt.
    R11.7 Page MUST end with a contact CTA.
    R11.8 Related entries MUST be selected by shared type then nearest date, computed at build.
    R11.9 (v3.0) The route and the modal MUST render the same content from one component; the route MUST remain, for direct links, reloads, crawlers and OG previews.
    R11.10 (v3.0) The modal MUST trap focus, close on Esc, on a backdrop click and on browser Back, and restore focus to the card that opened it.
    R11.11 (v3.0) The modal MUST lock page scroll while open; the page MUST NOT scroll behind it.
    R11.12 (v3.0, amended v3.8) Modal and page MUST differ only in frame: heading level, opening break, and the back link. No content may be dropped from either.
    R11.13 (v3.0) The modal renderer MUST NOT be mounted on a hard load of /.
    R11.14 (v3.1) The modal MUST be a centred panel over a blurred page, and MUST close on a click anywhere outside that panel. The close control MUST remain reachable however far the case study is scrolled.
    AMENDED v2.2 (Sept 2026). The frame is §11.1's order, unchanged; what changed
    is how it is spaced. The back link and hero form the opening block, and the
    blocks below them sit in one wrapper at one gap (--s-16) with no per-block
    margins, so the page has no `mt-*` at its top level. The opening's break is
    --s-48, three times the gap, which is what carries the hierarchy here — see
    §26.1.

    AMENDED v3.0 (Sept 2026). A click on a card from `/` now opens the case
    study as a modal over the page, with a blurred backdrop, instead of
    navigating away. The implementation is Next's intercepting routes: a route
    inside the `@modal` slot matched with `(.)work/[slug]`, which intercepts a
    soft navigation while leaving a hard load of `/work/[slug]` to the real
    route.

    Three of the requirements above are the whole design, and they exist so the
    modal cannot quietly become a second, thinner version of the page:

      R11.9   one body component, two frames. A modal that drifted from the
              page would be two documents to keep in step, and the drift would
              stay invisible until someone pasted a link.
      R11.10  the modal is the only new interaction on the site, so it carries
              R29.4's full treatment. It reuses the lightbox's focus-trap
              pattern rather than inventing a second one.
      R11.12  the differences are deliberate and are the complete list. The
              modal states the title as an h2 — the page's title is the only h1
              on its route (R29.2) — uses a smaller opening break because it is
              a panel rather than a document, and (v3.0) omits the "← All work"
              link, which would navigate out from under the dialog.
              (v3.8: both frames carry it now — see the v3.8 block below.)

    R11.13 is what keeps R25.1 honest: the `@modal` slot's `default.tsx` is a
    server component returning null, so the modal's client component is never
    mounted on `/` and ships in the case-study chunk exactly as the lightbox
    does.

    AMENDED v3.1 (2026-09-19). The modal's frame is now a centred panel over the
    blurred page rather than a full-bleed sheet (R11.14). R11.10–R11.13 are
    behavioural and none of them moved; what changed is what the frame looks
    like, and the one consequence worth writing down is that the *overlay* is the
    scroll container now — the panel grows to its content's height, so a long
    case study scrolls the whole overlay rather than an inner box.

    That is why R11.14 names the outside-click and the close control together.
    The click-outside target is no longer only the overlay: the padding beside
    the panel is a second element, and a handler on the overlay alone would leave
    a dead margin around the panel. And because the panel scrolls away with the
    content, the close control is `sticky` inside a zero-height row rather than
    sitting in a header bar.

AMENDED v3.8 (2026-09-20). **R11.12's third difference reverses: the modal now
    carries the back link too, and the two frames differ in two things, not
    three.** The link reads `← All work` and points at `/work` — a real
    destination again (§10), so it means something in both frames.

    Why the v3.0 reasoning no longer applies: it said the link "would navigate
    out from under the dialog", which was true when the archive was a section of
    `/` and the link was `/#archive`. Navigating to a fragment leaves the dialog
    mounted over a page that has scrolled behind it, and `router.back()` would
    then have to unwind two things at once. `/work` is not a fragment. From the
    detail modal it closes one dialog and opens another, which is exactly what
    the `@modal` slot is built to do — the slot holds one route at a time, so
    the archive modal replaces the detail modal rather than stacking over it.
    There is still one dialog and still one focus trap. See §10 v3.8 and
    `Modal.tsx`.

    **The lead is unconditional, and that is a deliberate limit.** Nobody inside
    the modal can tell whether the reader arrived from the archive or from `/`'s
    three tiles — the route is `/work/[slug]` either way, and the interception
    does not say which link was followed. So the link is always drawn. For a
    reader who came from `/` it reads as "see the whole list", which is true and
    useful, rather than as "back". Detecting arrival would cost a client-side
    check and a wrong guess is worse than no guess.

    **What this costs.** A reader on `/work/[slug]` who arrived from `/` and
    clicks `← All work` lands on the archive modal over `/` — one step sideways
    rather than back. The browser's Back button is unaffected and still unwinds
    correctly, so the two controls do different things rather than one of them
    doing the wrong thing.

    R11.9 is what makes this a one-line change: `CaseStudyContent` takes the
    lead as a prop and both callers pass the same `<BackLink>`, so the frames
    cannot drift apart on it. R11.10–R11.14 are untouched.

    **§11.1's frame gains nothing.** No section was added to the page frame; the
    lead is part of the opening block §26.1 already describes.
12. Photography (subsection of About, §13)
    Photography is a personal detail inside About, not a destination.

12.1 Containment rules
ID Requirement
R12.1 Photography MUST NOT appear above the fold on Home.
R12.2 No photographic hero, background, or section divider on /, /work, or /work/[slug].
R12.3 The About portrait is the only photograph permitted outside /photography. (v3.0: and the teaser of R12.13. v3.4: it renders in the hero — §9.2 — and `/photography` is gone, so the other permitted photograph is the subsection of R12.13/§13.)
R12.4 Home MUST link to photography with text only. (v3.4: it no longer links at all — the subsection's sentence is the whole statement.)
R12.5 Nav label MUST be the plain word "Photography". (v3.4: retired with the item — §8.1.)
R12.13 (v3.0) A teaser of at most three photographs MAY appear on /, far below the fold, inert — no click target, no lightbox. It MUST NOT be the gallery. (v3.4: it is the subsection of §13, and the only photography on the site.)
R12.14 (v3.0) The teaser MUST NOT introduce a client component on /. It is not PhotoGrid.
12.2 Page — SUPERSEDED v3.4
ID Requirement
R12.6 15–25 images. Build MUST warn above 25 and fail above 40.
R12.7 Responsive justified or masonry grid. No carousel, no infinite scroll.
R12.8 Click MUST open a lightbox with keyboard nav (←/→/Esc), focus trap, restore focus on close, and swipe on touch.
R12.9 Per-image metadata limited to location and year. No EXIF, no gear, no explanatory captions.
R12.10 No albums/series/nesting in V1.
R12.11 Page footer MUST have one line of context and an email link.
R12.12 Lightbox MUST be code-split and MUST NOT load on initial paint.
AMENDED v2.2 (Sept 2026). Same page frame as every content route (see §26.1):
the grid now sits under a "Gallery" section heading, and R12.11's footer line
is the shared contact section rather than a hand-written block. The heading is
new for the same reason as §10's — an unnamed grid under the h1 left the
gallery's place in the hierarchy to be inferred. No requirement above changes.

AMENDED v3.0 (Sept 2026). `/photography` is the gallery, unchanged, and it
stays a route for the reason §7 gives. What is new is R12.13: `/` ends with
three photographs and the R12.4 text link, so a visitor meets the photography
without the gallery having to be inlined.

R12.1 and R12.2 are untouched and still hold. The teaser is not a hero, not a
background and not a section divider; it is section 05 of six, far below the
fold, and it is inert — the images are not links and there is no lightbox, so
R12.12's code-split guarantee is unaffected. The containment rules were written
against a full gallery on the homepage; three stills and a text link is the
thing they were protecting the engineering read *from*.

AMENDED v3.5 (2026-09-20). "Section 05 of six" in the paragraph above is stale
    twice over, and the second one is this pass's: v3.4 stopped this being a
    numbered section at all (it is an `h3` subsection of About — §13), and v3.5
    takes the page to four numbered sections. Neither changes a requirement here.
    R12.1, R12.2 and R12.12 are unaffected, and so is the containment rule: the
    subsection still sits far below the fold with no photograph above it.

AMENDED v3.4 (2026-09-20). `/photography` is retired — 308 to `/#about` — and
    with it §12 as a *route*. What survives is the part that was doing the work:
    three photographs, one sentence, rendered as an `h3` subsection inside About
    (§13) and inert. `src/components/home/AboutPhotography.tsx` is that
    subsection; `content/photography/gallery.json` and `blur.json` are unchanged
    and still its source (§12.3).

    **The heading is not the word "Photography".** It is `site.photography.heading`
    — "A little more about me" — because the subject is the person and the
    photographs are the evidence rather than the other way round. The note under
    it is the old `/photography` lead line, kept almost intact: it already said
    what the gallery was and already refused captions (R12.9), which is the
    register this needs. It is one sentence shorter, because there is no longer a
    gallery to introduce.

    **R12.5 is retired with the nav item** (§8.1), and **R12.6–R12.11 have no
    renderer** — the gallery page they described is gone, and they are kept above
    as the record of what it was rather than as live requirements. Each one names
    something that only existed on that page and now has nothing to govern:
    R12.6's 15–25 image count with its warn-above-25 and fail-above-40
    thresholds, R12.7's grid rules, R12.8's lightbox keyboard and swipe contract,
    R12.9's per-image metadata, R12.10's no-albums rule, R12.11's footer context
    line and email link. They are retired rather than deferred: reviving the
    route is a §40 trigger, and the requirements would be rewritten against that
    design anyway. Two of the eleven survive in substance:

      R12.9   met more strongly than before. The subsection renders no per-image
              metadata at all — no location, no year — so there is nothing for
              EXIF, gear or a caption to creep into.
      R12.12  met trivially. `Lightbox.tsx` still exists but nothing imports it
              (§25), so there is no lightbox chunk to load. `audit-html.mjs`
              asserts the outcome directly now, against `/`: no dialog markup in
              the initial HTML.

    **R12.1–R12.4 are not amended and are not retired.** They were always about
    where photography may appear, and that question is unchanged by photography
    having less of it to appear. R12.1 still holds above the fold: the
    photographs sit under About, which is four sections down. R12.2 still holds —
    the subsection is neither a hero, nor a background, nor a divider. R12.3's
    portrait exception now names the hero rather than About, because that is
    where the one portrait renders (§9.2), and the site still has exactly one.
    R12.4's "text only" link has nothing left to point at, so it is a sentence
    rather than a link — inventing a destination for it would be the second
    route this pass removed.

    **R12.14 is the requirement that made this cheap.** The teaser was never
    allowed to bring a client component onto `/`, which is why the subsection
    hydrates nothing and why retiring the route cost R25.1 nothing at all.

    **Nothing in the pipeline moved out of scope.** `content/photography/` and
    `public/photography/` are untouched, `src/lib/content.ts` still reads
    `gallery.json` through the same schema (§24), and R20.6/R20.8 — pre-optimized
    images, never through `/_next/image`, lazy below the fold — followed the
    photographs onto `/` rather than lapsing with the route. §24 and §20.2 are
    the requirements that still govern them.

    `scripts/audit-html.mjs` was rewritten for the new containment reality rather
    than relaxed: `/photography` leaves the audited route list, the containment
    check scopes the gallery images to the About subsection (by its
    `id="photography-heading"`) and caps them at three, and the R20.6/R20.8
    checks move from the retired route to `/` scoped to those images only —
    because work covers legitimately still go through `/_next/image` under R20.3
    and asserting "nothing on `/` is runtime-optimized" would fail on them.

12.3 Data source
content/photography/gallery.json — one object per image (see §17.3). Adding a photo = drop file + add object. (v3.4: no longer a route's data source; `AboutPhotography` reads the first three through `getPhotos()`.)

13. About (section 04 of /, anchor #about)
    ID Requirement
    R13.1 200–350 words, first person, specific. Not a résumé restatement.
    R13.2 Portrait photo. (v3.4: it renders in the hero — §9.2 — not here.)
    R13.3 Activities render as one compact inline list, no cards, no links, no detail pages.
    R13.4 Contact block: email, LinkedIn, GitHub, availability. (v3.4: three items — availability has no source since §8.3's retirement.)
    R13.5 Education (BINUS, CS, expected graduation) MUST appear as plain text.
R13.6 (v3.0) About MUST be a section of /, not a route of its own.
R13.7 (v3.4) A photography subsection (§12.1) MUST render inside About, between Activities and the contact block.

AMENDED v2.2 (Sept 2026). Same page frame as every content route (see §26.1).
The page gains a lead line under the h1, from site.config.ts — /work and
/photography both opened with a title and one sentence, and /about opened with
the title alone, so it had no first paragraph and a differently shaped lead.
The line is not part of R13.1's 200–350 word body, which stays in
content/about.mdx and keeps its own length gate.
    Also: Codeavour (judge, 2025) · Hishot (committee, 2025) ·
    Color of Kindness (volunteer, 2024) · Studi Bandung (2024)

AMENDED v3.0 (Sept 2026). About is section 04 of `/`; `/about` 301s here
    (R7.4). R13.1's body still lives in `content/about.mdx` and keeps its own
    length gate, and R13.2–R13.5 are unchanged.

    The v2.2 lead line is gone, and that is a simplification rather than a
    regression: it existed to stop `/about` opening with a bare title, and the
    section now opens with `site.shortAbout` (§9.5), which is a real paragraph
    from the same config. Two openings for one section would have been one more
    than the reasoning behind either of them supports.

    R13.4 stays inside this section and renders as one text line — email,
    GitHub, LinkedIn, availability. Delegating it to the page's own contact
    section was the tidier-looking option and the wrong one: that section is
    four screens below and carries Email and CV buttons but not the socials, so
    delegating would have dropped two of the four things the requirement names.
    The availability string is R8.12's single source, not a second copy of it.

AMENDED v3.4 (2026-09-20). Three changes to this section, and the first is a
    move rather than a loss.

    **The portrait moved to the hero** (§9.2). R13.2 is amended rather than
    dropped: the page still carries a portrait, it is simply the hero's.
    Rendering it here as well would have put the same photograph of the same
    person on the same page twice, a screen apart.

    **R13.4 names three things, not four.** The v3.0 paragraph above lists four
    and gives the reason the block stays here rather than being delegated to the
    page's contact section; that reason is untouched by this pass and still
    holds, because the action group still does not carry LinkedIn. What is gone
    is availability, which had no source left once `site.availability` was
    removed (§8.3). The block is email · GitHub · LinkedIn.

    **Photography folds in** as the subsection below (R13.7, §12.1), between
    Activities and "Reach me". It was section 05 of six on `/`; §4's "adjacent,
    not equal" reads better as a paragraph inside About than as a peer of the
    work. It is inert, capped at three images, and introduces no client
    component — the images are not links and there is no lightbox (R12.14,
    §25). `site.photography.heading` and `site.photography.note` are its two
    strings, both in `site.config.ts` (§8.4).

    Education, Activities, Photography and "Reach me" are all `h3` under this
    section's `h2` — they are parts of About, not peers of it. See §29 for why
    the new subsection's heading level is what the section needs rather than one
    more level to check.
14. CV & Static Files
    ID Requirement
    R14.1 CV MUST be a static PDF at /cv.pdf, stable URL.
    R14.2 CV filename on download SHOULD be [Name]-CV.pdf via download attribute.
    R14.3 CV MUST be updated in the same commit as any availability change. (v3.4: the availability half has nothing left to bite on — §8.3 removed the field — while the CV half keeps its force. The clause names a coupling rather than a chore, which is why it is annotated rather than deleted.)

    AMENDED v3.4 (2026-09-20). R14.3 is the third requirement this pass leaves
    standing with nothing left to govern — R8.12 and R38.1 are the other two.
    Its subject was `site.availability`, which §8.3 retired, so "the same commit
    as any availability change" now describes a commit that cannot happen. It is
    annotated above rather than deleted for the same reason R8.12 and R38.1 are:
    the requirement is not wrong, it is describing a coupling the site no longer
    has, and the sentence recording that is worth more than an absence. If a
    status line ever returns, this requirement returns with it unchanged.

    R14.1 and R14.2 are untouched. The CV is still `/cv.pdf` at a stable URL, and
    it still downloads as `[Name]-CV.pdf` — the `download` attribute now lives on
    `ContactActions`' second button, which is where `audit-html.mjs` finds it
    (§25). `audit-html.mjs` was corrected in the same pass for an unrelated
    reason: its R14.2 check required `download` to appear *after* `href` in the
    tag, which was never part of the requirement and which the rewritten button
    no longer happened to satisfy. It now asserts the pair with lookaheads, in
    either order, because attribute order is not meaningful in HTML.
15. Error States
    ID Requirement
    R15.1 /404 MUST link to Home and Work and MUST include the email.
    R15.2 Broken image MUST degrade to the placeholder colour, never to a broken-image icon.
    R15.3 No route may render a blank screen when JS fails; all content is server-rendered HTML.
    Part III — Content System
16. Content Model
    16.1 Single work type
    Every item of work is one entry. The former project/experience distinction is a field, not a folder.

type WorkType = "product" | "ai" | "hackathon" | "experiment" | "client";
16.2 Competitions as context
Competitions never get their own entry. They attach to the thing that was built:

context:
event: "Garuda Hacks 7.0"
eventNote: "Indonesia's largest student hackathon, 100+ teams"
placement: "Finalist"
duration: "36 hours"
R16.1 Every Indonesian competition (GEMASTIK, Garuda Hacks, Techcomfest, Compshere) MUST carry an eventNote explaining its scale to a non-Indonesian reader. Without it the credential is invisible.

16.3 Activities
Organisational, volunteer, and committee work is not an entry. It renders as a single line on About (§13.3).

17. Frontmatter Schema
    17.1 Work entry

---

title: "Chiro"
slug: "chiro"

type: "ai" # product | ai | hackathon | experiment | client
category: "AI / Agents"
status: "in-progress" # in-progress | shipped | archived

startDate: "2026-09" # YYYY-MM
endDate: null

shortDescription: "A personal AI agent that turns ideas into actions."

# contribution — required

role: "Sole developer"
teamSize: 1
contribution: "Agent loop, MCP tool layer, memory store."

# result — required where one exists

outcome: "Runs daily; handles ~40 tasks/week across 6 tools."
metrics:

- label: "Tool integrations"
  value: "6"

# competition context — optional

context:
event: null
eventNote: null
placement: null
duration: null

# growth — optional

retrospective: "Started as a single script. I'd separate the planner
from the executor now."

# presentation

# (v3.8) `priority` is gone. It pinned a slot in §9.3's preview, and the preview
# is the three newest by startDate now — the archive's own head, derived rather
# than hand-listed. The line is not commented out below; it is deleted from all
# fifteen entries, and `workSchema` is `.strict()`, so leaving one in fails the
# build (R17.4). `photoSchema.priority` is a different field — §17.3.
cover: "/work/chiro/cover.webp"
coverAlt: "Chiro terminal interface running a task"
technologies: [Python, LLM, MCP]

links:
live: ""
github: ""
demo: ""
figma: ""
paper: ""
---

17.2 Validation
ID Requirement
R17.1 Frontmatter MUST be validated with Zod at content-load time.
R17.2 Build MUST fail on: missing title/slug/type/shortDescription/role/contribution; teamSize > 1 without contribution; duplicate slug; cover without coverAlt; context.event without context.eventNote; a cover path that does not exist on disk. (v3.8: the `priority set on more than 3 entries` clause is retired with the field — §9.3, §10.)
R17.3 shortDescription MUST be ≤ 120 characters.
R17.4 Unknown frontmatter keys MUST fail the build (strict schema) to catch typos.
17.3 Photograph object
{
"src": "/photography/0001.avif",
"alt": "Two people crossing a wet street at night",
"width": 2000,
"height": 1333,
"location": "Bandung",
"year": 2025,
"priority": 1
}
alt, width, height required. priority: 1 on the first three only.

18. Case Study Frameworks
    The renderer does not enforce sections — the author follows the framework for the entry's type.

product Context · Problem · Users · Insight · Solution ·
Implementation · Result · Reflection

ai Problem · Data · Approach · Model · Evaluation ·
Result · Lessons

hackathon Challenge · Idea · Build · My Role · Result · Lessons

experiment Question · Hypothesis · Method · Result · Learning

client Brief · Constraints · Solution · Delivery · Result
Max 6 rendered sections (R11.5). If a story needs more, the story is not tight enough.

19. Editorial Rules
    ID Rule
    E1 "My Contribution" names components, files, or systems — never "worked on the backend".
    E2 Reflections only where something failed or surprised me. "I learned about teamwork" is prohibited.
    E3 Every outcome states a number where one exists; where none exists, state what shipped.
    E4 No technology is mentioned without saying what it was used for.
    E5 Retrospectives are honest and specific. Self-criticism is a senior signal; vagueness is not.
    E6 First person, past tense for finished work, present for in-progress.
    E7 An entry earns a case study only if ≥ 2 are true: it runs publicly; it placed in something; it has users or measurable output; it demonstrates a technical decision worth explaining.
20. Asset Pipeline
    20.1 Work images
    ID Requirement
    R20.1 Covers: 1600×1000 (16:10), WebP, ≤ 200KB.
    R20.2 In-body images: max 1600px wide, WebP, ≤ 250KB.
    R20.3 Served through next/image (entry count is low enough for the free optimization quota).
    R20.4 Stored at public/work/[slug]/.
    20.2 Photography
    ID Requirement
    R20.5 Exported to AVIF with WebP fallback, max 2000px long edge, ≤ 400KB.
    R20.6 Served unoptimized with explicit dimensions, OR hosted on Cloudflare R2 / Cloudinary free tier. Runtime optimization MUST NOT be used for the gallery (quota, §30.3).
    R20.7 Blur or dominant-colour placeholder generated at build.
    R20.8 Lazy-loaded below the first row.

    AMENDED v3.4 (2026-09-20). All four requirements are unchanged and all four
    now apply to `/`. Nothing about the pipeline moved: the same exported files,
    the same generated dimensions and blur placeholders, the same `unoptimized`
    flag and the same `loading="lazy"`. What moved is the route they render on
    (§12), and the reason it costs nothing is that R20.6's `unoptimized` was
    already the rule — the photographs never entered Vercel's metered optimizer
    on the gallery route, so they do not enter it on `/` either.

    R20.8's "below the first row" is the one clause worth re-reading against the
    new page. The row is now three thumbnails in the About subsection, four
    sections down; every one of them is below the fold at every breakpoint, and
    all three lazy-load. `scripts/audit-html.mjs` asserts both halves — that no
    photograph reached `/_next/image`, and that every photograph on `/` carries
    `loading="lazy"` — scoped to the gallery images by `src`, so the work covers
    (which legitimately go through `next/image` under R20.3) do not confuse the
    check.

    20.3 Optimization script
    scripts/optimize-images.ts — reads assets/raw/, writes optimized output to public/, regenerates gallery.json dimensions and placeholders. Run manually, output committed.

21. Authoring Workflow
22. Drop raw assets in assets/raw/[slug]/
23. pnpm images → optimized files + dimensions
24. Create content/work/[slug].mdx
25. Fill frontmatter, write body against the framework
26. pnpm dev → verify locally
27. pnpm validate → schema + link + a11y checks
28. git commit && git push → Vercel preview
29. Merge to main → production
    R21.1 Publishing MUST NOT require editing any .tsx file.

Part IV — Technical Specification 22. Stack
Layer Choice Notes
Framework Next.js, App Router Static export of all routes
Language TypeScript, strict: true No any in src/
Styling Tailwind CSS Tokens defined once, §26
Content MDX via next-mdx-remote/rsc + gray-matter No Contentlayer (unmaintained)
Validation Zod Build-time gate
Motion CSS first; Framer Motion restricted (§27)
Package manager pnpm
Lint/format ESLint + Prettier
Host Vercel Hobby
Repo GitHub
No backend. No database. No auth. No CMS.

23. Repository Structure
    .
    ├── content/
    │ ├── work/
    │ │ ├── chiro.mdx
    │ │ ├── weruh.mdx
    │ │ └── ...
    │ └── photography/
    │ └── gallery.json
    │
    ├── public/
    │ ├── work/[slug]/...
    │ ├── photography/...
    │ ├── og/... (generated)
    │ └── cv.pdf
    │
    ├── assets/raw/ (not deployed; source images)
    │
    ├── scripts/
    │ ├── optimize-images.ts
    │ └── validate-content.ts
    │
    ├── src/
    │ ├── app/
    │ │ ├── (site)/ every content route, inside one group carrying the chrome
    │ │ │ ├── layout.tsx Header + {children} + Footer + {modal}
    │ │ │ ├── page.tsx the whole site: #home #work
    │ │ │ │ #trajectory #about
    │ │ │ ├── work/page.tsx the archive, full page (v3.8)
    │ │ │ ├── @modal/ the two dialogs
    │ │ │ │ ├── default.tsx returns null
    │ │ │ │ ├── (.)work/page.tsx intercepts the archive from / (v3.8)
    │ │ │ │ ├── (.)work/[slug]/page.tsx intercepts a soft nav from /
    │ │ │ │ └── [...catchAll]/page.tsx returns null
    │ │ │ └── work/[slug]/page.tsx case study, full page
    │ │ ├── not-found.tsx
    │ │ ├── maintenance/page.tsx
    │ │ ├── sitemap.ts
    │ │ ├── robots.ts
    │ │ └── og/[slug]/route.tsx
    │ │
    │ ├── components/
    │ │ ├── layout/ Header, Footer, ContactActions, ContactSection
    │ │ ├── home/ Hero, WorkSection, Trajectory, AboutSection,
    │ │ │ AboutPhotography
    │ │ ├── work/ WorkCard, WorkArchive, ArchivePrefilter,
    │ │ │ CaseStudyContent, CaseStudyHero,
    │ │ │ ContributionBlock, Retrospective,
    │ │ │ MetricGrid, RelatedWork
    │ │ ├── photography/ Lightbox (unreferenced — §25)
    │ │ ├── mdx/ MDXComponents, Figure, Callout, Prose
    │ │ └── ui/ Button, Badge, Reveal, SectionHeading, Modal
    │ │
    │ ├── lib/
    │ │ ├── content.ts loaders
    │ │ ├── schema.ts Zod
    │ │ ├── dates.ts
    │ │ └── metadata.ts
    │ │
    │ ├── proxy.ts the pause switch (§7)
    │ ├── styles/globals.css
    │ └── types/
    │
    ├── site.config.ts
    └── next.config.ts
    R23.1 Personal strings MUST NOT appear anywhere under src/components/.

AMENDED v3.0 (Sept 2026). Two things in this tree are load-bearing and would
    look like clutter to anyone tidying it:

      `@modal/default.tsx` is mandatory. A parallel route whose slot has no
      matching child renders 404 on a hard load of `/` — the slot is not
      optional just because it is usually empty.

      `(site)/layout.tsx` returns a Fragment, not an element. `<body>` is a
      flex column and the header is sticky; a wrapper would break both, and
      `{modal}` is a fourth sibling inside the fragment rather than a wrapper
      around `children`.

    `@modal` is a slot, not a route segment, which is why the interceptor is
    `(.)work/[slug]` and not `(.)/(site)/work/[slug]`.

AMENDED v3.4 (2026-09-20). Four entries moved, and each one is a place someone
    tidying this tree would guess wrong.

      `src/proxy.ts` is new and sits at the `src/` root beside `app/`, not in
      `lib/`. It is not a route and not a component: it is where the framework
      looks for the pause switch, under the name Next 16 gave it (`middleware.ts`
      renamed to `proxy.ts`). §7 records why it is not in `next.config.ts`.

      `components/photography/` holds `Lightbox.tsx` and nothing else, and
      **nothing imports it**. `PhotoGrid` was its only caller and went with the
      route. Removing the file is an open item rather than a decision — the
      deletion was blocked — so it is recorded here and in docs/status.md
      instead of being quietly left. It ships in no chunk either way: an
      unreferenced module is not reachable from any entry point.

      `components/home/AboutPhotography` replaces `PhotoTeaser`. The directory
      is the right one because the component is a subsection of About rather
      than a section of `/`, so it belongs with `AboutSection` and not in a
      folder of its own.

      `(site)/photography/` is gone, and so is the `#photography` anchor in
      `page.tsx`'s comment above. R12.1's containment rule survives the move —
      the photographs are still on `/`, four sections down, inert.

    The two surviving annexes of the retired route are `content/photography/`
    and `public/photography/`. Both stay exactly as they were: `gallery.json` is
    still the subsection's data source (§12.3), and the exported images are still
    what it serves.


24. Content Layer
    24.1 API
    // src/lib/content.ts
    getAllWork(): WorkEntry[] // sorted desc by startDate, validated
    getWorkBySlug(slug: string): WorkEntry | null
    getPreviewWork(n = PREVIEW_SIZE): WorkEntry[] // §9.3's order, at most n; never throws
    // v3.8 — `PREVIEW_SIZE` is 3 and this is `loadWork().slice(0, n)`: §9.3's
    // preview is the archive's own head (§24.1's sort), not a second ordering.
    getWorkByYear(year: number): WorkEntry[]
    getRelatedWork(slug: string, n = 2): WorkEntry[]
    getAllSlugs(): string[]
    getPhotos(): Photo[]
    ID Requirement
    R24.1 All reads happen at build time in server components. No content fetching in the browser.
    R24.2 Results MUST be memoized per build (module-level cache) so the filesystem is read once.
    R24.3 Validation errors MUST print file path, field, and reason, then exit non-zero.
    R24.4 MDX MUST be compiled per-slug in the route, not eagerly for all entries.
    24.2 MDX components
    Registered in src/components/mdx/MDXComponents.tsx: h2, h3, p, ul, ol, blockquote, code, pre, a, Figure, Callout, MetricGrid. Raw <img> MUST be mapped to Figure so dimensions and alt are enforced.

25. Component Inventory
    Component Type Client JS Notes
    Header Layout Yes (scroll-spy) Minimal; no menu library
    ContactActions Layout No Email + CV + GitHub, one group (§8.3)
    ContactSection Layout No Wraps ContactActions; used by / and the case study
    Footer Layout No
    Hero Home No LCP element; no animation
    WorkSection Home No §9.3 three newest, then one link; no state
    Trajectory Home No CSS only
    AboutSection Home No MDX body + education + activities + photography
    AboutPhotography Home No Inert images; NOT PhotoGrid (R12.14)
    WorkArchive Work Yes Filtering + URL sync, ~2KB (§10)
    ArchivePrefilter Work No Inline script, no React (§10 R10.4)
    WorkCard Work No Shared by the preview + archive; `dense` variant (§10)
    BackLink Work No `← Label` lead; one class string, three callers (§11.12)
    CaseStudyContent Work No One body, two frames (R11.9)
    CaseStudyHero Work No
    ContributionBlock Work No Visually distinct
    MetricGrid Work No
    Retrospective Work No Distinct treatment
    RelatedWork Work No
    Lightbox Photo Yes, lazy Unreferenced — nothing imports it (v3.4)
    Modal UI Yes, case-study + archive chunks Dialog shell; focus trap; R11.10–R11.12
    Reveal UI Yes IntersectionObserver, ~1KB
    Button / Badge UI No
    SectionHeading UI No
    R25.1 Total client components on / MUST be ≤ 3 (Header, Reveal).

AMENDED v3.0 (Sept 2026). The budget is unchanged and now exactly spent:
    `/` mounts Header, Reveal and WorkArchive — three of three, no contingency
    left. The archive arriving with §10 is what took the reserved slot, and the
    scroll-spy went into the already-client Header rather than into a component
    of its own for the same reason.

    Three components are deliberately absent from `/`'s budget and the absence
    is a requirement, not an observation:

      Modal     never mounted on a hard load of `/` — the `@modal` slot's
                `default.tsx` is a server component returning null (R11.13).
      PhotoGrid rejected for the teaser; a client grid and its lightbox state
                would have been a fourth (R12.14).
      Lightbox  still `/photography` only (R12.12).

    A fourth client component on `/` therefore needs something removed first.

    AMENDED v3.1 (2026-09-19). The count is down to TWO of three. `Reveal` is
    gone from `/`: the v3.1 featured row is a 3-up grid, so its first row is one
    visual unit and revealing two thirds of it is the "glitch rather than an
    entrance" R27.6 warns about. `Reveal` is now imported only by
    `CaseStudyContent`, which ships in the case-study chunk and never mounts on
    `/` — so the component is not deleted, only its one call site on the
    homepage. One slot is free again; the v3.0 note above is kept as the record
    of what spent it and why, not as the current state.

AMENDED v3.4 (2026-09-20). Three rows changed and one new row arrived, and the
    budget itself did not move.

    **R25.1 is still two of three.** `AboutPhotography` is a server component:
    it renders three `next/image`s and a heading and holds no state, so the
    subsection that replaced a route hydrates nothing. That is R12.14 paying off
    a second time — the teaser was forbidden from bringing a client component to
    `/` in v3.0, and the same rule covers what it grew into. The two mounted
    components on `/` are still `Header` (scroll-spy) and `WorkArchive`
    (filtering), and one slot remains free.

    **`PhotoGrid` is gone from the table** because nothing renders it: its only
    call site was the retired route. **`Lightbox` stays in the table and is
    marked unreferenced** — the file still exists (§23), so a row that omitted it
    would be a tree that disagrees with the inventory. It ships in no chunk: an
    unreferenced module is unreachable from every entry point, so both the
    client-JS budget and R12.12 are unaffected by its presence and would be
    unaffected by its removal.

      The removal is an **open item**, not a decision. The deletion was blocked,
      and docs/status.md records it under the same heading. Until it is resolved
      the honest description is "dead code that costs nothing", not "deleted".

    **`ContactActions`' row now reads Email + CV + GitHub.** It was the component
    that changed most in this pass — three buttons, one `<ul>`, inline SVG icons
    and an external-link affordance on hover (§8.3) — and it is still a server
    component: `Button` renders an anchor, the icons are static markup, and the
    hover state is CSS, so none of the restyle bought a client boundary. Its old
    `size` and `compact` props were dropped rather than migrated, because the
    three call sites now want the same thing.

    **`AboutSection`'s row lost "Portrait" and gained "photography".** Both are
    the same move in opposite directions: the one portrait renders in the hero
    (§9.2, §13), and the three photographs render inside About (§12).

    One cross-reference to §26.2, recorded here rather than as a §26 amendment
    because it changes no requirement: that section's v3.1 block narrows the
    glassmorphism ban by naming **three** permitted `backdrop-blur` uses — the
    Header, the Lightbox and the modal. The Lightbox is now unreferenced, so one
    of the three names something a visitor can never see. The permission still
    stands exactly as written (the component exists and still does the thing the
    line permits), and the list is left alone rather than edited down to two,
    because editing it would be re-arguing a settled reading on the strength of a
    file that is about to be deleted.

AMENDED v3.5 (2026-09-20). **The budget is untouched: still two of three on `/`.**
    `FeaturedWork` leaves the table and `WorkSection` replaces it, and the
    replacement is a server component for a reason worth recording, because the
    obvious implementation would not have been.

    The merged section has a state — which of the two lists is showing — and the
    first version of it would have paid for that state with the third slot:
    `useState`, a toggle handler, and a client `WorkSection`. It does not, because
    the state is the browser's: `<details open>` is the whole of it, `:has()`
    reacts to it in CSS, and the only thing JavaScript is needed for is opening it
    on a deep link — which the prefilter script already does, having already been
    the one piece of imperative code on this page (R10.4).

    That is the trade this table exists to make visible. A `<details>` cannot be
    animated the way a controlled disclosure can, and it does not carry a
    `data-state` for styling hooks; what it does carry is the toggle, the
    announcement, the keyboard behaviour and the no-JavaScript fallback for free,
    none of which a hand-rolled version gets without more client code than the
    slot has. R9.12 is the requirement that came out of the trade rather than a
    lucky by-product.

    `ArchivePrefilter` gains a sentence in its row because it gained a job: it
    opens the disclosure as well as filtering the list (§9.3, §10). It is still
    not a component and still ships no React, so it is still outside this budget —
    the exemption R25.1 always gave it is unchanged, and it is now load-bearing
    for a second requirement.

AMENDED v3.6 (2026-09-20). **Still two of three, and the pass was designed around
    keeping it there.** The naive implementation of R9.14 is a `useState` in
    `WorkSection` holding "expanded", with the archive rendered conditionally
    beneath the preview — which spends `/`'s last slot on a boolean the browser
    was already tracking. The actual implementation adds no component at all:
    `WorkSection` passes one extra prop (`previewSlugs`), `WorkArchive` renders
    one extra attribute (`data-archive-preview`) and takes over one more
    (`data-filtered`) that was previously the prefilter's alone, and the
    visibility rule is two lines of CSS.

    **The two writers of `data-filtered` are the interesting part.** Before
    hydration it is written by the prefilter, which is not a React component and
    therefore not in this budget; from hydration onward it is written by
    `WorkArchive`, which was already mounted for the filter and needed no new
    state to carry it — the attribute is derived from `isFiltered`, and
    `isFiltered` already existed. A second attribute handler would have been a
    second client component.

    **`WorkSection`'s row is unchanged and still reads "no state".** That is the
    point of the `data-filtered` design: the section has no idea any of this is
    happening, and the two components that do already had a reason to be client
    components. The archive's own `~2KB` is unchanged in kind — the pass added two
    effects and one `useRef` to a component that already shipped — and the budget
    gate measured it at 12.2 KB of first-party JS on `/`, a tenth of a kilobyte
    above v3.5.

AMENDED v3.7 (2026-09-20). **Still two of three, and this pass cost nothing
    against the budget.** R9.15's arrangement is CSS and one wrapper `<div>`:
    `:has()` reads the disclosure's own open state, a grid track does the
    collapsing, and `WorkSection` gained no prop, no state and no component. The
    naive implementation of R27.8's motion would have been a transition library
    or an animation effect — see §27, which is where the reason it is neither
    belongs. The budget gate's figure is unchanged from v3.6 at 12.2 KB of
    first-party JS on `/`; the pass added no JavaScript at all.

    **The v3.6 paragraph's writers are unchanged.** `data-filtered` is still
    written by the prefilter before hydration and by `WorkArchive` after it, and
    `WorkArchive`'s logic below its comments is untouched — v3.7 changed what
    reads that attribute, not who writes it.

AMENDED v3.8 (2026-09-20). **The budget goes from two of three to one of three
    on `/`, and the pass is a deletion rather than a saving.** `WorkArchive`
    moves to `/work`, so the only client component left on `/` is the `Header`
    (§8.5 — the mobile nav). The v3.5, v3.6 and v3.7 paragraphs above are all
    about the two-of-three accounting and are superseded as accounting; their
    reasoning about *why* the archive was a client component survives, because
    it is the archive's own requirements (R7.1, R10.3, R10.4, R29.8) and not the
    page it sat on.

    Measured: `/`'s first-party JS goes 12.2 KB → 9.7 KB, and `/work` carries
    12.0 KB of its own. The gate reports both; the second figure is the same
    component it always was.

    **`WorkArchive` lost state and gained none.** The `previewSlugs` prop, the
    `data-filtered` write, the `toggle` listener and the reset-on-collapse are
    all gone — the two writers of `data-filtered` that the v3.6 paragraph calls
    "the interesting part" are both retired, because there is no second view for
    the attribute to distinguish. What remains is the filter state, the popstate
    listener and the R10.4 handover, which is what the component was before
    v3.5.

    **The two dialogs are not in this budget, and that is not a loophole.** The
    archive modal is a route in the `@modal` slot (§10 v3.8), so it is never
    mounted on a hard load of `/` — R11.13's mechanism, applied to a second
    dialog. It ships in the `/work` chunk, exactly as the case-study modal ships
    off `/` and the lightbox ships off §12. `Modal` is shared by both and is
    still counted once.

26. Design System
    26.1 Tokens
    :root {
    /* colour */
    --bg: #FAFAF9;
    --surface: #FFFFFF;
    --text: #18181B;
    --text-muted: #71717A;
    --border: #E4E4E7;
    --accent: #1D4ED8; /* single accent, links + CTAs only */

/* type */
--font-sans: "Inter Variable", system-ui, sans-serif;
--font-mono: "JetBrains Mono", ui-monospace, monospace;

/* scale — 1.25 through --step-2, then ~1.333 above it.
   AMENDED v2.1 (Sept 2026). The original scale was 1.25 throughout, which is
   too tight above --step-2 to carry hierarchy: it left --step-3 and --step-4
   close enough that a page h1 and a card title read as the same size, and
   R26.2 ("hierarchy MUST be carried by type scale and spacing") was not met
   in practice. Widening only the upper steps leaves every body and UI size
   unchanged, so nothing about measure, contrast or the 375x667 fold moves. */
--step--1: 0.8rem;
--step-0:  1rem;
--step-1:  1.25rem;
--step-2:  1.563rem;
--step-3:  2.083rem;
--step-4:  2.777rem;
--step-5:  3.702rem;

/* Display step, for one element per page at most (the home hero name, a case
   study title). Fluid, because a fixed size that survives 375px is too small
   to be an apex at 1440px.
   Both bounds and the preferred value's constant are in rem, deliberately: a
   vw-only expression does not respond to browser zoom, which would fail the
   Dynamic Type principle and WCAG 1.4.4. Resolves to ~34px at 375px and
   ~54px at 1280px. */
--step-6:  clamp(2.125rem, 1.6rem + 2.2vw, 3.375rem);

/* space (4px base) */
--s-1: 0.25rem; --s-2: 0.5rem; --s-3: 0.75rem; --s-4: 1rem;
--s-6: 1.5rem; --s-8: 2rem; --s-12: 3rem; --s-16: 4rem;
--s-24: 6rem; --s-32: 8rem;
/* AMENDED v2.1 — between-section spacing, added so the largest intervals had
   somewhere to go without inflating the ones inside a group.
   AMENDED v2.2 (Sept 2026). v2.1 read a uniform section gap as "a list rather
   than a composition" and took the first two home sections closer together
   than the rest. The 01–04 ordinals in those sections' headings already
   declare four peers, so the tighter pair was a second signal for the same
   thing — and it made TRAJECTORY read as a subdivision of the work. All four
   sections use --s-40.

   The same v2.2 amendment fixes the page frame on every content route: an
   opening block outside the section wrapper, then one wrapper at one gap
   holding that page's sections, no page-level margins. --s-48 (192px) is the
   break below the opening block, so the largest interval on any route is the
   one that introduces the sections rather than one inside them. The gap is
   --s-40 on /, /work, /photography and /about, whose sections are peers a
   reader may take in any order; the case study keeps --s-16, because its
   blocks are read as steps in one argument and the hierarchy there is the
   opening's 192px against their 64px.

   AMENDED v3.4 (2026-09-20) — the sentence above names four routes and v3.0 and
   v3.4 between them left one. `/` is the only page with sections to separate:
   `/work` and `/about` are 301s to its anchors, `/photography` is a 308, and
   the case study keeps --s-16 as stated. The token is unchanged at 10rem and so
   is everything the paragraph says about how the gap resolves; only the count
   of pages it applies to moved. globals.css carries the same amendment, so the
   spec and the stylesheet read the same way. */
--s-40: 10rem; --s-48: 12rem;

--radius: 8px;
/* AMENDED v2.1 — capsule radius, for interactive targets only (buttons,
   chips, badges). Surfaces keep --radius. Rounding fingers-only is what keeps
   the page crisp while following the HIG convention for controls. */
--radius-pill: 999px;
--measure: 68ch;
/* AMENDED v3.2 (2026-09-19) — the site's content column, 950px, narrowed from
   Tailwind's 5xl (1024px). One token because the header, the footer and every
   content route share a frame: a page narrower than the bar above it reads as a
   mistake, and four copies of a magic number is how they drift apart. Nothing
   about the frame's structure changes — same lead block, same one wrapper at
   one gap (v2.2) — only the width it resolves inside. `--measure` is untouched,
   so body copy still never exceeds 68ch at any viewport; at 950px it is the
   measure, not the page, that binds first. */
--page: 59.375rem;
}
ID Requirement
R26.1 Exactly one accent colour. Used for links and CTAs only.
R26.2 Hierarchy MUST be carried by type scale and spacing — not by cards, borders, and shadows.
R26.3 Maximum 2 font families.
R26.4 Fonts MUST be self-hosted via next/font with display: swap. No runtime Google Fonts request.
R26.5 Dark mode is OUT of V1 scope; tokens MUST be structured to allow it later.
R26.6 Where an entry has weak imagery (screenshots), reduce whitespace rather than inflating the layout around it.
R26.7 (v3.1) A work card MAY be a filled surface with a hairline border. This is the only place a filled surface is permitted.
26.2 Prohibited
Gradients, decorative glassmorphism, neon, skill bars, technology-count sections, dashboard aesthetics, decorative animation, more than one accent colour.

AMENDED v3.1 (2026-09-19). Three of the lines above were read more strictly than
    they were written, and the v3.1 card and modal restyle is the first thing to
    run into the difference. Each is narrowed here rather than repealed — the
    requirement still holds everywhere the original reading applied.

    R26.2 — "not by cards, borders, and shadows" governs hierarchy BETWEEN
    SECTIONS, and that is unchanged: sections are still separated by type scale
    and by the --s-40 gap, and no section acquired a border. R26.7 records the
    narrower claim the card needs: a work card is an item inside a section, not a
    divider between two, and a filled surface is what makes a grid of tiles legible
    as a grid. Two consequences are load-bearing and are the reason the ceiling is
    written as "only place":
      - The card needs BOTH `bg-surface` and a `border-border` hairline. The
        surface is #FFFFFF on a #FAFAF9 page — a 1.02:1 difference, invisible on
        its own. The hairline is doing the work, and dropping it because "R26.2
        says no borders" would leave the tiles floating.
      - No shadow was added and none should be. The list above is narrowed to
        permit a surface, not to permit elevation; the card's hover state is a
        border-colour change, which is what every other hover on the site does.
    R26.6 — "reduce whitespace rather than inflating the layout around it". A
    tall tile around a screenshot is squarely what this warns against, so the
    resolution is to take the design reference's SHAPE and not its airiness: the
    card's padding and gaps use the site's own steps (--s-4 inside, --s-6 from
    sm) rather than the much larger ones in the reference. The tile did get
    taller than the index row it replaced, and the archive accordingly trades a
    long list for a 2-up grid — a denser page, not a more padded one.
    §26.2 "glassmorphism" — the modal backdrop is a heavy blur, which is exactly
    what an unqualified prohibition names. But `backdrop-blur` already shipped on
    the Header and on the Lightbox without ever being recorded here, so this
    narrows the line to legalise existing behaviour rather than to introduce new.
    Decorative glassmorphism is what stays prohibited: blur applied to a panel to
    make it look like frosted glass. The three permitted uses are all the same
    thing — pushing a page BEHIND an overlay out of focus so the overlay reads as
    being in front of it: the Header (which blurs content scrolling under it),
    the Lightbox, and this modal.

27. Motion
    Use Allowed implementation
    Hover / focus CSS
    Scroll reveal CSS + IntersectionObserver, fade + 8px translate, once only
    Page transition View Transitions API or short CSS fade
    Layout / shared element Framer Motion — only here
    ID Requirement
    R27.1 Duration 150–250ms, ease-out.
    R27.2 No scroll hijacking, no pinning, no parallax on text.
    R27.3 Staggered reveals MUST complete within 400ms total.
    R27.4 prefers-reduced-motion: reduce MUST disable all non-essential motion.
    R27.5 Framer Motion MUST NOT appear in the / bundle. Enforced by bundle analysis in CI.
    R27.6 Above-the-fold content MUST NOT animate in.
    R27.7 (v3.0) Smooth scrolling to an in-page anchor MUST be permitted, and MUST be instant under prefers-reduced-motion.
R27.8 (v3.7) SUPERSEDED v3.8 — it licensed the v3.7 collapse, which no longer exists. Nothing replaces it: the archive is another document rather than a layout change in place.

AMENDED v3.0 (Sept 2026). R27.2 was read in v1.1 as prohibiting
    `scroll-behavior: smooth`. That reading was written when the nav was route
    links and there was nothing on a page to scroll to; on a one-page site it
    would prohibit the navigation itself.

    The reading R27.7 records is the one the requirement's own words support:
    what R27.2 prohibits is *taking the scroll gesture away from the reader* —
    preventDefault on wheel or touchmove, scroll-jacked sections, pinned
    timelines, parallax on text. `scroll-behavior: smooth` does none of those.
    It applies only when something is scrolled *to*, the reader can interrupt
    it at any moment, and the global reduced-motion rule still forces `auto`.

    R27.4 is therefore load-bearing rather than decorative here: it is what
    keeps the smooth scroll from being the accessibility failure it would
    otherwise be.

    The "Page transition" row above does not apply to the modal. The dialog is
    a dialog, not a route transition, and it deliberately has no entrance
    animation — R27.6's spirit, and one less thing to disable under R27.4.

AMENDED v3.4 (2026-09-20). Two things about the hero, and both of them are
    deliberate absences rather than additions.

    **The "Scroll" cue is static.** It is a `<p aria-hidden="true">` and an inline
    arrow, always at full opacity, with no bounce, no fade-in and no pulse. It is
    a signpost, not an invitation to interact, and R27.6 is the reason it does not
    animate: it sits above the fold. The cue is also `aria-hidden` because it
    describes a gesture rather than carrying meaning — a screen reader that
    announced "Scroll" would be telling its user to do something they are already
    doing.

    **The portrait does not animate in.** It is the page's LCP element and it is
    `priority`, and R27.4/R27.6 between them leave no room for a fade: content
    above the fold does not animate in, and an LCP element that arrives late is an
    LCP regression whether or not the motion is essential. `prefers-reduced-motion`
    therefore has nothing to disable here — which is the shape the whole hero
    aims at, since a section with no motion cannot fail the reduced-motion pass.

    §5 records what the full-screen hero costs against two non-goals. Nothing in
    the table above changes: no new motion was introduced anywhere in this pass.

AMENDED v3.7 (2026-09-20). R27.8 is new, and it is the only motion this pass
    adds. §9.3's work section now rearranges itself when its control is pressed:
    the preview collapses, the control row rises to the top of the section, and
    the archive's grid arrives after it.

    **The table above already covers it, and that is why it needed a requirement
    rather than a paragraph.** The row reads "Layout / shared element → Framer
    Motion — only here", which is an invitation to reach for a library. R27.8
    says what the requirement actually wants from that row: a layout change may
    transition, but it must not animate a position and it must not be load
    bearing. Framer Motion would have done both — it animates by measuring two
    positions and interpolating between them — and it would have spent R27.5's
    ban, and `/`'s last client-component slot, on a movement CSS performs for
    free.

    **The motion is a collapse, not a move.** The row does not travel to the top;
    it is already the section's first child once the preview is `display: none`,
    and the flex column puts it there. What animates is a `grid-template-rows`
    track going `1fr → 0fr` on the preview's block, and the row rides up on the
    height that leaves behind. That is what makes the animation safe: the two
    states are correct before it starts, and a browser that runs none of it — old,
    reduced-motion, or with the whole block unsupported — gets the same two
    states in the same order, instantly. A FLIP would have inverted that
    dependency, and it would not have been available anyway: the preview and the
    archive are different elements, in a different order, with different density,
    so there is no shared element to morph.

    **240ms, and the pieces are offset.** R27.1's window is 150–250ms, so every
    transition here is 240ms — the track, and the opacity at 160ms so the tiles
    are gone before the box finishes closing. The archive's own arrival is
    delayed 60ms so the row is already moving when the grid below it appears,
    which reads as one movement rather than two. R27.3 is not in play: nothing is
    staggered, and the whole change completes in 300ms.

    **R27.4 gets a stronger reading here than the global override gives it.** The
    override forces transition durations to 0.01ms, which is enough for a fade and
    is not obviously enough for a layout change — it leaves a reader with reduced
    motion watching a 240ms collapse happen in one frame, which is the correct
    outcome but a fragile way to reach it. The whole block is therefore behind
    `@media (prefers-reduced-motion: no-preference)`, so under `reduce` the
    transition declarations are not merely overridden but absent. `measure.mjs`
    asserts both halves: that the collapse interpolates, and that the same
    interaction under `reduce` is finished within one frame.

    **What is not here.** No entrance animation (R27.6 — §9.3's preview can sit
    above the fold, which is why `Reveal` was removed from this page in v3.1), no
    scroll effect, no `order` swap, and no JavaScript. The label swap and the
    chevron rotation from v3.5 are unchanged and still on their own 200ms clock.

AMENDED v3.8 (2026-09-20). **R27.8 is superseded, and nothing replaces it.**
    The requirement existed for one thing — the v3.7 collapse, in which the
    preview stopped being drawn and the grid reflowed from six tiles to fifteen
    in place. There is no collapse. `/` draws three tiles and stops; the archive
    is another document, and arriving at another document is not a layout
    change.

    **The two dialogs still have no entrance animation**, which is not a new
    decision: it is what R27.6 already required of the case-study modal in v3.1
    and what §11 has stated since. The archive modal inherits it, and inheriting
    it is the point — a second dialog that animated in would make the first one
    look like an oversight, and consistency here costs nothing.

    **The retire list, for the record.** `measure.mjs`'s collapse probe, its two
    assertions (that the collapse interpolates, and that it is finished within a
    frame under `reduce`), the `[data-work-preview]` grid-track transition, the
    `details#archive` motion block in `globals.css`, the `group-open/archive`
    label swap and the chevron rotation. All of them are gone rather than
    disabled: there is no interaction left for them to describe, and a
    transition on an element that is never in two states is dead CSS that reads
    as live.

    **R27.1–R27.7 are untouched and each still has work to do.** R27.4 in
    particular keeps its stronger reading from v3.7 — the modal's own motion is
    the global override's business, and there is none to override. R27.5 (no
    Framer Motion) was never in play and the pass adds no dependency; the
    bundle gate confirms it. R27.7 is unaffected: no smooth scroll was added to
    `/work`, and the anchor it was written for is gone.
28. Responsive Behaviour
    Breakpoints: sm 640 · md 768 · lg 1024 · xl 1280.

ID Requirement
R28.1 Hero fits above the fold at 375×667 including email and CV buttons.
R28.2 Header contact actions visible at all widths.
R28.3 Featured work stacks vertically below lg.
R28.4 Trajectory becomes vertical below md.
R28.5 Photo grid: 1 col < 640, 2 col < 1024, 3 col ≥ 1024.
R28.6 Body copy max 68ch at all widths.
R28.7 Touch targets ≥ 44×44px.
R28.8 No horizontal overflow at any width ≥ 320px.

AMENDED v3.4 (2026-09-20). Two of these moved with the pass, and one of them is
    the requirement the hero was designed against.

    **R28.1 is the check the full-screen hero had to pass, and it does.** The
    hero is `min-h-[calc(100dvh-3.5rem)]` and stacks below `lg`
    (`sm:grid-cols-2` is the featured grid; the hero itself is a single column
    until `lg`, where it becomes `[minmax(0,1fr)_auto]`). Because the portrait is
    second in source order it is the text column that the fold contains at
    every width below `lg` — including the narrowest. Measured at 375×667: the
    GitHub action's bottom edge is 567px, a hundred pixels inside the fold.
    R28.1's "including email and CV buttons" is therefore met by all three
    actions, not just the two it names.

    **R28.5 no longer describes a page.** "Photo grid: 1 col < 640, 2 col < 1024,
    3 col ≥ 1024" was the gallery route's responsive contract. The photographs
    are a fixed three-column row inside About (§12), and they are three of them,
    so there is nothing for a breakpoint to decide — a 3-col row at 375px is
    three thumbnails, which is what R12.13's "inert stills" means. The requirement
    is kept as the record of what the gallery did; the subsection is governed by
    R28.6 (its own `max-w-[26rem]` keeps the row short of the measure) and R28.7.

    Nothing else here changes. §10's archive grid is 2-up from `sm` and 3-up from
    `lg` since this pass, which R28.3 does not name — R28.3 is about the featured
    section, and that one has been 2-up from `sm` since v3.1.

AMENDED v3.8 (2026-09-20). The paragraph above describes a grid that is now
    4-up and now lives on `/work` (§10 v3.8). R28.3 is unaffected: `/`'s work
    section is a three-tile grid — 1 col below `sm`, 2-up from `sm`, 3-up from
    `lg` — and it keeps the v3.1 arrangement exactly, because three tiles are
    what §9.3 draws.

    **R28.8 is the one to watch, and it is why this pass added a width.** The
    archive modal's card is 1200px wide (stage `max-w-[1248px]`), which is
    wider than `--page` (950px) and much wider than 375px. `pnpm layout` checks
    it at both ends: the 4-up grid resolves to one column at 375px, and the
    stage's own `px-s-6` is what keeps the card inside the viewport. No
    horizontal overflow at either width — the gate asserts it.

    R28.7 is met by the filter controls, which carry `min-h-11` for the reason
    §10 gives, and by the tiles' stretched title link, which `measure.mjs`
    measures on its own box.

29. Accessibility
    Target: WCAG 2.1 AA.

ID Requirement
R29.1 Body text contrast ≥ 4.5:1; large text ≥ 3:1.
R29.2 Single h1 per page; heading levels never skip.
R29.3 All interactive elements keyboard reachable with a visible focus ring.
R29.4 Lightbox: focus trap, Esc closes, focus restored on close, aria-modal. (v3.0: the case-study modal meets the same bar — R11.10. v3.4: the lightbox no longer renders; the modal is the only thing this governs.)
R29.5 Every image has meaningful alt; decorative images use alt="".
R29.6 Filter controls expose their active state.
R29.7 Skip-to-content link as first focusable element.
R29.8 Full content available with JavaScript disabled, except the lightbox. (v3.4: the exception is the case-study modal — the lightbox is unreferenced, so `/` has no code-split interactive content left.)
R29.9 Colour is never the sole carrier of meaning.
R29.10 (v3.0) The nav's active item exposes aria-current: "location" for a section of the current page, "page" for a different route.
R29.11 (v3.0) Anchor targets MUST clear the sticky bar; no section heading may land underneath it.

AMENDED v3.0 (Sept 2026). R29.2 on `/` reads: one h1, the hero's name. The six
    numbered sections are h2, and cards inside them are h3. The modal renders
    its title as an h2 for the same reason — it opens over `/`, whose h1 is
    already spoken for.

    R29.11 is new because a sticky bar and in-page anchors interact. The fix
    is `scroll-margin-top` on the section itself, applied to `[id]` rather than
    to a list of ids so a section added later cannot silently forget it; it has
    no effect on anything that is not scrolled to.

AMENDED v3.3 (2026-09-19). R29.6 named `aria-pressed`, which is the mechanism a
    toggle button uses and not a requirement in itself. The archive's controls
    are native `<select>`s now (§10), so there is nothing to press: a select
    announces its own selected value as part of being a select.

    The requirement is restated as the outcome it was always after — **the
    active filter is exposed to assistive technology** — and the selects meet it
    without any ARIA at all. R29.9 is met more plainly than the chips met it: the
    control spells out its value ("product", "2026") instead of relying on a
    fill colour, so the state survives a screen reader, a greyscale print and a
    reader who cannot distinguish the accent.

    Both controls carry an `aria-label` ("Filter by type", "Filter by year"),
    because they have no visible label — the placeholder option is a value, not
    a name.

AMENDED v3.4 (2026-09-20). The heading outline changed shape and two requirements
    lost the thing they were written around.

    **`/` has five numbered sections, not six.** The v3.0 note above is the
    record of what was true then; the count moved when CONTACT went from 06 to 05
    (§9.1) and when the photography teaser stopped being a numbered peer of the
    work. The outline is unchanged in kind: one h1 (the hero's name), five h2s
    (01 LATEST WORK through 05 CONTACT), cards inside them h3. `audit-html.mjs`
    checks this generically — exactly one h1, and levels that never skip — so the
    check needed no edit and the count is not asserted anywhere.

    **The photography subsection is an h3 under About's h2, and that is what the
    section needs rather than one more level to check.** About already renders
    Education, Activities and "Reach me" as h3s (§13); photography joining them
    makes it the fourth, which is the same relationship the other three have —
    a part of About, not a peer. R29.2 is met because the sequence going in is
    h1 → h2 → h3, and going out is h3 → h2 → h3.

    **R29.4 and R29.8 still name the lightbox, and it no longer renders.** Both
    are annotated rather than edited, for the reason §8.3 gives about R8.12: the
    requirement is not wrong, it is attached to a component nothing mounts.
    R29.4's bar was already met by the case-study modal in v3.0 — focus trap, Esc,
    focus restoration, `aria-modal` — and R29.8's "except the lightbox" exception
    is likewise satisfied by the modal, which is also the only thing on the site
    that JavaScript is required for. Neither requirement depends on whether
    `Lightbox.tsx` exists (§25).

AMENDED v3.5 (2026-09-20). **`/` has four numbered sections, not five**, and the
    outline shape is otherwise unchanged: one h1 (the hero's name), four h2s
    (01 WORK through 04 CONTACT), cards inside them h3. The count moved because
    `01 LATEST WORK` and `02 ALL OF MY WORK` merged (§9.1, §9.3) — not because a
    section was deleted.

    **The archive's `<details>` adds no heading**, which is the point of using one.
    Its `<summary>` is a control with an accessible name, not an `h3`, so the
    outline still goes h2 → h3 (the preview tiles' titles) and the archive does
    not become a level-3 section of Work on the strength of being collapsible.
    R29.2 is met for the same reason it was before: levels never skip. The v3.4
    note above that says five h2s is the record of what was true then.

30. Performance Budgets
30.1 Budgets
Route JS (gzip) LCP (4G mobile) CLS Lighthouse Perf
/ < 120KB < 2.0s < 0.05 ≥ 95
/work < 120KB < 2.0s < 0.05 ≥ 95
/work/[slug] < 140KB < 2.5s < 0.05 ≥ 95

AMENDED v3.0 (Sept 2026). Two changes, both consequences of §7.

    The `/work` row is gone: the route is gone, and its archive is now part of
    `/`, which keeps `/`'s own 120KB row rather than gaining a second. One page
    is one route, and the budget is per route. If the merged page ever fails,
    `WorkArchive` is the first thing to look at.

    `/work/[slug]` keeps its 140KB row. The modal is not a route and does not
    get a row of its own: it is mounted only on a soft navigation, and the
    chunk it pulls is the case-study chunk the row already measures. R25.1 is
    what keeps `/` from paying for it (R11.13).

    R27.5's scope follows the same edit — the ban is on `/`, where the old
    archive now lives.

AMENDED v3.4 (2026-09-20). The `/photography < 160KB` row is gone: the route is
    gone (§7, §12), and the photographs now cost `/` nothing it was not already
    paying, because `/` was already loading three of them as a teaser.

    **`/`'s budget is not increased to absorb it**, which is the same decision
    v3.0 made about `/work` and for the same reason. A per-route budget measures
    the route a visitor loads; folding a retired route's allowance into `/`
    would make the number describe a page that no longer exists, and the row
    would then be measuring nothing. If the subsection ever pushes `/` over, the
    fix is the subsection — §12 records that it is three inert `next/image`s and
    nothing else.

    The 160KB row was also the largest allowance in the table, and it was that
    large because the gallery route was the only place a lightbox chunk could
    ship (R12.12). Deleting it removes the site's last code-split route budget:
    `/` and `/work/[slug]` are now the whole table, and `scripts/budget.mjs`
    matches. See the Blocked section of docs/status.md for the standing note
    about `/`'s own row, which is unaffected by this pass.

AMENDED v3.8 (2026-09-20). **The `/work` row returns**, at the same 120KB as
    `/`, and the v3.0 paragraph above that deleted it is superseded. The
    reasoning for deleting it then — "one page is one route, and the budget is
    per route" — is the reasoning for restoring it now: `/work` is a route
    again, so it is measured as one. Its own first-party JS is 12.0 KB, which
    is `WorkArchive` and the `Modal` shell it pulls when intercepted.

    **`/`'s row is unchanged at 120KB and its figure is lower.** First-party JS
    goes 12.2 KB → 9.7 KB with `WorkArchive` off the route (R25.1's accounting,
    §25).

    **No row passes, and the two that were here before did not either.** The
    framework floor — React, Next's runtime and the router, measured at 131.2 KB
    before any first-party code — already exceeds 120KB on its own, so `/` and
    `/work` are over by construction and `/work/[slug]` (141.2 KB against its
    140 KB) is over by less than the floor is. This is the standing Blocked item
    docs/status.md records; it predates v3.8, and this pass neither caused nor
    worsened it — `/`'s total fell 2.5 KB, because its own JS fell by a fifth.
    Recording it here rather than silently letting a failing gate sit is the point
    of having the gate.

    **The modal still gets no row.** The archive modal is a route in the
    `@modal` slot, so it is not fetched by a load of `/` or of `/work`; it is
    pulled on the soft navigation that opens it, out of the `/work` chunk. The
    v3.0 paragraph's argument for `/work/[slug]` applies to it word for word.

30.2 Techniques
Static generation everywhere; server components by default; next/font self-hosted; explicit image dimensions; lazy-load below fold; dynamic import for the case-study modal; no polyfills for evergreen browsers; no analytics script in V1.

AMENDED v3.4 (2026-09-20). "dynamic import for the lightbox" becomes "dynamic
    import for the case-study modal". The technique is unchanged and so is its
    only subject: the modal is the one thing on the site that is code-split and
    fetched on interaction, and it was already the reason the clause was in the
    list. Naming the lightbox was accurate when there was a gallery route to
    open it from; leaving it would now name a component nothing imports (§25).

    The maintenance switch is not a third code-split case and is not in this
    list on purpose: `src/proxy.ts` runs in the Node runtime on every matched
    request (§7), which is a server-side concern rather than a technique for
    keeping bytes off the client.

30.3 Free-tier notes
Vercel Hobby image optimization is metered. The gallery will exhaust it — see R20.6. (v3.4: the gallery is three photographs inside About, and R20.6 pre-optimizes them out of the metered path entirely — the note stands as the reason that rule exists.)
Hosting: Vercel Hobby, free. Domain: *.vercel.app free; custom domain ~$10/yr, recommended.
OG images: next/og at build time, free.
Analytics: Cloudflare Web Analytics or Umami, free, optional. 31. SEO & Metadata
ID Requirement
R31.1 Every route generates <title>, description, canonical, OG, and Twitter card from frontmatter/config.
R31.2 OG images generated at build with next/og: title + one-liner + name.
R31.3 sitemap.xml and robots.txt generated from content.
R31.4 JSON-LD Person on / with name, jobTitle, alumniOf (BINUS), and sameAs socials.
R31.5 No manual per-page SEO configuration.
R31.6 (v3.0) Every case study MUST keep a canonical URL and a per-entry OG card, whether it is reached as a page or opened as a modal.
Priority note: the site's SEO job is to rank for my own name and to preview well when the link is pasted into Slack, LinkedIn, or email. Do not over-invest.

AMENDED v3.0 (Sept 2026). R31.6 is the reason `/work/[slug]` survived §7's
    restructure at all. §6.2 ranks link previews above search ranking, and a
    modal cannot be pasted into LinkedIn — so the modal is what a click from
    `/` produces, and the route is what a shared link, a refresh or a crawler
    gets. Same content, same metadata, two frames (R11.9).

    The sitemap drops `/work` and `/about`, both of which are now 301s to an
    anchor on a URL already listed. The case-study entries stay exactly as they
    were.

    The `/og` route's section cards are generated from `SITE_SECTIONS`, which
    now contains `photography` alone: the other two would have been cards
    nothing references.

AMENDED v3.4 (2026-09-20). **`SITE_SECTIONS` is deleted**, and the `/og` route
    with it as a section-card generator. The v3.0 note above records the constant
    narrowing to `photography`; this pass removes the last member, and a constant
    whose only remaining entry is the thing that was just retired is a branch
    that can only produce a card for a URL that no longer exists.

    `generateStaticParams` for `/og/[slug]` is now the home card plus one card
    per work entry, which is exactly the set of OG images anything links to:
    `/` (§31.1) and `/work/[slug]` (R11.6). The route still resolves both, and
    the card footer had to change with the availability line — it renders the
    site's hostname where it used to render `site.availability` (§8.3), because
    an OG image is the one surface where a status string has no way to go stale
    gracefully and every way to outlive its truth.

    The sitemap drops `/photography` for the same reason it already dropped
    `/work` and `/about`: it 308s to an anchor on a URL that is already listed
    (§7). `not-found.tsx`'s recovery list loses it too. Nothing else in §31
    changes — R31.1–R31.5 are per-route, and there are fewer routes.

AMENDED v3.8 (2026-09-20). **`/work` comes back to the sitemap**, at priority
    0.9 — ahead of the case studies and behind `/`. It is the second-most
    important URL on the site by the measure that matters here: it is the page
    that lists everything, and it is the one a crawler should reach to find the
    fifteen case studies from a single hop.

    `/about`, `/photography` and the retired `/work` reason do not come back
    with it. The v3.0 and v3.4 paragraphs are right that a URL which 308s to an
    anchor already listed does not belong in a sitemap; `/work` is not one of
    those any more, because the 308 is deleted (§7 v3.8).

    **R31.6 is unaffected, and the archive modal does not change it.** The modal
    is a rendering of `/work`, not a URL of its own, so there is no second page
    to canonicalize and no OG card to generate for it. What R31.6 protects is
    `/work/[slug]` — a pasted case-study link — and that is exactly the route
    §7 has kept since v3.0 for this reason.

    **`buildMetadata({ path: "/work" })`** supplies the title, description,
    canonical and OG tags from `site.config.ts` (R23.1). No per-page SEO
    configuration is written by hand (R31.5) and the OG card is the home card
    plus the fifteen case-study cards, unchanged (R31.2).

    `audit-html.mjs` asserts `/work`'s presence in `sitemap.xml` alongside the
    other routes, so the row cannot be dropped without the gate noticing.

32. Privacy & Security
    ID Requirement
    R32.1 No cookies, no tracking, no third-party scripts in V1.
    R32.2 No personal data collected; therefore no privacy policy required (add one if analytics is introduced).
    R32.3 External links use rel="noopener noreferrer".
    R32.4 Dependencies pinned; Dependabot enabled.
    R32.5 Email address in plain mailto: — obfuscation is not worth the UX cost.
    Part V — Build
33. Milestones
    Each milestone has a hard exit criterion. Do not start the next one until it is met.

M0 — Setup (0.5 day)
Next.js + TS + Tailwind scaffold, ESLint/Prettier, pnpm, GitHub repo, Vercel project connected, site.config.ts, tokens in globals.css, fonts self-hosted. Exit: blank styled page deploys to a Vercel URL.

M1 — Content spine (2 days)
Write two complete case studies in MDX first — one ai, one hackathon. Then build lib/schema.ts and lib/content.ts against what those two actually needed. Exit: getAllWork() returns 2 validated entries; a deliberate schema violation fails the build with a useful message.

Order matters. Writing content first is what surfaces schema errors that no amount of upfront design reveals.

M2 — Case study route (2 days)
/work/[slug], MDX rendering, Prose, Figure, ContributionBlock, MetricGrid, Retrospective, links, CTA, related. Exit: both entries render fully, pass a11y checks, Lighthouse ≥ 95.

M3 — Archive (1 day)
/work, WorkCard, FilterChips with URL sync, empty state. Exit: deep link /work?year=2025&type=ai renders correctly on first paint.
SUPERSEDED v3.0 — the route is now section 02 of /. The milestone's content stands (the list, the chips, the URL sync, the empty state); only "on /work" became "on `/#archive`". The R10.4 exit criterion is unchanged and is still the hard part.
AMENDED v3.5 — "section 02 of /" is now "the disclosure inside section 01 of /". The milestone's content still stands unchanged; only the frame moved. R10.4's exit criterion is still the hard part, and it now has a second clause: on a filtered load the archive must be *open*, not merely filtered.

M4 — Home (2 days)
Header, Hero, FeaturedWork, Trajectory, ShortAbout, Contact, Footer. Exit: R9.1 verified at 375×667 on a real device; JS on / under budget.
SUPERSEDED v3.0 — "Home" is the whole site. ShortAbout folded into About (§13) and the archive, the about body and the photography teaser joined the page. Exit criterion unchanged.
AMENDED v3.5 — `FeaturedWork` is `WorkSection` (§9.3) and ShortAbout had already gone in v3.0. Neither half of the exit criterion is affected: R9.1 is about the hero, and the merged section adds no client component.

M5 — Remaining content (4–6 days, the real work)
Write the other 4–6 case studies. Optimize covers. Apply the §19 editorial rules and the §20 entry-selection rule ruthlessly. Exit: 6–8 entries live, all passing Definition of Done (§34).

M6 — Photography (1.5 days)
Image pipeline, gallery.json, PhotoGrid, lazy Lightbox, containment rules verified. Exit: 15–25 images; lightbox keyboard + focus-trap tested; /photography under budget; zero photographs on / above the fold.
AMENDED v3.0 — the teaser (R12.13/R12.14) joins this milestone. Exit criterion stands, and gains one clause: at most three photographs on /, all of them in section 05. (v3.5: "section 05" is "the About subsection" — the ordinal went with the section list.)
SUPERSEDED v3.4 — the gallery route is retired (§12), so "15–25 images", "lightbox keyboard + focus-trap tested" and "/photography under budget" describe a page that does not exist. The pipeline half of this milestone is untouched and still the reason the subsection is cheap: images were pre-optimized (R20.6) and `gallery.json` was already the source. The containment half is now R12.1/R12.13 checked against `/` rather than against the route, and the zero-photographs clause survives intact — it is the one line of this exit criterion that v3.4 did not have to reinterpret.

M7 — About & CV (0.5 day)
About copy, portrait, activities line, contact block, cv.pdf. Exit: CV downloads with the correct filename; availability string matches config in both places.
SUPERSEDED v3.0 — About is section 04 of /; the contact block is the page's own section 06 (§13's amendment). Exit criterion unchanged. (v3.5: About is section 03, and the contact block is section 04 — §9.1.)
AMENDED v3.4 — the contact block is section 05, not 06 (§9.1), and the second half of the exit criterion is retired with the availability string (§8.3, §13). What remains is the half that was always the harder half: the CV downloads with the correct filename (R14.2), which `audit-html.mjs` now asserts on every route that carries the action group. (v3.5: section 04, not 05 — §9.1.)

M8 — Polish (2 days)
Motion pass, OG images, sitemap, robots, JSON-LD, 404, a11y audit, Lighthouse on all routes, cross-browser, real-device check. Exit: launch checklist (§37) fully green.

M9 — Launch (0.5 day)
Domain, DNS, final deploy, link in LinkedIn/GitHub/CV.

M10 — One-page restructure (v3.0, 2 days — delivered 2026-09-19, listed after
its predecessors because it revises them rather than following them)
Extract the case-study body into one component, open it as a modal over / via
intercepting routes, move the archive and the about body onto /, retire /work and
/about with exact-match 301s, and retarget the verification scripts at the new
route map. Exit: a click from / opens the modal; a reload at /work/<slug>
renders the full page; both render identical content (R11.9); R25.1 still holds
at 3 of 3 on /; §30.1 green.

M11 — Card and modal restyle (v3.1, 1 day — delivered 2026-09-19)
Render the work cards as tiles in a grid, each with a corner `+` affordance, and
open the case study in a centred panel over a blurred page. Exit: every R9.6 and
R10.6 field still appears on the card; the Code and GitHub links still open
themselves rather than the modal; clicking beside the panel closes it; the `×` is
still reachable after scrolling a full case study; R25.1 holds at 2 of 3 on /.

    M11 revises M10, so its exit criteria are the ones that matter where the two
    disagree — M10's "R25.1 at 3 of 3" is superseded by M11's 2 of 3, because
    M11 is what removed `Reveal` from `/`. Both are left standing as the record of
    what was true when each was met.

M12 — Refinement pass (v3.4, 1 day — delivered 2026-09-20, listed after its
predecessors because it revises them rather than following them)
Delete the availability line, rebuild the three contact actions as one group,
make the hero a full screen with the portrait moved into it, rename the two work
sections, densify the archive cards and take the archive to 3-up, fold
photography into About and retire `/photography`, restyle the contact section
around `site.contact.headline`, and move the maintenance switch out of
`next.config.ts` into `src/proxy.ts`. Exit: R9.1 still met at 375×667 with the
portrait on the page; `/photography` 308s to `/#about` and is absent from the
sitemap, the OG params and the nav; the archive is 3-up at `lg` with six entries
in two rows; R25.1 holds at 2 of 3 on /; `SITE_MODE` toggles the pause in both
directions with no rebuild.

    M12 revises M10 and M11 as well as the milestones before them, so the same
    rule applies: where two disagree, the later one wins. The two that actually
    conflict are M10's and M11's exit criteria naming routes and grids that this
    pass changed — M10's "R25.1 at 3 of 3" is already superseded by M11, and both
    are unaffected by M12, which changed neither the count nor the components on
    `/`. M6's and M7's exits are the ones M12 supersedes in part, and both are
    annotated above with which clause survives. All of them are left standing as
    the record of what was true when each was met, which is this file's convention
    and the reason the SUPERSEDED lines are written in place rather than by
    deletion.

    The milestone also records the one thing that is not an exit criterion
    because it cannot be one: `src/components/photography/Lightbox.tsx` is
    unreferenced dead code whose deletion was blocked, and it is an open item in
    docs/status.md rather than a task here. A milestone exit criterion that
    cannot be met is a milestone that never closes.

M13 — One work section (v3.5, 1 day — delivered 2026-09-20, listed after its
predecessors because it revises them rather than following them)
Merge `01 LATEST WORK` and `02 ALL OF MY WORK` into one section: derive a
six-entry preview from the archive instead of pinning three, put the complete
archive behind a native `<details>` at the foot of that section, swap the preview
out while it is open, renumber Trajectory/About/Contact down one, and teach the
prefilter to open the disclosure. Exit: six entries render closed and fifteen
open; the preview is not drawn twice in the open state; `/?year=2025#archive`
and `/#archive` both paint filtered and open, with JavaScript disabled included;
`pnpm build`, `pnpm validate`, `pnpm typecheck`, `audit:html` and
`check-prefilter` are green; R25.1 holds at 2 of 3 on `/`; no second work
heading exists anywhere on `/`.

    M13 revises M12 and, through it, M10 and M11. Where two disagree the later
    one wins: M12's "rename the two work sections" is superseded by M13's single
    section, and M12's "the archive is 3-up at `lg` with six entries in two rows"
    describes the archive as a section when it is now a disclosure inside §9.3 —
    the grid itself is unchanged, only its frame. M4's exit criterion ("Hero +
    contact fit above the fold at 375×667") is unaffected and still met: the
    preview is six tiles where it was three, which is one extra row below the
    fold on a small screen and no change above it.

    **`pnpm budget` is not in the exit criteria, and that is a decision rather
    than an omission.** The gate is red for a pre-existing reason — the framework
    floor alone exceeds the 120KB target — and it was red before this pass and is
    unchanged by it, because the pass adds no client component and no dependency.
    A milestone that names a gate its predecessor already failed is a milestone
    that cannot close; the state is recorded in docs/status.md instead, where the
    owner's decision about the budget belongs.

M14 — Six stay, the rest append (v3.6, 0.5 day — delivered 2026-09-20, listed
after its predecessors because it revises them rather than following them)
Stop swapping the preview out when the disclosure opens: append the remaining
entries beneath the unmoved six, list all fifteen in the archive with the
previewed ones marked, and switch the two views on a section attribute that a
filter sets. Exit: opening the control leaves the six tiles in place and reveals
the nine below them; no project is drawn twice in any state; a filter narrows all
fifteen and the count line agrees with what is on screen; closing the disclosure
returns the section to its initial state, filter included; `/?year=2025#archive`
and `/#archive` still paint correctly on first load, with JavaScript disabled
included; `pnpm build`, `pnpm validate`, `pnpm typecheck`, `audit:html` and
`check-prefilter` are green; R25.1 still holds at 2 of 3 on `/`.

    M14 revises M13, and M13's exit criterion is the one line of it that does not
    survive as written: "the preview is not drawn twice in the open state" was
    met by the swap, and the swap is what this pass removed. The criterion's
    *intent* is kept and strengthened in M14's second clause — no project twice in
    any state, which is a superset — and M13's text is left standing as the record
    of what was true when it was met.

    The rest of M13's exit criterion is unaffected and is re-verified rather than
    re-argued: the six closed and fifteen open, the deep links, the JS-disabled
    path, the gates and R25.1 all still hold, and the two counts the audit asserts
    are the ones it asserted before.

    **M14 is a revision of a delivered milestone rather than new scope, and it is
    the smallest of the four.** It adds no component, no dependency, no route and
    no content change; it moves one CSS rule, adds one attribute, and rewires what
    the prefilter and `WorkArchive` write. The half-day is mostly the verification:
    the behaviour is only visible in the states a static audit cannot see, which
    is why the manual list in §37 grew by four lines.

M15 — The row leads the grid (v3.7, 0.5 day — delivered 2026-09-20, listed after
its predecessors because it revises them rather than following them)
Put the control row above the grid it governs: collapse the preview when the
disclosure opens so the row rises to the top of the section, keep the archive as
the only list in both the open and the filtered state, and transition the
collapse inside §27's window without moving anything in the DOM. Exit: opening
the control leaves the row at the top of the section under the heading, with all
fifteen tiles below it and no preview above; the closed state is still six tiles
and the row beneath them; the row's arrival interpolates rather than jumping, and
is finished within one frame under `prefers-reduced-motion: reduce`; no project is
drawn twice in any state; a filter narrows all fifteen and the count line agrees;
closing the disclosure returns the section to its initial state, filter included;
`/?year=2025#archive` and `/#archive` still paint correctly on first load, with
JavaScript disabled included; `pnpm build`, `pnpm validate`, `pnpm typecheck`,
`audit:html` and `check-prefilter` are green; R25.1 still holds at 2 of 3 on `/`.

    M15 revises M14 exactly as M14 revised M13, and the same convention applies:
    M14's exit criterion survives in every clause except the first, which is the
    arrangement it was written to state. "No project is drawn twice in any state"
    is kept verbatim, as is the filter clause, the count line, the reset on close,
    both deep links, the JS-disabled path and the gates. Only "opening the control
    leaves the six tiles in place and reveals the nine below them" is superseded,
    and it is left standing as the record of what was true when it was met.

    **It is the smallest of the five revisions, and the first that is motion.**
    No component, no dependency, no route, no content, no prop and no new state:
    one wrapper `<div>` in `WorkSection`, and CSS. What it costs is verification,
    and of a kind the project had not needed before — the claim is about an
    animation, and no screenshot can tell a transition from a jump. `measure.mjs`
    grew the sampler that closes that gap, and what it found on the first run is
    the reason M15's exit criterion names the interpolation explicitly: the
    obvious implementation, `height: auto → 0`, passes every visual check and is
    not an animation at all in the browser it was built in.

M16 — Three recent, and the archive becomes a modal (v3.8, 1 day — delivered
2026-09-20, listed after its predecessors because it revises them rather than
following them)
Cut `/` back to the three newest entries and one "View all work" link, retire the
`priority` frontmatter field, delete the `<details>` disclosure and the v3.7
collapse, restore `/work` as a real route (removing the v3.0 308), render it as a
dialog when reached from `/` and as a full page otherwise, and give the case-study
modal a `← All work` lead pointing at it. Exit: `/` renders exactly three tiles and
one link and nothing else from the archive; `/work` renders all fifteen with the
two filter selects and a `← Home` lead, as a static route reachable with
JavaScript disabled; "View all work" from `/` opens the archive as a dialog over
`/`; a tile in that dialog opens the case-study dialog and `← All work` returns to
the archive dialog; the browser Back button unwinds it the same way; `/work` is in
`sitemap.xml`; the 308 is gone and `/work` no longer redirects; R25.1 drops to 1 of
3 on `/`; `pnpm build`, `pnpm validate`, `pnpm typecheck`, `pnpm lint`,
`audit:html`, `check-prefilter`, `pnpm layout` and `pnpm layout:desktop` are green.

    M16 revises M13, M14 and M15 — it deletes the disclosure all three were
    built around — and it revises M12's archive grid (3-up becomes 4-up, in a
    wider frame) and M10/M11's R25.1 accounting (3 of 3, then 2 of 3, now 1 of 3).
    Where two disagree the later one wins, and every earlier exit criterion is
    left standing as the record of what was true when it was met.

    **What survives from M13–M15, and it is most of it.** The four milestones
    together established: the archive lists every entry in every state, no project
    is drawn twice, a filter narrows the whole collection and the count line agrees
    with what is on screen, `/?year=YYYY` paints correctly on first load with
    JavaScript disabled included, and the prefilter's attributes stay on the `<li>`.
    Every one of those is re-verified here rather than re-argued, with one
    spelling change — the deep link is `/work?year=YYYY`, because `/work` is a
    route again. What is superseded is the *arrangement* each milestone specified:
    M13's swap, M14's append, M15's collapse and its control row. There is no
    preview behind a control any more, so there is nothing for them to arrange.

    **R27.8 retires with M15's collapse** (§27 v3.8). It is the only requirement
    this project has retired for having no subject rather than for being wrong, and
    that is worth separating from R9.14 and R9.15, which described an arrangement
    that a later arrangement replaced. R27.8 described motion, and the motion is
    gone because the thing that moved is gone.

    **`pnpm budget` is not in the exit criteria**, for the reason M13 records: the
    gate is red on a pre-existing framework-floor conflict, unchanged by this pass.
    v3.8 adds a `/work` row to that gate (§30.1) and the row is red for the same
    reason `/`'s is. docs/status.md carries the owner's decision.

    **This is the fifth pass over the same section in five days** (v3.5 merge,
    v3.6 append, v3.7 collapse, v3.8 reshape). The first three were arrangements of
    one page; this one changes the shape, which is why it is a day rather than a
    half-day and why it moves files rather than CSS. It should also be the last:
    there is no arrangement left to argue about when the list is on a page of its
    own.

Total: ~16–18 working days. M5 is where this project either ships or stalls; protect that time.

34. Definition of Done — per entry
    An entry is publishable only when all are true:

Frontmatter validates; build passes
role and contribution name specific systems, not areas
outcome states a number, or states what shipped
Every technology mentioned says what it was used for
Competition eventNote present if context.event is set
Cover image optimized, dimensioned, with alt text
At least one working external link, or an explicit note explaining why none exists
≤ 6 rendered sections
No filler reflection
Reads correctly at 375px width
Passes the §19 E7 selection rule 35. QA & Testing
Automated testing is deliberately light — this is a static site with one maintainer.

Layer Tool Gate
Types tsc --noEmit CI blocking
Content Zod + scripts/validate-content.ts Build blocking
Links lychee or linkinator CI warning; manual review
Bundle @next/bundle-analyzer Manual per milestone; R27.5 blocking
Performance Lighthouse CI on 4 routes CI warning, manual gate at M8
A11y axe DevTools + manual keyboard pass Manual gate at M2 and M8
Visual Manual at 375 / 768 / 1440 Manual gate per milestone
R35.1 Unit tests are NOT required. R35.2 A single Playwright smoke test (home loads, nav works, a case study renders, email link present) MAY be added at M8.

Manual matrix
Chrome, Safari, Firefox (desktop); Safari iOS, Chrome Android; one real low-end Android device.

36. Deployment
    feature branch → PR → Vercel preview → review → merge main → production
    ID Requirement
    R36.1 main is always deployable.
    R36.2 Every PR gets a preview URL; content PRs are reviewed on the preview, not locally.
    R36.3 Build MUST fail on content validation errors (never publish a broken entry).
    R36.4 Slug renames MUST ship with a 301 in next.config.ts.
    R36.5 Rollback = redeploy previous Vercel deployment.
37. Launch Checklist
    R9.1 verified on a real phone: email + CV visible without scrolling
    mailto: opens a mail client on desktop and mobile
    /cv.pdf downloads with the correct filename
    All external links resolve (no dead demos)
    OG preview tested by pasting the link into LinkedIn, Slack, and WhatsApp
    Lighthouse ≥ 95 on / and /work/[slug]
    Keyboard-only pass through every route including the case-study modal
    prefers-reduced-motion verified
    No photograph above the fold on /, except the one portrait the hero carries
    (R12.3)
    Zero console errors
    Sitemap, robots, canonical URLs correct
    404 page reachable and useful
    Custom domain + HTTPS
    Link added to LinkedIn, GitHub profile, and CV

    v3.0 additions, all of them manual:
    Nav scroll-spy tracks the section under the bar at both ends of the page
    Every anchor lands with its heading clear of the sticky bar (R29.11)
    Click a card from / → modal opens, URL becomes /work/<slug>, backdrop blurred, page behind does not scroll
    Reload at /work/<slug> → full page, not a modal
    Modal closes on Esc, backdrop click and browser Back; focus returns to the card that opened it
    Modal and page show identical content (R11.9)
    /work and /about → 301 with the fragment intact (curl -sI)
    JS disabled: / reads top to bottom and the anchors still jump (R29.8)
    prefers-reduced-motion: anchors jump instantly, no smooth scroll

    v3.1 additions, all of them manual:
    A card with external links: clicking Code or GitHub opens that link and does
    NOT open the modal. This is the stretched link's overlay behaving correctly
    and is the single most likely thing to be wrong.
    Clicking the card's `+` opens the modal — the `+` is decorative and
    `pointer-events-none`, so the click falls through to the stretched link
    Clicking the padding beside the panel closes it, as does clicking the blurred
    area above or below it (R11.14)
    Scroll a long case study to the bottom: the `×` is still on screen and still
    closes
    Keyboard: Tab from the title link reaches Code and GitHub before leaving the
    card, and the `+` is never a tab stop
    Drag-selecting a paragraph inside a card is awkward. Known cost of the
    stretched link; it is not a defect to file.

    v3.4 additions, all of them manual:
    At 375×667, the hero's three actions are visible without scrolling and the
    portrait is not. This is R9.1 and R28.1 at once and it is the check the
    full-screen hero was built around (§5, §9.2).
    Below lg the hero stacks and the portrait sits under the text; at lg it is
    beside it. The photograph is the only thing that may fall below the fold.
    The portrait is the only photograph above the fold on /, and the three
    photographs are the only photographs below it (R12.1, R12.3, R12.13).
    /photography → 308 to /#about (curl -sI), and the anchor actually lands on
    About (R29.11 still applies to it).
    /photography is absent from sitemap.xml, from /og's generateStaticParams and
    from the nav (§7, §31).
    The archive is 3-up at lg and 2-up from sm, six entries in two rows, with the
    denser tile — and the card titles are still the card titles, not the
    one-liner's type size (§10).
    SITE_MODE=maintenance: every page route 307s to /maintenance, /maintenance
    answers 200, /_next/ and /og/ still resolve, and /cv.pdf and /robots.txt pass
    through untouched. SITE_MODE unset or normal: /maintenance 307s to / and
    nothing else changes. No rebuild between the two (bash
    scripts/check-maintenance.sh).
    The contact section reads as one large heading and one supporting line,
    not as a section label (§13).
    Keyboard: the three contact actions are one tab stop group, the CV link still
    downloads, and GitHub still opens in a new tab with rel="noopener noreferrer"
    (§8.3).

    v3.5 additions, all of them manual:
    SUPERSEDED v3.8, the whole block — there is no disclosure, no summary, no
    chevron and no `#archive`, so none of these steps can be performed. The two
    whose *claim* still holds under a new spelling are the deep link and the
    JavaScript-disabled line, and both are restated in the v3.8 block below.
    Left standing as the record of what was true when it was met.
    / opens on six work tiles and the archive is not on screen — one row of
    "View all work" under them, and nothing below it but Trajectory (§9.1).
    The summary is reachable by Tab and toggles on Enter and Space; the chevron
    rotates and the label changes to "Show fewer" (§9.3, R9.13).
    Open: fifteen tiles, the count line reads "15 entries", and the six previews
    are gone. Close: back to six, and nothing has moved on the page above.
    SUPERSEDED v3.6 — the six previews are not gone, they have not moved, and
    there is no second copy of them below: "fifteen tiles" is six plus nine now,
    not fifteen after six. The line below replaces it.
    PARTLY RESTORED v3.7 — v3.7 goes back to "the six previews are gone" and
    "fifteen tiles", for the reason v3.5 gave and v3.6 set aside: they are
    genuinely gone, not appended past. What v3.6 was right about is the count
    line, which reads 15 either way. Read this line's first two clauses as
    describing v3.7 again; its middle clause describes only v3.6.
    /?year=2025#archive paints filtered AND open on first load, with no flash of
    the unfiltered list and no flash of the preview (§10, R10.4). Repeat at
    /?type=ai#archive and with both parameters at once.
    /#archive with no query paints open and unfiltered. This is the link the
    Trajectory strip's NOW stage, the 404 and every case study's back link use.
    Trajectory → 2026, then 404 → Work, then a case study → back: each lands on
    the archive already open, never on a collapsed control.
    With JavaScript disabled: the summary still opens the archive, all fifteen
    entries are readable, and /#archive still jumps to it (R9.12, R29.8).
    A deep link, once hydrated, does not fight the selects: changing year after
    arriving at /?year=2025#archive narrows further and the count agrees (§10).
    Only one entry has a second `priority` in the archive: pinning a different
    slug moves it to the top of the preview and pushes one out, with no other
    edit anywhere (§9.3). This is the check that the preview is derived.

    One line left the list rather than being annotated: "Availability string
    correct in hero, About, and CV". There is no availability string (§8.3), and
    a launch checklist is a list of things to do — a struck-through line is a
    thing to read, which is not what this section is for. The retirement is
    recorded in §8.3, §13, §33 M7 and §38 instead.

    v3.6 additions, all of them manual. Every one of them is a state a static
    audit cannot reach, which is why they are here rather than in a script:
    SUPERSEDED v3.7 — the first line only. The six do not stay put any more;
    v3.7 collapses them so the row reaches the top. The second line's "no project
    twice", the filter lines, the reset, the cold-load line, the JS-disabled line
    and the print line are all still in force under v3.7 and are not repeated
    below.
    SUPERSEDED v3.8, the whole block. Every step here happens inside the
    disclosure, which is deleted. "No project twice" is now trivially true
    (one list per page), the filter lines move to `/work`, and the reset-on-close
    line describes a close that no longer exists. Left standing as the record of
    what was true when it was met.
    Open the section: the six tiles are exactly where they were, in the same
    order, at the same coordinates, and nine more appear underneath them. Scroll
    up — nothing above has moved (R9.14).
    Count the tiles on the open section: fifteen, and no project twice. The
    archive's own copy of the six is hidden, not absent — inspect one and it is
    in the DOM with `data-archive-preview` on its `<li>` (§9.3).
    Filter to `ai` with the section open: the preview steps out of the way, the
    archive alone remains, and the count reads the ai entries out of 15 — not out
    of 9. `weruh` is in there, and `weruh` is one of the six (§10, R10.3).
    Filter to something, then close the disclosure: the section returns to six
    tiles and "View all work", the filter is cleared, and the URL is back to `/`.
    Reopening shows the full nine again. Without this the filter would be
    unreachable and the section would be a heading and a control (§12).
    /?type=ai#archive on a cold load: open, filtered, no flash of the preview and
    no flash of the unfiltered list — the prefilter sets `data-filtered` in the
    same script that injects the rules (§10, R10.4).
    With JavaScript disabled: six tiles, "View all work", and nine more behind it
    — fifteen distinct projects readable, none twice (R9.12, R29.8).
    Print preview or 200% zoom on the open section: no horizontal overflow, and
    the control row still wraps rather than clipping (R28.8).

    v3.7 additions. Two of them are scripted, because they are the two that
    cannot be seen; the rest are the states around them, and they stay manual:
    SUPERSEDED v3.8, the whole block — the two scripted lines with it. The
    collapse they sampled is gone from `measure.mjs` as well as from
    `globals.css`, so the sampler has nothing to sample and R27.8 retires with
    it (§27). Left standing as the record of what was true when it was met.
    R27.1 and R27.4 — `pnpm layout` and `pnpm layout:desktop` sample the
    preview's height while the disclosure opens. The sample between the start
    height and zero is the interpolation; the run under `reduce` must already be
    at zero after 20ms. This is the check that catches a collapse that is a jump
    wearing a transition's timing, which is what the obvious implementation is
    (globals.css, scripts/measure.mjs).
    Open the section and watch it: the six shrink and fade, the row rides up to
    the top of the section under "01 Work", and the archive fades in beneath it,
    arriving slightly after the row rather than with it. It reads as one
    movement, not two (R27.8).
    The row is above the grid in the open state and below it in the closed one,
    and the closed state still shows six tiles with the row under them. Nothing
    in the DOM changed order to make that happen — the list above the row
    collapsed (R9.15).
    On the frame the disclosure opens, the row's hairline is already going: the
    rule above the archive fades out on the same condition and the same clock as
    the collapse, so it does not cross the section as a second, slower thing
    (§9.3, R15.2).
    Tab through the open section: the six hidden preview tiles are not tab stops
    and not in the accessibility tree — they are `display: none`, not merely
    zero-height. This is the line that fails when the hiding rule loses the
    cascade to Tailwind's `.grid` utility, and it fails silently: everything
    looks right and six duplicate links are still reachable (R29.3, R9.12).
    With `prefers-reduced-motion: reduce` set at the OS level: opening the
    control moves the row to the top in one step, with no fade and no shrink,
    and the section is otherwise identical (R27.4).
    Focus a card in the closed preview and Tab to the next: the focus ring is
    not clipped by the collapsing box. The ring on the outermost tiles is the
    reason the collapse has an `overflow-clip-margin` at all (R29.3).
    Open, filter, close, reopen, in that order, twice: the section lands back on
    six tiles both times, with no residue of the previous filter or of a
    half-finished transition (R9.13, §12).

    v3.8 additions. The archive is a route again, so most of what used to be
    manual is now scripted — `audit-html.mjs` reads `work.html` the way it reads
    `index.html`, and `check-prefilter.mjs` points at it. What is left is the
    part no static audit can see: navigation, and the two dialogs.
    / shows exactly three tiles and one "View all work" link, and nothing from
    the archive. Scroll to the bottom: Trajectory is the next thing, with no
    filter controls and no fourth work heading anywhere between (§9.1, §9.3).
    The three tiles are the three newest by `startDate` — check them against
    `pnpm validate`'s order, and against the first three on `/work`. They are
    the same three by construction (R9.5), so a mismatch means the derivation
    broke, not the dates.
    "View all work" from / opens the archive as a dialog over /, and the URL
    becomes /work. The dialog is visibly wider than a case study's (1200px
    against 900px) and the tiles are four to a row at a desktop width (§10).
    Hard load /work: a full page, not a dialog, with a "← Work" lead back to the
    section it belongs to, an h1 of "All work", all fifteen entries and both
    selects. This is the no-JavaScript reader's path and R9.12's proof (R29.8).
    With JavaScript disabled: /work still lists fifteen entries and the selects
    still filter them. This is the line the whole route exists for.
    /work?year=2025&type=ai on a cold load paints filtered on the first frame,
    with no flash of the unfiltered list. Repeat the hostile case —
    /work?type="]{}html{display:none} — which must render unfiltered rather than
    blank (R10.4).
    A tile in the archive dialog opens the case-study dialog in its place: one
    dialog at a time, no second focus trap, and the archive does not stay behind
    it. Back from there returns to the archive dialog, not to / (R11.10, §10).
    "← All work" in the case-study dialog returns to the archive dialog. This is
    a step sideways rather than back, by design — open the dialog from /'s
    three tiles and the link still reads "← All work" and still goes there (§11).
    Esc, the ×, and a click on the backdrop each close the top dialog to the
    right place, and Tab cycles inside it rather than escaping to the page
    (R29.4). Check with both dialogs in turn — they are the same component.
    Keyboard, from /: Tab reaches "View all work" as one stop with a visible
    focus ring, and activating it lands focus inside the archive dialog.
    Trajectory → 2026, then 404 → Work: both land on the archive with the year
    filter already applied and no flash of the unfiltered list (R9.10, R10.4).
    Print preview or 200% zoom on /work: no horizontal overflow, and the control
    row wraps rather than clipping (R28.8). Repeat inside the archive dialog at
    a desktop width, where the card is wider than the page column behind it.
38. Maintenance
    Cadence Task
    Per project finished Add entry same week, while details are fresh
    Monthly Verify external links still resolve
    Quarterly Re-check featured 3; refresh CV
    Yearly Add retrospective annotations to the previous year's entries
    As needed pnpm update, Dependabot PRs
    R38.1 Stale availability is worse than none. If the status is no longer true, change it that week. (v3.4: retired — there is no availability status. §8.3.)

AMENDED v3.4 (2026-09-20). "update availability" leaves the quarterly row, and
    R38.1 is retired with it. The requirement was a rule about staleness, and it
    had exactly one subject: the availability line §8.3 removed. A cadence task
    with nothing to do is worse than no task — it is a reminder that trains its
    reader to skip one row.

    The quarterly row is now "Re-check featured 3; refresh CV", both of which
    are unchanged and both of which are real: the featured trio is a
    `site.config.ts` list that has to keep naming three live entries (§9.3), and
    the CV is a static file that goes stale on its own. R14.3's coupling between
    the two is orphaned for the same reason (§14).

    The cadence itself is untouched. Nothing in this pass added a recurring task,
    and nothing about the maintenance switch is on this list: `SITE_MODE` is
    read per request (§7), so pausing the site is not a deploy and not a
    quarterly job.


39. Risks

# Risk Severity Mitigation

1 Content debt — M5 never finishes; site ships with stubs High Cap at 6–8 entries; E7 selection rule; stubs never merge
2 Framer Motion inflates the home bundle Medium R27.5 + bundle analysis gate
3 Gallery exhausts Vercel image quota Medium R20.6 pre-optimization
4 Whitespace exposes weak screenshots Medium R26.6
5 Photography dilutes the engineering read Medium §12.1 containment rules alone (v3.4: the separate room is gone — containment is now the whole mitigation)
6 Hackathon monoculture reads as "unproven at sustained work" High Chiro documented over months with dated build notes in the case study
7 Indonesian credentials invisible to foreign recruiters Medium R16.1 eventNote
8 Perfectionism on design delays launch High Milestone exit criteria; ship at M9 and iterate
9 Dead demo links after free-tier services expire Medium Monthly link check; prefer video/GIF fallback over a broken demo

AMENDED v3.4 (2026-09-20). Risk 5's mitigation named one thing and now names the
    other. "Photography dilutes the engineering read" was answered by the separate
    room — a route a visitor had to choose to visit — and by §12.1's containment
    rules. v3.4 removes the room, so the mitigation is the containment rules
    alone, and the risk is scored the same because the rules are the half that
    was doing the load-bearing work: R12.1 keeps the photographs below the fold,
    R12.2 keeps them out of heroes and dividers, R12.13 caps them at three, and
    the subsection has no link, no lightbox and no per-image metadata.

    The honest reading is that the risk is now *smaller*, not larger. What used
    to be a route a recruiter could land on directly, with a gallery as its whole
    content, is three stills four sections into a page whose first screen is the
    work. The mitigation column is edited to say what is actually true rather
    than to leave a mechanism named that no longer exists.

40. V2 Roadmap
Do not build these in V1. Design the data structure so they remain possible.

Feature Trigger
Writing / build logs Only when 4 posts already exist
Search > 25 entries
Tags & technology index > 20 entries
Dark mode After launch, tokens already structured for it
RSS Alongside writing
Analytics If I start making decisions based on traffic
Resume generation from content Only if the CV goes stale repeatedly
Photography series/albums > 40 photographs

AMENDED v3.4 (2026-09-20). The last row assumes something this pass removed. A
    photography series or album needs a gallery route to grow into — albums are
    R12.10's explicit non-goal in V1, and a series needs somewhere to be a
    series — so the trigger line is annotated rather than left to imply that the
    data structure is already there and waiting.

    It mostly is, and that is worth recording precisely: `gallery.json` is
    unchanged and still read through the same schema (§12.3), so the content
    side needs nothing. What has to come back is the route, the grid and the
    lightbox — the components in §25 that are now unreferenced or deleted, and
    §12's R12.6–R12.11 as rewritten requirements. The trigger stays at "> 40
    photographs" because that is still the honest number at which three stills
    stop being enough; what changes is that the estimate now includes
    re-establishing a surface rather than only adding entries to a list.
Appendices
Appendix A — Example MDX entry
---

title: "Weruh"
slug: "weruh"
type: "ai"
category: "Computer Vision"
status: "shipped"
startDate: "2026-04"
endDate: "2026-07"
shortDescription: "Vision system that flags unsafe conditions from CCTV in real time."
role: "ML engineer"
teamSize: 3
contribution: "Dataset pipeline, YOLO fine-tuning, inference service and its API."
outcome: "GEMASTIK 2026 finalist; 91% mAP@0.5 on the held-out set at 24 FPS."
metrics:

- label: "mAP@0.5"
  value: "0.91"
- label: "Inference"
  value: "24 FPS"
  context:
  event: "GEMASTIK 2026"
  eventNote: "National ICT competition run by Indonesia's Ministry of Education"
  placement: "Finalist"
  duration: "3 months"
  cover: "/work/weruh/cover.webp"
  coverAlt: "Detection overlay on a CCTV frame"
  technologies: [Python, PyTorch, YOLOv8, FastAPI]
  links:
  github: "https://github.com/..."
  demo: ""

---

## Problem

...

## Data

...

## Approach

...

## Evaluation

<MetricGrid />

## Result

...

## Lessons

...
Appendix B — site.config.ts
export const site = {
name: "[NAME]",
role: "Computer Science undergraduate at BINUS University",
focus: "building AI systems and agents",
currentBuild: {
text: "Currently building Chiro — a personal AI agent that turns ideas into actions.",
href: "/work/chiro",
},
email: "hello@example.com",
cv: "/cv.pdf",
socials: {
github: "https://github.com/...",
linkedin: "https://linkedin.com/in/...",
},
url: "https://example.com",
trajectory: [
{ year: "2024", label: "Learning to build" },
{ year: "2025", label: "Building with teams" },
{ year: "2026", label: "AI systems & product" },
{ year: "NOW", label: "Independent systems" },
],
activities: [
"Codeavour (judge, 2025)",
"Hishot (committee, 2025)",
"Color of Kindness (volunteer, 2024)",
"Studi Bandung (2024)",
],
photography: {
heading: "A little more about me",
note: "I shoot photographs when I am not building — mostly while walking somewhere else. Location and year only, no gear lists.",
},
contact: {
headline: "Let's build something that ships.",
body: "Whether it is an AI system, a product idea, or a problem that needs measuring — tell me what you are working on.",
},
} as const;

AMENDED v3.4 (2026-09-20). Three keys moved in this appendix.

    `availability` is gone (§8.3) and is not listed, because listing it would be
    an appendix describing a file that does not have the key.

    `photography` is new and holds two strings — the heading and the note — for
    the About subsection (§12). It is in this appendix rather than "outside" it,
    unlike `title` and `shortAbout`, because R12.9's refusal of captions makes
    these two strings the bookends of a fixed piece of interface copy rather than
    a paragraph the author edits.

    `contact` is new and holds §13's contact-section copy: `headline`, which the
    section renders as a display heading, and `body`, which supports it. It is
    the only thing v3.4 added that changes how a section reads, so it is the only
    new key a content edit would reach for.

    Both are `as const` members of the same object, so §8.4's rule is unchanged:
    the two new strings live here and nowhere in `src/components/`.
Appendix C — Zod schema
import { z } from "zod";

export const workSchema = z
.object({
title: z.string().min(1),
slug: z.string().regex(/^[a-z0-9-]+$/),
    type: z.enum(["product", "ai", "hackathon", "experiment", "client"]),
    category: z.string(),
    status: z.enum(["in-progress", "shipped", "archived"]),
    startDate: z.string().regex(/^\d{4}-\d{2}$/),
endDate: z.string().regex(/^\d{4}-\d{2}$/).nullable(),
shortDescription: z.string().min(1).max(120),

    role: z.string().min(1),
    teamSize: z.number().int().positive(),
    contribution: z.string().min(1),

    outcome: z.string().optional(),
    metrics: z.array(z.object({ label: z.string(), value: z.string() })).optional(),

    context: z
      .object({
        event: z.string().nullable(),
        eventNote: z.string().nullable(),
        placement: z.string().nullable(),
        duration: z.string().nullable(),
      })
      .optional(),

    retrospective: z.string().optional(),

    // v3.8 — `priority` is deleted, not deprecated. `.strict()` below means a
    // stale line in any entry's frontmatter is a build failure (R17.4), which is
    // the behaviour that makes this a one-pass removal rather than a slow one.
    cover: z.string(),
    coverAlt: z.string().min(1),
    technologies: z.array(z.string()).min(1),

    links: z.object({
      live: z.string().optional(),
      github: z.string().optional(),
      demo: z.string().optional(),
      figma: z.string().optional(),
      paper: z.string().optional(),
    }),

})
.strict()
.refine((d) => !(d.context?.event && !d.context.eventNote), {
message: "context.event requires context.eventNote",
});
Additional cross-file checks in validate-content.ts: unique slugs, cover file exists on disk, at least PREVIEW_SIZE entries exist. (v3.8: "exactly three priority entries" is retired with the field; the check that replaces it is the count floor — a preview of three cannot be filled by four entries.)

Appendix D — Entry inventory & disposition
Apply rule E7 (§19). Target: 6–8 case studies.

Entry Current classification Proposed disposition
Chiro Project Keep — flagship, document over time (v3.8: "priority: 1" is dropped with the field, §9.3)
Weruh Project (GEMASTIK 2026) Keep — fold GEMASTIK into context
Tetani Project (Garuda Hacks 7) Keep if it runs — fold GH7 into context
Ngalangin Project (CV) Keep if it has evaluation numbers
MOOKS Project TBD against E7
BeeSports Project TBD against E7
LogiCheck Project TBD against E7
SaniSight Project TBD against E7
Implikasi Project TBD against E7
Jalur Mimpi (GH6) Experience Merge into the project built there, or cut
Rungkad (GH5) Experience Keep only as the "early work" retrospective anchor
Techcomfest, Compshere Experience Fold into context of the relevant build, else cut
Codeavour, Hishot, Color of Kindness, Studi Bandung Activity Move to About one-liner
Anything marked TBD that fails E7 does not go on the site. Cutting is the point.

Appendix E — Glossary
Term Meaning
Entry A single item of work with an MDX file
Case study The detail page at /work/[slug]
Context Competition/event metadata attached to an entry
Retrospective Honest self-critique on older work
Trajectory The one-screen growth strip on Home
E7 The entry-selection rule in §19
End of specification.
