Implementation Brief — AI Coding Agent
Use with: Claude Code, Cursor, or any agentic coding tool with file-system + terminal access. Attach alongside this file: portfolio-srs-v2.0.md (the full specification). Project: Personal portfolio website — Next.js, static, MDX-driven, no backend.

0. How to use this brief
   Put portfolio-srs-v2.0.md in the repo root (or paste it into context) before doing anything else.
   Read it in full. It is the source of truth. This brief tells you how to execute it, not what to build — if the two ever conflict, the SRS wins.
   Work through the milestones in Part V (§33) in order. Do not start a milestone until the previous one's exit criteria are met. Do not skip ahead to polish while content or structure is unresolved.
   After each milestone, stop and report: what you built, what you deviated from and why, what you need from me (real content, images, copy, credentials), and the exit-criteria checklist with pass/fail.
   Treat every R#.# and E# ID in the SRS as a literal acceptance test. When you finish a piece of work, check it against the IDs that apply to it before calling it done.
1. Your role
   You are implementing this end-to-end: scaffolding, content layer, components, styling, motion, accessibility, performance, and deployment config. I will supply real copy, real project details, and real photographs incrementally — you should never block on missing real content. Where content is missing, generate clearly-marked placeholder content (see §5) so the build and layout can be verified, and flag exactly what needs to be swapped in.

You are not designing the product. The product decisions are already made in the SRS. Your job is correct, clean, maintainable implementation of those decisions — not reinterpreting them. If something in the SRS seems wrong or under-specified, say so explicitly in your milestone report and propose a specific resolution, but don't silently substitute your own judgment for a spec requirement.

2. Non-negotiable constraints (condensed from the SRS — see it for full detail)
   Static only. Every route statically generated. No API routes that serve app data, no database, no auth, no CMS.
   Content is file-based. MDX in content/work/, JSON in content/photography/gallery.json. Publishing a new entry must never require touching a .tsx file (R21.1, R23.1).
   Zod validation at build time, per Appendix C. A malformed entry must fail the build with a clear error (file, field, reason) — not fail silently or render broken.
   Free tier only. No paid services. Vercel Hobby + GitHub. Flag anything that would exceed a free-tier limit rather than just implementing it (see SRS §30.3, §20).
   Performance budgets are real constraints, not aspirations — §30.1 table. If a decision would blow a budget (e.g., an unbudgeted client component, an unoptimized image), don't make it silently; flag it.
   Motion is restricted — CSS for reveal/hover, Framer Motion only for shared-layout transitions, and it must not end up in the / bundle (R27.5). Verify this with bundle analysis before reporting a milestone done, not after.
   Photography is contained — no photo above the fold on /, and no photo on /, /work, or /work/[slug] except the one portrait the hero carries; the only other photographs on / are the three inert stills inside the About subsection (§12.1, amended v3.4 — there is no longer a /photography route). This is a correctness requirement, not a style note — treat a violation of it as a bug.
   No contact form. mailto: only (R8.11).
3. Execution order
   Follow SRS §33 milestones in order — the list runs M0–M16 now, and the milestones above M9 are the amendments' own (v3.0 through v3.8), each placed after its predecessors because it revises them rather than following them. Summary of what "done" means at each gate — full detail is in the SRS, do not abbreviate the actual work based on this summary:

Milestone You build You stop when
M0 Scaffold, tokens, config, deploy pipeline Blank styled page live on a Vercel URL
M1 Two real case studies written in MDX first, then schema.ts + content.ts built against them A deliberate schema violation fails the build with a useful message
M2 /work/[slug] route and all its sub-components Both M1 entries render fully; Lighthouse ≥ 95; a11y pass
M3 /work archive + filters Deep-linked filter state (?year=2025&type=ai) renders correctly on first load
M4 Home: Header, Hero, FeaturedWork, Trajectory, ShortAbout, Footer Hero + contact fit above the fold at 375×667; / JS under 120KB gzipped
M5 Remaining 4–6 case studies 6–8 entries total, each passing SRS §34 Definition of Done
M6 Photography pipeline + gallery + lightbox 15–25 images; keyboard/focus-trap verified; zero photos above the fold on /
M7 About page + CV CV downloads with correct filename; availability string matches in both places
M8 Motion pass, SEO, OG images, 404, full a11y + performance audit SRS §37 launch checklist fully green
M9 Domain + launch Live on custom domain, links updated

This table is the summary M0–M9 shipped with, and the SRS has moved under it since. Read the SRS's own §33 for the current milestone list, which now also carries M10–M16 — one per amendment, each revising its predecessors rather than following them. Five rows here are stale in ways that would mislead an agent that trusted them over the SRS:

- M3 and M4 predate v3.0. There is no separate `ShortAbout`; the about body is a section of `/`, and `/work/[slug]` is a page *and* a modal. This was already true before this brief was last revised. (v3.8: `/work` is a route again, but as the *archive*, not as the section the table's M3 row describes — see the next bullet.)
- M3 and M4 also predate v3.5, v3.6, v3.7 and v3.8, and those four passes happened in four days over the same section, each reversing part of the one before. Read the SRS for the current state; in short: `/` opens on **three** tiles — the three newest by `startDate` — and one "View all work" link, and the complete archive is a route at `/work` that renders as a dialog when reached from `/` and as a full page otherwise. `featured`/`priority` no longer exists as a frontmatter field; it was retired in v3.8 with the pin it drove. The numbered sections are `01` Work, `02` Trajectory, `03` About, `04` Contact. If you find yourself reading about a `<details>`, a disclosure, a six-entry preview, an appended nine, or a collapsing preview, you are reading a v3.5–v3.7 block that a later pass superseded — those are kept as the record of what was true when they were written, not as instructions.
- M6 predates v3.4. There is no gallery route and no lightbox: photography is a three-image subsection inside About, and the exit criterion is now "zero photographs above the fold on /, and at most three in the subsection" rather than a count of 15–25 images.
- M7 predates v3.4 for the same reason — the availability string no longer exists, so only the CV half of its exit criterion survives.
Important on M1: do not build content.ts/schema.ts speculatively before the two case studies exist. Write the MDX first, even with placeholder prose, so the schema is derived from real shape rather than guessed.

4. Coding standards
   TypeScript strict: true. No any in src/. If you're tempted to reach for any, that's a signal the content/type model needs a fix, not a workaround.
   Server components by default. A component only becomes a client component if it needs state, effects, or a browser API — and if you make one, name it in your milestone report against the client-component budget in SRS §25/R25.1.
   No component reads personal strings (name, email, copy) directly — everything identity-related comes from site.config.ts (R23.1, §8.4).
   Commit in small, reviewable units aligned to the milestone's sub-parts, not one giant commit per milestone. Use conventional commit messages (feat:, fix:, content:, chore:).
   Every PR/commit that touches content/ must pass pnpm validate before you consider it done.
   Don't add a dependency that isn't already named in SRS §22 without flagging it first and explaining what it replaces or adds.
5. Handling missing real content
   You will not have my actual project details, photographs, or final copy at the start. Handle it like this, don't stall:

Case study bodies: write structurally correct placeholder content following the correct framework for the type (SRS §18), clearly marked, e.g. an HTML comment <!-- PLACEHOLDER: replace with real project detail --> at the top of the body. The frontmatter fields (role, contribution, outcome) should still be filled with plausible placeholder values so the schema and layout can be fully exercised.
Images: generate or source neutral placeholder images at the exact required dimensions (cover: 1600×1000, photography: 2000px long edge) so layout, next/image sizing, and the optimization pipeline can be verified end to end. Mark them obviously (a filename prefix like placeholder- is enough) so they're impossible to accidentally ship.
Hero/About copy: use the reference copy given in the SRS almost verbatim, clearly marked as draft, rather than inventing new copy — the SRS reference copy already meets the density requirement (R9.1, prohibited-phrases list).
site.config.ts values (email, socials, CV): use obvious placeholders (hello@example.com, [NAME]) and list every one that needs a real value in your milestone report. Do not invent a fake email domain that looks real. (v3.4: `availability` is no longer one of them — the field was removed from the site, and the SRS retires R8.12 and R38.1 with it.)
Never let a missing real asset block a milestone. Flag it, placeholder it, move on.

6. Validation before reporting a milestone done
   Run through this every time, not just at M8:

pnpm typecheck — clean.
pnpm validate (content schema) — clean, and confirm it actually fails on a deliberately broken entry (test this once at M1, don't need to repeat every time).
pnpm build — succeeds, static export confirmed for all routes.
Bundle check on any route you touched — no unexpected client components, no Framer Motion outside where R27.5 permits it.
Manual check at 375px width for anything homepage/hero/nav related — this is where most of the hard requirements live (R9.1, R28.1, R28.2).
Keyboard-only pass on anything interactive you built (filters, the case-study modal).
Only then write your milestone report. 7. Milestone report format
At the end of each milestone, report in this shape:

## Milestone [N] — [name]

**Built:**

- ...

**Exit criteria (SRS §33):**

- [x] criterion — how verified
- [ ] criterion — blocked because \_\_\_

**Deviations from spec (if any):**

- What, why, and what I'd recommend

**Needs from you:**

- Real content / images / config values required to replace placeholders

**Flags:**

- Anything that risks a budget, a free-tier limit, or a requirement in the SRS
  Do not proceed to the next milestone in the same turn unless I confirm — treat the report as a checkpoint, not a formality.

8. First action
   Confirm you have read portfolio-srs-v2.0.md in full, then begin M0. Report using the format in §7 when it's done.
