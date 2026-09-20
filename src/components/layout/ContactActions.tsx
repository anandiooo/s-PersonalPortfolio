import { Button } from "@/components/ui/Button";
import { site } from "@site";

/**
 * Contact actions — SRS §8.3, R8.2, R8.10, R14.2 (amended v3.4).
 *
 * R8.2 — email and CV are rendered with button treatment, never as plain links.
 * R8.10 — the email is a real `mailto:`, never obfuscated (R32.5).
 * R8.11 — there is no contact form anywhere on this site, by design.
 *
 * v3.4 — the three actions are one group. Until now `Email` and `CV` were
 * buttons and `GitHub` was a plain text link that each call site hand-rolled,
 * so the hero's row and the contact section's row were two different objects
 * that happened to sit near each other. They are the same three destinations
 * every time, so they are one component with one arrangement.
 *
 * The group keeps its hierarchy rather than flattening into three equal pills.
 * §2.1 says the page exists to produce one action, and that action is the
 * email: it is the only filled control here, and `CV` and `GitHub` are
 * outlined beside it. Three identical buttons would have made the reader
 * choose between them instead of reading them.
 *
 * The icons are inline SVG, not a dependency. The project already carries its
 * own marks this way (the card's `+`, the archive's chevron), and three paths
 * do not justify an icon package that would ship a component runtime to draw
 * them. Each is `aria-hidden`: the label beside it already names the action, so
 * an announced icon would be a second name for the same thing.
 *
 * Server component: no state, no effects, no client JS (§25). The hover states
 * are CSS only, which is what keeps it that way.
 */

/** Mail — an envelope. The action is "write to me", not "here is a string". */
function MailIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4 shrink-0"
    >
      <rect x="2.5" y="4.5" width="15" height="11" rx="1.5" />
      <path d="m3 6 7 5 7-5" />
    </svg>
  );
}

/**
 * Download — R14.2's meaning made visible. The label "CV" says what the file
 * is; this says what will happen when it is pressed, which is the half a
 * recruiter actually needs before clicking.
 */
function DownloadIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4 shrink-0"
    >
      <path d="M10 3v9m0 0 3.5-3.5M10 12 6.5 8.5" />
      <path d="M3.5 14.5v1a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5v-1" />
    </svg>
  );
}

/**
 * The GitHub mark. A filled glyph rather than a stroked outline, because the
 * octocat has no meaningful outline form — drawing it as strokes produces
 * something that is recognisably *not* the mark.
 */
function GitHubIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-4 w-4 shrink-0"
    >
      <path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.9.6A12 12 0 0 0 12 .3" />
    </svg>
  );
}

/**
 * The trailing arrow for an off-site link. Marks the one action in the group
 * that leaves the site, so the reader is not surprised by a new tab.
 */
function ExternalIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-3.5 w-3.5 shrink-0 opacity-60 transition-opacity duration-200 ease-out group-hover/github:opacity-100"
    >
      <path d="M7.5 5.5h7v7" />
      <path d="M14.5 5.5 6 14" />
    </svg>
  );
}

export function ContactActions() {
  return (
    <ul className="flex flex-wrap items-center gap-s-3">
      <li>
        <Button href={`mailto:${site.email}`} variant="primary">
          <MailIcon />
          Email
        </Button>
      </li>
      <li>
        <Button
          href={site.cv}
          variant="secondary"
          // R14.2 — a sensible filename on the downloaded file.
          download={`${site.name}-CV.pdf`}
        >
          <DownloadIcon />
          CV
        </Button>
      </li>
      <li>
        {/*
          R32.3 — external links never leak the referrer or the opener. `Button`
          already sets those for an absolute href; this goes through it rather
          than hand-rolling the anchor, which is how the hero's third action
          drifted from the other two before v3.4.
        */}
        <Button
          href={site.socials.github}
          variant="secondary"
          className="group/github"
        >
          <GitHubIcon />
          GitHub
          <ExternalIcon />
        </Button>
      </li>
    </ul>
  );
}
