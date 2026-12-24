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
  focus: "putting AI into apps people can use",

  // The first screen reads as one sentence: hello, name, headline, level.
  // The headline is from the owner's own About text.
  hello: "I’m",
  headline:
    "I love solving real-world problems with AI, trying things out, and building alongside other people.",
  level:
    "Computer Science student at BINUS University. Garuda Hacks 6.0 finalist.",

  /** Above the projects: what the highlighter means. */
  workNote: {
    before: "Some of these were team projects. ",
    marked: "This marks the part I did.",
    after: "",
  },

  /** Beside the About text. The owner's own words, shortened. */
  traits: [
    {
      label: "What I’m good at",
      text: "Talking through technical direction, breaking big problems into smaller ones, and making calls under pressure.",
    },
    {
      label: "What I’m still learning",
      text: "Delegating, keeping a team motivated, and helping everyone feel the project is theirs too.",
    },
    {
      label: "What I’m curious about",
      text: "Design, business and marketing, so I can look at problems from more than an engineer’s angle.",
    },
  ],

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
      "I’m giving this site a little refresh. The work hasn’t gone anywhere, it’s just tucked away for a moment.",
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
    headline: "Say hi, I’d love to hear from you.",
    body: "Whether it’s an AI system, a product idea, or a problem you’re stuck on, tell me what you’re working on, or just say hello.",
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
      { id: "work", nav: "Work", title: "Who I’ve built for" },
      { id: "about", nav: "About", title: "What I’m like to work with" },
      { id: "contact", nav: "Contact", title: "What’s next" },
    ],
  },

  /** The block that ends every case study (v4.1). */
  caseStudyEnd: {
    heading: "What’s next",
    links: "Project links",
    next: "Next project",
    cta: "Liked this one? I’m always happy to chat about it.",
  },

  // TODO(mock): real mailbox. Left as the RFC 2606 reserved domain rather than a
  // plausible-looking address, because a fake mailbox that reads as real is the
  // one placeholder that can actually cost someone something. This label is the
  // only placeholder string that still shows on the rendered page.
  // R32.5: rendered as a plain mailto:, never obfuscated.
  email: "anandhio123@gmail.com",

  /**
   * The portrait: the dot on the i in the owner's name. Square, 600px or wider,
   * face in the middle. Put it under `public/about/` and point this at it.
   *
   * TODO(mock): a `placeholder-` file shows in previews only. This one is the
   * picture on the owner's GitHub profile.
   */
  portrait: "/about/placeholder-cat.jpg",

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
  url: "https://anandhiovaristama.my.id",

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
