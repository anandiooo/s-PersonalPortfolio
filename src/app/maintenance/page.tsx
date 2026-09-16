import { ContactActions } from "@/components/layout/ContactActions";
import { site } from "@site";

/**
 * Maintenance — the page a paused site redirects to.
 *
 * `/maintenance` is not in SRS §7's route list. It is an addition, flagged in
 * docs/status.md, and it exists for exactly one reason: while the site is being
 * reworked, a visitor should get a deliberate status page instead of a
 * half-finished one. It is reachable only as the destination of the redirect
 * that `SITE_MODE=maintenance` installs — see `next.config.ts`.
 *
 * The copy lives in site.config.ts (R23.1), so pausing the site never requires
 * editing this file.
 *
 * A status page is a navigation failure of a different kind than the 404, so
 * this follows the 404's shape rather than inventing a second one: what
 * happened, said plainly, and the two things a visitor can still do.
 *
 * This file sits outside the `(site)` route group, so it renders with no header
 * and no footer. Both are deliberate and recorded in docs/status.md. A nav bar
 * would be a loop here: while the site is paused every link in it redirects
 * straight back to this page. `justify-center` then centres the block on the
 * screen, which is only meaningful because the chrome is gone and `flex-1` now
 * fills the viewport outright. The text stays left-aligned — this site never
 * centres text.
 */
export const metadata = {
  title: "Under maintenance",
  description: "The site is briefly offline while it is being reworked.",
  /**
   * R31.3 — a maintenance page must never be indexed. `follow` stays true so the
   * links out of it (the CV, the mailbox) are still credited.
   */
  robots: { index: false, follow: true },
};

export default function Maintenance() {
  return (
    <main
      id="main"
      className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-s-12 px-s-6 py-s-24"
    >
      <div className="flex flex-col gap-s-3">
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

      <div className="flex flex-col gap-s-6">
        {/*
          R8.12 — the availability line comes from its single source rather than
          being restated here, so a stale "open to internships" cannot survive on
          the one page a visitor sees while the site is down.
        */}
        <p className="text-text-muted">{site.availability}</p>
        <ContactActions />
      </div>
    </main>
  );
}
