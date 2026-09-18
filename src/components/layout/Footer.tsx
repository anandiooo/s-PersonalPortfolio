import { site } from "@site";

/**
 * Site footer — SRS §8.2, R8.8, R8.9.
 *
 * R8.9 is why this renders on every content route from a single place: it lives
 * in `(site)/layout.tsx` rather than in each page. It deliberately does NOT
 * render on the two status pages — `/maintenance` and the 404 — which sit
 * outside that group. See docs/status.md.
 *
 * Server component — no client JS (§25).
 */

type FooterLink = {
  href: string;
  label: string;
  /** R32.3 — external links never leak the referrer or the opener. */
  external?: boolean;
  /** R8.8 — the CV is a download, not a navigation. */
  download?: boolean;
};

export function Footer() {
  // Evaluated at build time. The CV changing triggers a rebuild (R14.3), so
  // this cannot silently drift.
  const year = new Date().getFullYear();

  const links: FooterLink[] = [
    // R8.10 — a real mailto:, never obfuscated.
    { href: `mailto:${site.email}`, label: "Email" },
    { href: site.socials.github, label: "GitHub", external: true },
    { href: site.socials.linkedin, label: "LinkedIn", external: true },
    { href: site.cv, label: "CV", download: true },
  ];

  return (
    <footer className="border-border mt-s-32 border-t">
      <div className="mx-auto flex w-full max-w-[var(--page)] flex-col gap-s-4 px-s-6 py-s-12 sm:flex-row sm:items-center sm:justify-between">
        <nav aria-label="Contact and profiles">
          <ul className="flex flex-wrap items-center gap-s-1">
            {links.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  {...(link.external
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  {...(link.download
                    ? { download: `${site.name}-CV.pdf` }
                    : {})}
                  // R28.7 — full 44×44 hit area. These are the last chance to
                  // convert on any page, so they should not be the hardest
                  // things on it to tap.
                  className="text-text-muted hover:text-text inline-flex min-h-11 min-w-11 items-center justify-center px-s-2 text-step-n1 no-underline transition-colors duration-200 ease-out"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <p className="text-text-muted px-s-2 font-mono text-step-n1">
          © {year} {site.name}
        </p>
      </div>
    </footer>
  );
}
