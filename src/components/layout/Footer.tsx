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

export function Footer() {
  // Evaluated at build time.
  const year = new Date().getFullYear();

  return (
    <footer className="border-border mt-s-32 border-t">
      <div className="mx-auto flex w-full max-w-[var(--page)] flex-col gap-s-4 px-s-6 py-s-12">
        <p className="text-text-muted px-s-2 font-mono text-step-n1 text-center">
          ©{year} {site.name}
        </p>
      </div>
    </footer>
  );
}
