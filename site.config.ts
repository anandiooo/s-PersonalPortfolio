/**
 * site.config.ts — single source of truth for every identity string.
 *
 * SRS §8.4 / R8.12 / R23.1: no personal string may be hardcoded in a component.
 * Components import from here; nothing under src/components/ may inline copy.
 *
 * ⚠ MOCK VALUES — this file is currently filled with preview data so every page
 * renders as the finished product. The values marked TODO(mock) are invented and
 * MUST be replaced before launch (SRS §37 launch checklist).
 *
 * Deliberately kept as obvious non-real values where a URL or mailbox is
 * involved: `example.com` is reserved by RFC 2606 and cannot belong to anyone.
 * Those render as link *labels*, so they do not affect how the site looks — the
 * only one that shows on screen is `email`.
 */
export const site = {
  // TODO(mock): legal/preferred display name. Taken from the repository name, so
  // it is the intended subject rather than an invention — confirm the spelling.
  name: "Anandhio Varistama",

  /**
   * R31.1 — the document <title> for `/`, and the fallback for any route that
   * sets no title of its own.
   *
   * Written out rather than composed in the layout from `name`, so there is one
   * place to read the site's full title instead of an expression to reassemble.
   *
   * There is deliberately no `template` beside it: a page that sets a title now
   * uses that title alone, so `/work` reads "Work" rather than "Work | <name>".
   * That is the point of dropping it, but it is worth knowing the site name no
   * longer follows a subpage into the tab — if it should, this becomes
   * `{ default, template }` again and the layout goes back to reading both.
   *
   * Beyond Appendix B, which lists no key for it. It lives here rather than in
   * `src/app/layout.tsx` because §8.4 keeps identity strings out of the
   * components and R31.1 wants titles generated from config.
   */
  title: "Anandhio Varistama | Portfolio",

  // SRS §9.2 — hero line 1. Reference copy, final wording is the author's.
  role: "Computer Science undergraduate at BINUS University",
  focus: "building AI systems and agents",

  // SRS R13.5 — rendered as plain text on /about. Kept here rather than typed
  // into the page because §8.4 forbids personal strings in components.
  // TODO(mock): confirm the programme name and the expected graduation year.
  education: {
    institution: "BINUS University",
    programme: "Computer Science",
    graduation: "2028",
  },

  // v4.2 — the hero's "Currently building" line is removed at the owner's
  // request; the hero is name, role and the contact actions.

  // v4.5 — the hero thesis (visual-storytelling: lead with insight, not topic).
  // Rendered muted under the role line.
  thesis:
    "I build small systems to answer questions I couldn't answer by reading — and kill the ones that don't hold up.",

  // v4.5 — the lead line under the home Work heading (the section's takeaway).
  workIntro: "Systems I built to answer a question I couldn't answer by reading.",

  /**
   * v3.4 — the availability line ("Open to SWE / ML internships, 2027.") is gone,
   * at your request, from all four places it rendered.
   *
   * R8.12 and R38.1 existed to keep `availability` honest: one source, so the
   * hero, the About block, the JSON-LD and the CV could not disagree, and a
   * reminder to update it when it went stale. With the field removed there is
   * nothing left to disagree, so R8.12 is retired rather than quietly unmet.
   * R14.3 ("CV ships in the same commit as any availability change") keeps its
   * force for the CV itself.
   *
   * It is deliberately NOT replaced by a softer status line. §9.2's prohibition
   * is on sentences that would still be true written by someone else, and
   * "open to opportunities" is exactly that. §9.2 of the spec now reads: the
   * hero states who you are and what you are building; it makes no claim about
   * being available.
   */

  /**
   * The /maintenance route's copy.
   *
   * `/maintenance` is not in SRS §7's route list — it is an addition, flagged in
   * docs/status.md alongside the /og/[...slug] deviation. It renders when
   * `SITE_MODE=maintenance` is set in Production, so the wording is here rather
   * than in the page: changing what a paused site says must not mean editing a
   * .tsx (R21.1's spirit, and R23.1 keeps the copy out of the component).
   *
   * §9.2's prohibited-copy rule applies here too — no "passionate about", no
   * sentence that would still be true if written by someone else.
   */
  // TODO(mock): the author's own wording. Keep the promise accurate: if the
  // pause will outlast a day, say so rather than saying "shortly".
  maintenance: {
    headline: "Back shortly.",
    message:
      "I am reworking this site. The work itself has not gone anywhere — it is simply not on display at the moment.",
  },

  // SRS §9.5 — the homepage Short About paragraph. Beyond Appendix B, which
  // lists no key for it; added here rather than inlined in the component,
  // because §8.4 forbids personal strings outside this file.
  // TODO(mock): preview copy, 80 words. Replace with the author's own.
  //
  // The Weruh clause used to read "a warehouse safety system that reached the
  // GEMASTIK finals". The case study for it now records no placement, so the two
  // contradicted each other on the same site — and the case study is the page
  // with the evidence on it. Reworded to claim only what the entry supports.
  // If Weruh did place, restore the stronger sentence here *and* set
  // `context.placement` in content/work/weruh.mdx, so the pages agree again.
  shortAbout:
    "I am a Computer Science undergraduate at BINUS, and I build AI systems end to end — data, model, interface, deployment. Chiro, my current project, is a personal agent I use every day; Weruh is a warehouse safety system I built for GEMASTIK. I am most useful on problems where the hard part is not the model but deciding what to measure. I shoot photographs when I am not building, and I would rather work on something unglamorous that ships.",

  // SRS §13 — the /about lead line, under the h1. Added in v2.2 of the page
  // frame: /work and /photography both open with a title and one sentence, and
  // /about opened with the title alone, so the page had no first paragraph to
  // read and its lead block was shaped differently from every other route's.
  // Outside Appendix B, like `shortAbout` and `title`, and here for the same
  // reason: §8.4 forbids personal strings in the components.
  // TODO(mock): preview copy. Replace with the author's own, and keep §9.2's
  // prohibited-copy rule — no "passionate about", nothing a stranger could have
  // written about themselves.
  aboutLead:
    "I study Computer Science at BINUS and build AI systems end to end. This page holds the parts of that which do not fit into one paragraph.",

  /**
   * v3.4 — photography, as a small personal detail inside About rather than a
   * second route.
   *
   * §12 made photography a destination; the request was to make it a human
   * detail. The heading is the section's own voice — "A little more about me" —
   * rather than the word "Photography", because the subject is the person and
   * the photographs are the evidence, not the other way round.
   *
   * The note is the old `/photography` lead line, kept almost intact: it already
   * said what the gallery was ("photographs, mostly taken while walking
   * somewhere else") and it already refused captions (R12.9), which is exactly
   * the register this needs. It is one sentence shorter, because the page no
   * longer has a gallery to introduce.
   */
  photography: {
    heading: "A little more about me",
    note: "I shoot photographs when I am not building — mostly while walking somewhere else. Location and year only, no gear lists.",
  },

  /**
   * v3.4 — the contact section's copy, replacing a heading and a note that said
   * only that contact was possible.
   *
   * §9.2's prohibition applies here as much as to the hero: "Let's work
   * together" and "feel free to reach out" are sentences anyone could have
   * written. `headline` reuses "ships" from `shortAbout` on purpose — it is the
   * one claim the rest of this site spends its space earning, and the last
   * section is where it should land.
   *
   * `body` says what to write about rather than that writing is welcome. It is
   * not an availability statement in the R8.12 sense: it claims no status and
   * carries no date, so it cannot go stale the way the removed line could.
   */
  contact: {
    headline: "Let's build something that ships.",
    body: "Whether it is an AI system, a product idea, or a problem that needs measuring — tell me what you are working on.",
    /** v4.0 — the primary action's visible label (buttons.md › Content). */
    emailLabel: "Email me",
  },

  /** The block that ends every case study (v4.1). */
  caseStudyEnd: {
    heading: "What next",
    links: "Project links",
    next: "Next project",
    cta: "Want something like this built? Tell me what you are working on.",
  },

  /** `/work` — page metadata, its OG card and its h1 (§10). */
  workArchive: {
    title: "All work",
    description:
      "Every project, newest first — filterable by year and type.",
    filterYear: "Year",
    filterType: "Type",
    allYears: "All years",
    allTypes: "All types",
    empty: "No projects match these filters.",
    clear: "Clear filters",
    /** Link from the home Work section to `/work`. */
    homeLink: "Filter all work by year and type",
  },

  // TODO(mock): real mailbox. Left as the RFC 2606 reserved domain rather than a
  // plausible-looking address, because a fake mailbox that reads as real is the
  // one placeholder that can actually cost someone something. This label is the
  // only placeholder string that still shows on the rendered page.
  // R32.5: rendered as a plain mailto:, never obfuscated.
  email: "anandhio123@gmail.com",

  /**
   * v3.4 — the portrait, now the hero's one image rather than About's.
   *
   * Here rather than as a literal in `Hero.tsx` for the reason R23.1 gives: the
   * photograph of the person the site is about is identity content, and swapping
   * the placeholder for the real photograph should be an edit to this file and
   * nothing else. A `.tsx` is the wrong place for it, and the hero is now the
   * most visible place on the site for it to be wrong.
   *
   * TODO(mock): a generated placeholder. Drop the real portrait anywhere under
   * `public/` and point this at it — 4:5, at least 1200px wide, and keep the
   * `placeholder-` prefix out of the filename, which is what `isPlaceholderSrc`
   * keys on to decide whether to skip the image optimizer (§30.3).
   */
  portrait: "/about/placeholder-portrait.svg",

  // TODO(mock): profile URLs. Used in hero, footer, About, and JSON-LD sameAs
  // (R31.4). Left pointing at the bare origin on purpose: these render as the
  // text labels "GitHub" and "LinkedIn", so the preview looks finished without
  // pointing a live link at a stranger's profile.
  socials: {
    github: "https://github.com/anandiooo",
    linkedin: "https://linkedin.com/in/anandhiovaristama",
    instagram: "https://instagram.com/anandio.o/",
  },

  // TODO(mock): production origin. Required as `metadataBase` so OG/canonical
  // URLs are absolute (R31.1). No trailing slash. Invisible on the page.
  url: "https://example.com",

  /**
   * SRS §9.4 / R9.10 — the Trajectory strip.
   * Four stages, manually authored. `year` drives the /work?year=YYYY deep link,
   * so it must match the `startDate` year of the entries it is meant to surface.
   */
  trajectory: [
    { year: "2024", label: "Learning to build" },
    { year: "2025", label: "Building with teams" },
    { year: "2026", label: "AI systems & product" },
    { year: "NOW", label: "Independent systems" },
  ],

  /**
   * SRS §13.3 / R13.3 — activities render as one compact inline list on /about.
   * They are deliberately NOT entries and have no detail pages.
   */
  activities: [
    "Codeavour 7.0 (documentation team, 2026)",
    "Hishot (documentation team, 2026)",
    "Color of Kindness (volunteer, 2026)",
    "Studi Bandung (organization activity, 2026)",
  ],
} as const;

export type Site = typeof site;
