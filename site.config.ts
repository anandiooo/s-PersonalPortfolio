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
    graduation: "2027",
  },

  // SRS §9.2 — hero line 2. `href` must resolve to a real case study (M2).
  currentBuild: {
    text: "Currently building Chiro — a personal AI agent that turns ideas into actions.",
    href: "/work/chiro",
  },

  // SRS R8.12 / R38.1 — single source for availability. Stale is worse than none.
  // R14.3: any change here MUST ship in the same commit as the CV update.
  availability: "Open to SWE / ML internships, 2027.",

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

  // TODO(mock): real mailbox. Left as the RFC 2606 reserved domain rather than a
  // plausible-looking address, because a fake mailbox that reads as real is the
  // one placeholder that can actually cost someone something. This label is the
  // only placeholder string that still shows on the rendered page.
  // R32.5: rendered as a plain mailto:, never obfuscated.
  email: "hello@example.com",

  /** Static file at public/cv.pdf (R14.1). */
  cv: "/cv.pdf",

  // TODO(mock): profile URLs. Used in hero, footer, About, and JSON-LD sameAs
  // (R31.4). Left pointing at the bare origin on purpose: these render as the
  // text labels "GitHub" and "LinkedIn", so the preview looks finished without
  // pointing a live link at a stranger's profile.
  socials: {
    github: "https://github.com/",
    linkedin: "https://linkedin.com/in/",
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
