import { site } from "@site";

/**
 * Site footer — SRS §8.2, R8.8, R8.9.
 *
 * Renders on every content route from `(site)/layout.tsx`, and deliberately not
 * on the two status pages (`/maintenance`, the 404).
 *
 * v4.3 — the contact actions are removed at the owner's request; the footer is
 * the copyright line only, centred.
 *
 * Server component — no client JS (§25). The year is fixed at build time.
 */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-border mt-s-32 border-t">
      <div className="mx-auto w-full max-w-[var(--page)] px-s-6 py-s-12">
        <p className="text-text-muted text-step-n1 text-center">
          © {year} {site.name}
        </p>
      </div>
    </footer>
  );
}
