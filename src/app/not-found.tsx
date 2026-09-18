import Link from "next/link";

import { ContactActions } from "@/components/layout/ContactActions";

/**
 * 404 — SRS §7.
 *
 * A 404 is a navigation failure, so this page is a navigation aid: it says what
 * happened in one line and offers the routes that actually exist.
 *
 * No header and no footer: this file sits outside the `(site)` route group, so
 * it renders bare — the same treatment as `/maintenance`. R8.9 is knowingly not
 * met here; the deviation is recorded in docs/status.md. It stays a usable
 * navigation aid regardless, because the route list and the contact actions
 * below are self-sufficient.
 */
export const metadata = {
  title: "Not found",
  description: "That page does not exist.",
  // A 404 has no canonical URL and must never be indexed (R31.3).
  robots: { index: false, follow: true },
};

/**
 * R15.1 — the routes offered here are fixed by the requirement: Home, Work, and
 * the email. Photography and About are included because a 404 is a navigation
 * failure and the cheapest fix is showing every real destination at once.
 *
 * v3.0 — Work and About are sections of `/` now, so those two entries are
 * anchors. They are the only ones the site still has a distinct destination for:
 * the archive and the about section are both on `/`, while `/photography`
 * remains a route of its own.
 */
const ROUTES = [
  { href: "/", label: "Home", note: "Who I am, and what I am building now" },
  { href: "/#archive", label: "Work", note: "Every project, newest first" },
  { href: "/photography", label: "Photography", note: "Where I shoot" },
  { href: "/#about", label: "About", note: "Background, activities, contact" },
] as const;

export default function NotFound() {
  return (
    <main
      id="main"
      className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-s-12 px-s-6 py-s-24"
    >
      <div className="flex flex-col gap-s-3">
        <p className="text-text-muted font-mono text-step-n1 tracking-wide uppercase">
          404
        </p>
        <h1 className="text-step-4 font-semibold tracking-[-0.02em]">
          That page does not exist.
        </h1>
        <p className="text-text-muted max-w-[var(--measure)]">
          The link may be old, or I may have renamed something. Nothing here is
          behind a login — if it existed, this is where it would be.
        </p>
      </div>

      <nav aria-label="Site sections">
        <ul className="border-border flex flex-col border-t">
          {ROUTES.map((route) => (
            <li key={route.href} className="border-border border-b">
              <Link
                href={route.href}
                className="hover:text-accent flex flex-wrap items-baseline justify-between gap-s-2 py-s-6 no-underline transition-colors duration-200 ease-out"
              >
                <span className="text-step-1 font-medium">{route.label}</span>
                <span className="text-text-muted text-step-n1">
                  {route.note}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex flex-col gap-s-6">
        <p className="text-text-muted">
          Or just get in touch — I would rather hear about a broken link than
          have you give up on it.
        </p>
        <ContactActions />
      </div>
    </main>
  );
}
