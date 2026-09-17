Portfolio Website — Software Requirements Specification
Version: 2.0 (full build spec) Supersedes: v1.1, v1.2 Date: September 2026 Status: Approved for implementation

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
A statically generated marketing-quality website with six route types, a file-based content system, a curated photography section, and no backend.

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
M3 Lighthouse Performance (/, /work, /work/[slug]) ≥ 95 mobile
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
   Photography is adjacent, not equal. It has its own room and stays in it.
5. Non-Goals
   Being visually impressive at the expense of being scannable
   Documenting everything I have ever done
   Proving breadth of technologies
   Making the visitor scroll to learn what I do
   Matching Apple's visual style literally
   Shipping a blog with no posts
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
   / Home
   /work Archive (filterable)
   /work/[slug] Case study
   /photography Gallery
   /about About, activities, contact
   /cv.pdf Static file
   /404 Not found
   /sitemap.xml Generated
   /robots.txt Generated
   /og/[slug] Generated OG image (build time)
   Removed relative to earlier drafts: /projects, /experiences, /activities, /timeline, /writing.

ID Requirement
R7.1 All routes MUST be statically generated (generateStaticParams, no ISR, no runtime fetch).
R7.2 /work/[slug] MUST 404 for unknown slugs at build time, not runtime.
R7.3 Slugs MUST be stable once published; renames MUST add a redirect in next.config. 8. Global Elements
8.1 Header
[Name] Work Photography About [Email] [CV]
ID Requirement
R8.1 Header MUST be present on every route.
R8.2 Email and CV MUST be rendered as visually distinct actions (button treatment), not plain links.
R8.3 Email and CV MUST remain visible at 375px width (icon-only form permitted).
R8.4 Header MUST be sticky with a translucent/solid background after 64px of scroll.
R8.5 Nav order MUST place Photography after Work.
R8.6 Active route MUST be indicated (weight or underline, not colour alone).
R8.7 Header MUST NOT contain a hamburger menu on mobile for 3 links — render them inline.
8.2 Footer
ID Requirement
R8.8 Footer MUST contain: email (mailto:), GitHub, LinkedIn, CV, and copyright year.
R8.9 Footer MUST render on every route including 404.
8.3 Contact surfaces
Surface Required elements
Hero Email, CV, GitHub
Header Email, CV
Case study footer One-line CTA + email
Photography footer Email
About Email, LinkedIn, GitHub, availability
Site footer Email, socials, CV
ID Requirement
R8.10 Email MUST be a real mailto: link.
R8.11 A contact form MUST NOT be implemented (third-party dependency, failure mode, spam surface).
R8.12 Availability status MUST come from a single source in site.config.ts.
8.4 Configuration
All identity strings (name, email, socials, availability, hero copy) MUST live in site.config.ts. No hardcoded personal strings in components.

9. Home
   9.1 Structure
   HERO (contact + CV visible here)
   FEATURED WORK (exactly 3)
     └ ARCHIVE LINK (closes the work section)
   TRAJECTORY (one screen)
   SHORT ABOUT (one paragraph + portrait + text link to /photography)
   CONTACT
   AMENDED v2.2 (Sept 2026). The archive link was a block of its own between
   TRAJECTORY and SHORT ABOUT, which read as a heading-less sixth section: the
   reader met "All work" after a section it has nothing to do with. It is now
   the last row of FEATURED WORK, under that section's own ordinal. The four
   numbered sections also now sit in one wrapper at one uniform gap — the
   tighter grouping of the first two said TRAJECTORY was a subdivision of the
   work, which the 01–04 ordinals already deny (R26.2). The order and the
   number of sections are unchanged; only where the link sits and how far apart
   the sections are.
   9.2 Hero
   ID Requirement
   R9.1 Hero MUST contain, above the fold at 375×667: name; role + institution + technical focus; current build with link; availability; email button; CV button; GitHub link.
   R9.2 Hero copy MUST come from site.config.ts.
   R9.3 Hero MUST NOT contain a photograph, video, canvas, or animated background.
   R9.4 Hero text MUST NOT animate in on first paint (it is the LCP element).
   Reference copy — density is the requirement, wording is mine to finalise:

[NAME]

Computer Science undergraduate at BINUS University,
building AI systems and agents.

Currently building Chiro — a personal AI agent that turns
ideas into actions. →

Open to SWE / ML internships, 2027.

[ Email ] [ CV ] [ GitHub ]
Prohibited copy: "and things I find interesting", "passionate about", "aspiring", "turning coffee into code", and any sentence that would still be true if written by someone else.

9.3 Featured Work
ID Requirement
R9.5 Exactly 3 entries, selected by priority: 1..3. Build MUST fail if the count ≠ 3.
R9.6 Each card MUST show: title, one-line description, role, team size, duration, outcome line, and at least one of live/repo link.
R9.7 Technologies MUST render as secondary metadata, never as the card headline.
R9.8 Cards MUST be stacked vertically on mobile, not a horizontal scroller.
9.4 Trajectory
ID Requirement
R9.9 Trajectory MUST occupy one screen or less and MUST NOT be a separate route.
R9.10 Four stages with manually authored labels; each links to /work?year=YYYY.
R9.11 MUST NOT use scroll hijacking, pinning, or horizontal scroll capture.
2024 ————— 2025 ————— 2026 ————— NOW
Learning Building AI systems Independent
to build with teams & product systems
9.5 Short About
One paragraph, portrait photo, and one text line linking to photography: "I also shoot. →" — text only, no image preview.

10. Work Archive (/work)
    ID Requirement
    R10.1 Single page listing all entries, newest first.
    R10.2 Filter chips for year and type. State MUST be reflected in the URL query string.
    R10.3 Filtering MUST be client-side over pre-rendered items (no route change, no refetch).
    R10.4 Deep links (/work?year=2025&type=ai) MUST render correctly on first paint.
    R10.5 Empty filter result MUST show a message and a reset action.
    R10.6 Each row/card MUST show: title, one-liner, year, type, role, outcome (if present), cover thumbnail.
    R10.7 Entries MUST NOT be paginated in V1.
    AMENDED v2.2 (Sept 2026). The page now follows the same frame as every
    other content route (see §26.1): title and one sentence, then the list under
    a section heading of its own ("Everything"), then a contact section. The
    heading is new because the entries previously hung directly off the h1, so
    nothing said where the archive began (R29.2). The contact section is R10's
    addition to §9.1's CONTACT pattern; the route was the only content route
    with no way to make contact from the page. No requirement above changes.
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
    AMENDED v2.2 (Sept 2026). The frame is §11.1's order, unchanged; what changed
    is how it is spaced. The back link and hero form the opening block, and the
    blocks below them sit in one wrapper at one gap (--s-16) with no per-block
    margins, so the page has no `mt-*` at its top level. The opening's break is
    --s-48, three times the gap, which is what carries the hierarchy here — see
    §26.1.
12. Photography (/photography)
    Photography is a separate, self-contained section.

12.1 Containment rules
ID Requirement
R12.1 Photography MUST NOT appear above the fold on Home.
R12.2 No photographic hero, background, or section divider on /, /work, or /work/[slug].
R12.3 The About portrait is the only photograph permitted outside /photography.
R12.4 Home MUST link to photography with text only.
R12.5 Nav label MUST be the plain word "Photography".
12.2 Page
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
12.3 Data source
content/photography/gallery.json — one object per image (see §17.3). Adding a photo = drop file + add object.

13. About (/about)
    ID Requirement
    R13.1 200–350 words, first person, specific. Not a résumé restatement.
    R13.2 Portrait photo.
    R13.3 Activities render as one compact inline list, no cards, no links, no detail pages.
    R13.4 Contact block: email, LinkedIn, GitHub, availability.
    R13.5 Education (BINUS, CS, expected graduation) MUST appear as plain text.
AMENDED v2.2 (Sept 2026). Same page frame as every content route (see §26.1).
The page gains a lead line under the h1, from site.config.ts — /work and
/photography both opened with a title and one sentence, and /about opened with
the title alone, so it had no first paragraph and a differently shaped lead.
The line is not part of R13.1's 200–350 word body, which stays in
content/about.mdx and keeps its own length gate.
    Also: Codeavour (judge, 2025) · Hishot (committee, 2025) ·
    Color of Kindness (volunteer, 2024) · Studi Bandung (2024)
14. CV & Static Files
    ID Requirement
    R14.1 CV MUST be a static PDF at /cv.pdf, stable URL.
    R14.2 CV filename on download SHOULD be [Name]-CV.pdf via download attribute.
    R14.3 CV MUST be updated in the same commit as any availability change.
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

priority: 1 # 1-3 = homepage featured; null = archive only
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
R17.2 Build MUST fail on: missing title/slug/type/shortDescription/role/contribution; teamSize > 1 without contribution; duplicate slug; priority set on more than 3 entries; cover without coverAlt; context.event without context.eventNote; a cover path that does not exist on disk.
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
    │ │ ├── layout.tsx
    │ │ ├── page.tsx
    │ │ ├── work/
    │ │ │ ├── page.tsx
    │ │ │ └── [slug]/page.tsx
    │ │ ├── photography/page.tsx
    │ │ ├── about/page.tsx
    │ │ ├── not-found.tsx
    │ │ ├── sitemap.ts
    │ │ ├── robots.ts
    │ │ └── og/[slug]/route.tsx
    │ │
    │ ├── components/
    │ │ ├── layout/ Header, Footer, ContactActions
    │ │ ├── home/ Hero, FeaturedWork, Trajectory, ShortAbout
    │ │ ├── work/ WorkCard, FilterChips, CaseStudyHero,
    │ │ │ ContributionBlock, Retrospective,
    │ │ │ MetricGrid, RelatedWork
    │ │ ├── photo/ PhotoGrid, Lightbox
    │ │ ├── mdx/ MDXComponents, Figure, Callout, Prose
    │ │ └── ui/ Button, Chip, Badge, Reveal
    │ │
    │ ├── lib/
    │ │ ├── content.ts loaders
    │ │ ├── schema.ts Zod
    │ │ ├── dates.ts
    │ │ └── metadata.ts
    │ │
    │ ├── styles/globals.css
    │ └── types/
    │
    ├── site.config.ts
    └── next.config.ts
    R23.1 Personal strings MUST NOT appear anywhere under src/components/.

24. Content Layer
    24.1 API
    // src/lib/content.ts
    getAllWork(): WorkEntry[] // sorted desc by startDate, validated
    getWorkBySlug(slug: string): WorkEntry | null
    getFeaturedWork(): WorkEntry[] // priority 1..3, asc; throws if length !== 3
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
    Header Layout Yes (scroll state) Minimal; no menu library
    ContactActions Layout No Email + CV buttons
    ContactSection Layout No Wraps ContactActions; used by all 5 content routes
    Footer Layout No
    Hero Home No LCP element; no animation
    FeaturedWork Home No
    Trajectory Home No CSS only
    ShortAbout Home No
    WorkCard Work No Shared by home + archive
    FilterChips Work Yes URL-synced, ~2KB
    CaseStudyHero Work No
    ContributionBlock Work No Visually distinct
    MetricGrid Work No
    Retrospective Work No Distinct treatment
    RelatedWork Work No
    PhotoGrid Photo No
    Lightbox Photo Yes, lazy Dynamic import on first click
    Reveal UI Yes IntersectionObserver, ~1KB
    Button / Chip / Badge UI No
    R25.1 Total client components on / MUST be ≤ 3 (Header, Reveal, and one contingency).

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
   opening's 192px against their 64px. */
--s-40: 10rem; --s-48: 12rem;

--radius: 8px;
/* AMENDED v2.1 — capsule radius, for interactive targets only (buttons,
   chips, badges). Surfaces keep --radius. Rounding fingers-only is what keeps
   the page crisp while following the HIG convention for controls. */
--radius-pill: 999px;
--measure: 68ch;
}
ID Requirement
R26.1 Exactly one accent colour. Used for links and CTAs only.
R26.2 Hierarchy MUST be carried by type scale and spacing — not by cards, borders, and shadows.
R26.3 Maximum 2 font families.
R26.4 Fonts MUST be self-hosted via next/font with display: swap. No runtime Google Fonts request.
R26.5 Dark mode is OUT of V1 scope; tokens MUST be structured to allow it later.
R26.6 Where an entry has weak imagery (screenshots), reduce whitespace rather than inflating the layout around it.
26.2 Prohibited
Gradients, glassmorphism, neon, skill bars, technology-count sections, dashboard aesthetics, decorative animation, more than one accent colour.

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
    R27.5 Framer Motion MUST NOT appear in the / or /work bundles. Enforced by bundle analysis in CI.
    R27.6 Above-the-fold content MUST NOT animate in.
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
R28.8 No horizontal overflow at any width ≥ 320px. 29. Accessibility
Target: WCAG 2.1 AA.

ID Requirement
R29.1 Body text contrast ≥ 4.5:1; large text ≥ 3:1.
R29.2 Single h1 per page; heading levels never skip.
R29.3 All interactive elements keyboard reachable with a visible focus ring.
R29.4 Lightbox: focus trap, Esc closes, focus restored on close, aria-modal.
R29.5 Every image has meaningful alt; decorative images use alt="".
R29.6 Filter chips expose aria-pressed.
R29.7 Skip-to-content link as first focusable element.
R29.8 Full content available with JavaScript disabled, except the lightbox.
R29.9 Colour is never the sole carrier of meaning. 30. Performance Budgets
30.1 Budgets
Route JS (gzip) LCP (4G mobile) CLS Lighthouse Perf
/ < 120KB < 2.0s < 0.05 ≥ 95
/work < 120KB < 2.0s < 0.05 ≥ 95
/work/[slug] < 140KB < 2.5s < 0.05 ≥ 95
/photography < 160KB < 2.5s < 0.05 ≥ 90
30.2 Techniques
Static generation everywhere; server components by default; next/font self-hosted; explicit image dimensions; lazy-load below fold; dynamic import for the lightbox; no polyfills for evergreen browsers; no analytics script in V1.

30.3 Free-tier notes
Vercel Hobby image optimization is metered. The gallery will exhaust it — see R20.6.
Hosting: Vercel Hobby, free. Domain: *.vercel.app free; custom domain ~$10/yr, recommended.
OG images: next/og at build time, free.
Analytics: Cloudflare Web Analytics or Umami, free, optional. 31. SEO & Metadata
ID Requirement
R31.1 Every route generates <title>, description, canonical, OG, and Twitter card from frontmatter/config.
R31.2 OG images generated at build with next/og: title + one-liner + name.
R31.3 sitemap.xml and robots.txt generated from content.
R31.4 JSON-LD Person on / with name, jobTitle, alumniOf (BINUS), and sameAs socials.
R31.5 No manual per-page SEO configuration.
Priority note: the site's SEO job is to rank for my own name and to preview well when the link is pasted into Slack, LinkedIn, or email. Do not over-invest.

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

M4 — Home (2 days)
Header, Hero, FeaturedWork, Trajectory, ShortAbout, Contact, Footer. Exit: R9.1 verified at 375×667 on a real device; JS on / under budget.

M5 — Remaining content (4–6 days, the real work)
Write the other 4–6 case studies. Optimize covers. Apply the §19 editorial rules and the §20 entry-selection rule ruthlessly. Exit: 6–8 entries live, all passing Definition of Done (§34).

M6 — Photography (1.5 days)
Image pipeline, gallery.json, PhotoGrid, lazy Lightbox, containment rules verified. Exit: 15–25 images; lightbox keyboard + focus-trap tested; /photography under budget; zero photographs on / above the fold.

M7 — About & CV (0.5 day)
About copy, portrait, activities line, contact block, cv.pdf. Exit: CV downloads with the correct filename; availability string matches config in both places.

M8 — Polish (2 days)
Motion pass, OG images, sitemap, robots, JSON-LD, 404, a11y audit, Lighthouse on all routes, cross-browser, real-device check. Exit: launch checklist (§37) fully green.

M9 — Launch (0.5 day)
Domain, DNS, final deploy, link in LinkedIn/GitHub/CV.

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
    Availability string correct in hero, About, and CV
    All external links resolve (no dead demos)
    OG preview tested by pasting the link into LinkedIn, Slack, and WhatsApp
    Lighthouse ≥ 95 on /, /work, /work/[slug]; ≥ 90 on /photography
    Keyboard-only pass through every route including the lightbox
    prefers-reduced-motion verified
    No photograph above the fold on /
    Zero console errors
    Sitemap, robots, canonical URLs correct
    404 page reachable and useful
    Custom domain + HTTPS
    Link added to LinkedIn, GitHub profile, and CV
38. Maintenance
    Cadence Task
    Per project finished Add entry same week, while details are fresh
    Monthly Verify external links still resolve
    Quarterly Re-check featured 3; update availability; refresh CV
    Yearly Add retrospective annotations to the previous year's entries
    As needed pnpm update, Dependabot PRs
    R38.1 Stale availability is worse than none. If the status is no longer true, change it that week.

39. Risks

# Risk Severity Mitigation

1 Content debt — M5 never finishes; site ships with stubs High Cap at 6–8 entries; E7 selection rule; stubs never merge
2 Framer Motion inflates the home bundle Medium R27.5 + bundle analysis gate
3 Gallery exhausts Vercel image quota Medium R20.6 pre-optimization
4 Whitespace exposes weak screenshots Medium R26.6
5 Photography dilutes the engineering read Medium §12.1 containment rules
6 Hackathon monoculture reads as "unproven at sustained work" High Chiro documented over months with dated build notes in the case study
7 Indonesian credentials invisible to foreign recruiters Medium R16.1 eventNote
8 Perfectionism on design delays launch High Milestone exit criteria; ship at M9 and iterate
9 Dead demo links after free-tier services expire Medium Monthly link check; prefer video/GIF fallback over a broken demo 40. V2 Roadmap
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
  priority: 2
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
availability: "Open to SWE / ML internships, 2027.",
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
} as const;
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

    priority: z.number().int().min(1).max(3).nullable().optional(),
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
Additional cross-file checks in validate-content.ts: unique slugs, exactly three priority entries, cover file exists on disk.

Appendix D — Entry inventory & disposition
Apply rule E7 (§19). Target: 6–8 case studies.

Entry Current classification Proposed disposition
Chiro Project Keep — flagship, priority: 1, document over time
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
