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
  // v4.8 — from the owner's About text.
  focus: "solving real-world problems through technology",

  // v5 — the hero's second line: what I do and how, in the owner's chosen
  // words. `role` and `focus` stay for the page description and JSON-LD.
  headline:
    "CS student at BINUS. I turn messy problems into working software, usually with a team.",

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
  // v4.8 — taken from the owner's About text.
  thesis:
    "I want to build things that don't just work, but actually help people.",

  // v4.5 — the lead line under the home Work heading (the section's takeaway).
  workIntro: "Things I've built, mostly because I was curious how they'd work.",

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
    headline: "Back soon!",
    message:
      "I'm giving this site a little refresh. The work hasn't gone anywhere, it's just tucked away for a moment.",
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
    "I'm a Computer Science student who loves solving real-world problems with technology, trying things out, and building with other people.",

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
    "I study Computer Science at BINUS, and I want to build things that don't just work, but actually help people.",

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
    note: "When I'm not building, I'm usually out taking photos, mostly while walking somewhere else. Just the place and the year, no gear talk.",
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
    headline: "Say hi, I'd love to hear from you.",
    body: "Whether it's an AI system, a product idea, or a problem you're stuck on, tell me what you're working on, or just say hello.",
    /** v4.0 — the primary action's visible label (buttons.md › Content). */
    emailLabel: "Email me",
  },

  /**
   * The home page as a story, in six chapters. `chapters` is the single
   * source for the order: the header nav, the "Chapter 0X" labels and the
   * page sequence all read from it. `bridge` is the line that closes a
   * chapter and leads into the next one.
   */
  story: {
    chapters: [
      { id: "home", nav: "Hello", title: "Hello" },
      { id: "about", nav: "About", title: "Where I'm coming from" },
      { id: "approach", nav: "Approach", title: "How I think" },
      { id: "work", nav: "Work", title: "What I've built" },
      { id: "contact", nav: "Contact", title: "What's next" },
    ],
    bridges: {
      about: "All of that shaped the way I approach problems.",
      approach: "That's the theory. Here's what it looks like in practice.",
      work: "And that brings us to now, and to you.",
    },
  },

  /** The block that ends every case study (v4.1). */
  caseStudyEnd: {
    heading: "What's next",
    links: "Project links",
    next: "Next project",
    cta: "Liked this one? I'm always happy to chat about it.",
  },

  /**
   * v4.9 — "How I work". Each item restates a point from the owner's About
   * text (content/about.mdx) in a few words, so a skimming reader gets the
   * shape of it before reaching the full paragraphs.
   */
  approach: {
    items: [
      {
        title: "Start from the problem",
        body: "Something that works isn't always solving the right problem, so I like to ask questions before I pick an approach.",
      },
      {
        title: "Learn by building",
        body: "I learn best on open-ended problems, where I get to try different ideas and turn theory into something real.",
      },
      {
        title: "Lead with clarity",
        body: "When I lead a team, I try to make things clear so everyone can chip in, instead of trying to solve everything myself.",
      },
      {
        title: "Work across disciplines",
        body: "I'm learning from design, business and marketing folks, so I can communicate better and see problems beyond the code.",
      },
    ],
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
