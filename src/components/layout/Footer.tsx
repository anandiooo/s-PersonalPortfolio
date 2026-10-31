import { ContactActions } from "@/components/layout/ContactActions";
import { site } from "@site";

/**
 * Site footer — SRS §8.2, R8.8, R8.9, R8.10.
 *
 * Renders on every content route from `(site)/layout.tsx`, and deliberately not
 * on the two status pages (`/maintenance`, the 404). It carries the contact
 * actions so email and CV are one step away on `/work` and every case study,
 * not only on `/`.
 *
 * Server component — no client JS (§25). The year is fixed at build time.
 */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-border mt-s-32 border-t">
      <div className="mx-auto flex w-full max-w-[var(--page)] flex-col items-center gap-s-6 px-s-6 py-s-12">
        <ContactActions />
        <p className="text-text-muted px-s-2 text-center font-mono text-step-n1">
          © {year} {site.name}
        </p>
      </div>
    </footer>
  );
}
