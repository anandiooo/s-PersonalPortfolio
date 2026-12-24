import { site } from "@site";

/**
 * Maintenance — the page a paused site redirects to.
 *
 * `/maintenance` is not in SRS §7's route list. It is an addition, flagged in
 * docs/status.md, and it exists for exactly one reason: while the site is being
 * reworked, a visitor should get a deliberate status page instead of a
 * half-finished one. It is reachable only while `SITE_MODE=maintenance` — and
 * only as the destination of that redirect, because the same switch sends a
 * direct visit home when the site is live. See `src/proxy.ts`.
 *
 * The copy lives in site.config.ts (R23.1), so pausing the site never requires
 * editing this file.
 *
 * A status page is a navigation failure of a different kind than the 404, so
 * this follows the 404's shape rather than inventing a second one: a status
 * eyebrow, a headline, and the message — said plainly, and no further.
 *
 * This file sits outside the `(site)` route group, so it renders with no header
 * and no footer. Both are deliberate and recorded in docs/status.md. A nav bar
 * would be a loop here: while the site is paused every link in it redirects
 * straight back to this page. `justify-center` then centres the block on the
 * screen, which is only meaningful because the chrome is gone and `flex-1` now
 * fills the viewport outright. The text stays left-aligned — this site never
 * centres text.
 *
 * The availability line and the email/CV buttons are gone, at your request,
 * while the site is paused — this page now carries the eyebrow, the headline and
 * the message, and nothing else. Worth being precise about why that is allowed:
 * nothing in §8 requires contact actions here. R8.10 is about the *form* of the
 * email link (a real `mailto:`, never obfuscated), not its presence on every
 * route; R14.2 is a SHOULD; and R15.1's "MUST include the email" is about the
 * 404, which still renders `ContactActions`. So this is a content decision, not
 * a deviation — but `scripts/audit-html.mjs` marks the route `contact: false`
 * rather than dropping the checks, so R8.10/R14.2 keep being asserted where they
 * are actually claimed instead of quietly over-claiming here. To restore: render
 * `ContactActions` and `site.availability` again, put `gap-s-12` back on `main`,
 * and flip that flag to `true`.
 */
export const metadata = {
  title: "Under maintenance",
  description: "The site is briefly offline while it is being reworked.",
  /**
   * R31.3 — a maintenance page must never be indexed. `follow` stays true even
   * though the page now links nowhere: it is the correct value for a transient
   * status page, and it keeps the decision from having to be revisited if
   * contact actions ever come back.
   */
  robots: { index: false, follow: true },
};

export default function Maintenance() {
  return (
    <main
      id="main"
      // v4.9 — page width and `py-page`, like every other route; it stays
      // centred on the screen because it has no chrome around it.
      className="mx-auto flex w-full max-w-[var(--page)] flex-1 flex-col justify-center px-s-6 py-page"
    >
      {/* §27 (v4.7) — the same CSS-only entrance as the hero. */}
      <div className="enter flex flex-col gap-s-4">
        <p className="text-text-muted font-mono text-step-n1 tracking-wide uppercase">
          Maintenance
        </p>
        <h1 className="text-step-4 font-semibold tracking-[-0.02em]">
          {site.maintenance.headline}
        </h1>
        <p className="text-text-muted max-w-[var(--measure)]">
          {site.maintenance.message}
        </p>
      </div>
    </main>
  );
}
