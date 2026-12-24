/**
 * Every word about the owner that is not a project or the story. Projects are in
 * `content/work/`, the story is in `content/about.mdx`. Nothing personal is
 * written in a component.
 */
export const site = {
  name: "Anandhio Varistama",

  /** The browser tab and search results. Other pages add `| name` to their own. */
  title: "Anandhio Varistama | Portfolio",

  // Search results and share cards read `role` and `focus`. They say the same
  // thing as the first screen, which visitors read.
  role: "Computer Science student at BINUS University",
  focus: "building AI apps for real-world problems",

  // The first screen: hello, the name, this line, then the answers below it.
  hello: "I’m",
  headline: "I build AI apps for real-world problems.",
  facts: [
    {
      label: "Who I am",
      text: "A Computer Science student at BINUS University, and a Garuda Hacks 6.0 finalist.",
    },
    {
      label: "What I do",
      text: "I train AI models, then build the API and the app around them.",
    },
  ],
  /** The last answer. Its text comes from the projects still in progress. */
  nowLabel: "What I’m doing now",

  /**
   * The photo on the first screen. Square, 900px or wider, face in the middle.
   * Put it under `public/about/` and point this at it. A `placeholder-` file
   * shows in previews only.
   */
  portrait: "/about/placeholder-cat.jpg",

  /** The parts of the home page, in order. `nav` is the name in the header. */
  story: {
    chapters: [
      { id: "home", nav: "Hello", title: "Hello" },
      { id: "work", nav: "Projects", title: "My projects" },
      { id: "about", nav: "About", title: "About me" },
      { id: "contact", nav: "Contact", title: "Contact" },
    ],
  },

  /** Under "My projects". */
  projectsIntro:
    "AI apps I built, on my own or with a team. Each one has a mini version you can play with right here.",

  // About me.
  education: {
    institution: "BINUS University",
    programme: "Computer Science",
    graduation: "2028",
  },
  activitiesLabel: "Outside class",
  activities: [
    { name: "Codeavour 7.0", role: "Documentation team", year: "2026" },
    { name: "Hishot", role: "Documentation team", year: "2026" },
    { name: "Color of Kindness", role: "Volunteer", year: "2026" },
    { name: "Studi Bandung", role: "Organization activity", year: "2026" },
  ],

  // Contact. There is no line about being available: that goes stale.
  contact: {
    headline: "Say hi, I’d love to hear from you.",
    body: "Whether it’s an AI system, a product idea, or a problem you’re stuck on, tell me what you’re working on, or just say hello.",
    /** The email button on the first screen. */
    emailLabel: "Email me",
  },
  /** The line above the contact buttons on a project's page. */
  projectEnd: "Liked this one? I’m always happy to chat about it.",
  email: "anandhio123@gmail.com",
  socials: {
    github: "https://github.com/anandiooo",
    linkedin: "https://linkedin.com/in/anandhiovaristama",
    instagram: "https://instagram.com/anandio.o/",
  },

  /** The page behind a dead link. */
  notFound: {
    headline: "This page isn’t here.",
    message:
      "The link may be old, or I reinstalled one thing too many. My projects still work.",
    home: "Go to the home page",
    tellMe: "Did a link on this site bring you here? Please tell me.",
  },

  /** The only page a paused site shows. If it takes longer than a day, say so. */
  maintenance: {
    headline: "Back soon!",
    message:
      "I’m giving this site a little refresh. The work hasn’t gone anywhere, it’s just tucked away for a moment.",
  },

  /** Where the site lives, without a slash at the end. */
  url: "https://anandhiovaristama.my.id",
} as const;

export type Site = typeof site;
