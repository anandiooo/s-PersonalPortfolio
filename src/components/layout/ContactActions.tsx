import { site } from "@site";

/**
 * R8.10 — email and profiles, all from site.config.ts. (v4.2: the CV button is
 * removed at the owner's request; R14.1–R14.2 retire.)
 *
 * v4.0 (HIG):
 *   - Email is the site's conversion path, so it is a labelled button, filled
 *     with the accent where the page asks for it (`emphasis`, Hero and
 *     Contact) — buttons.md › Style: "use style … to visually distinguish the
 *     preferred choice"; buttons.md › Content: text when it communicates more
 *     clearly than an icon. Elsewhere (footer, 404) it stays outlined.
 *   - Hover strengthens a control (fills the surface, darkens the edge) instead
 *     of fading its label to the muted colour.
 *   - One icon language (icons.md › Best practices): outline glyphs at 1.5
 *     stroke, brand marks filled, all at 20px.
 *   - Every new-tab link says so in its accessible name.
 */

const ICON = "h-5 w-5 shrink-0";

function MailIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={ICON}
    >
      <rect x="2.75" y="4.75" width="18.5" height="14.5" rx="2" />
      <path d="m3.5 6.5 8.5 6 8.5-6" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={ICON}
    >
      <path
        fillRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
        clipRule="evenodd"
      />
    </svg>
  );
}

/** The "in" mark without its square, so it weighs the same as the others. */
function LinkedInIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={ICON}
    >
      <path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002ZM7 8.48H3V21h4V8.48Zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={ICON}
    >
      <path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.72 3.72 0 0 1-1.38-.9 3.72 3.72 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16ZM12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63a5.88 5.88 0 0 0-2.13 1.38A5.88 5.88 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.3.79.72 1.46 1.38 2.13a5.88 5.88 0 0 0 2.13 1.38c.76.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.88 5.88 0 0 0 2.13-1.38 5.88 5.88 0 0 0 1.38-2.13c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.88 5.88 0 0 0-1.38-2.13A5.88 5.88 0 0 0 19.86.63C19.1.33 18.22.13 16.95.07 15.67.01 15.26 0 12 0Zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.4-11.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88Z" />
    </svg>
  );
}

// §27 hover/focus CSS, 150ms ease-out (R27.1). `active:scale-[0.97]` is the
// press feedback. Tailwind v4's `scale-*` sets the `scale` property, so that is
// what is transitioned; the row around it does not reflow.
const BASE =
  "inline-flex h-11 items-center justify-center rounded-full border no-underline transition-[color,background-color,border-color,scale] duration-150 ease-out motion-safe:active:scale-[0.97]";
const QUIET = `${BASE} border-border text-text hover:border-text hover:bg-surface`;
const PILL = "gap-s-2 px-s-4 text-step-n1 font-medium";

/** `address` writes the address on the email button, for people whose email
    lives in a browser tab and not in an app that `mailto:` can open. */
export function ContactActions({ address }: { address?: boolean }) {
  const socials = [
    {
      href: site.socials.github,
      label: "GitHub",
      Icon: GitHubIcon,
      word: true,
    },
    {
      href: site.socials.linkedin,
      label: "LinkedIn",
      Icon: LinkedInIcon,
      word: true,
    },
    {
      href: site.socials.instagram,
      label: "Instagram",
      Icon: InstagramIcon,
      word: false,
    },
  ];

  return (
    <ul className="flex flex-wrap items-center gap-s-3">
      <li>
        <a
          href={`mailto:${site.email}`}
          className={`${BASE} ${PILL} bg-text border-text text-bg hover:bg-bg hover:text-text forced-colors:border-[ButtonText]`}
        >
          <MailIcon />
          {/* The label is trimmed to its cap height and baseline, so the
              visible letters (not the font's line box, which carries extra
              room above them) are what `items-center` centres. Browsers
              without `text-box` keep the old layout. */}
          <span className="[text-box:trim-both_cap_alphabetic]">
            {address ? site.email : site.contact.emailLabel}
          </span>
        </a>
      </li>
      {socials.map(({ href, label, Icon, word }) => (
        <li key={label}>
          <a
            href={href}
            aria-label={`${label} (opens in a new tab)`}
            target="_blank"
            rel="noopener noreferrer"
            className={`${QUIET} ${word ? PILL : "w-11"}`}
          >
            <Icon />
            {word ? <span>{label}</span> : null}
          </a>
        </li>
      ))}
    </ul>
  );
}
