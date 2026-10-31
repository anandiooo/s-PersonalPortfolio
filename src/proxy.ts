import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * The pause switch — SRS §7 / R36.2, docs/status.md.
 *
 * `SITE_MODE` is the single source of truth and has exactly two supported
 * values:
 *
 *   SITE_MODE=maintenance   every page route redirects to /maintenance
 *   SITE_MODE=normal        the site serves normally, and /maintenance
 *                           redirects back to / so the paused page cannot
 *                           outlive the pause
 *
 * Anything else — including the variable being unset — is `normal`. That is
 * deliberate rather than a missing default: an unset variable in a fresh clone
 * or a preview deployment must serve the site, not pause it. There is
 * deliberately no `SITE_MODE=null` value; the string "null" is not a mode, and
 * treating it as one would make a misconfigured dashboard look intentional.
 *
 * ---------------------------------------------------------------------------
 * WHY THIS IS A PROXY AND NOT A `redirects()` ENTRY IN next.config.ts
 *
 * It used to be `redirects()`, and that was the bug. `next.config.ts` is
 * evaluated once, at build time, and the result is baked into the build's
 * routes manifest. Two consequences:
 *
 *   - Switching the pause off required a rebuild, not just an environment
 *     change. On a deployment where the variable is edited in place, the site
 *     stayed paused because the redirect was already compiled in.
 *   - The other direction could not be expressed at all. `redirects()` is a
 *     static table, so "when NOT paused, send /maintenance home" has no entry
 *     to live in — which is why /maintenance stayed directly reachable with the
 *     site live.
 *
 * Proxy runs per request instead, and in Next 16 it defaults to the Node.js
 * runtime (v16.0.0). `SITE_MODE` is not `NEXT_PUBLIC_`, so it is never inlined
 * into a bundle: it is read from the real environment on every request, and a
 * change takes effect on the next request rather than the next deploy.
 *
 * For a purely static redirect the framework's own advice is to prefer
 * `redirects()` — this is the case it carves out, because the decision depends
 * on runtime state that a static table cannot see.
 * ---------------------------------------------------------------------------
 */

const MAINTENANCE_PATH = "/maintenance";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (process.env.SITE_MODE === "maintenance") {
    /**
     * The destination has to be let through, or this redirects to itself
     * forever. That single check is the whole loop guard: no other path is
     * exempt, so there is no second route that could disagree with this one.
     */
    if (pathname === MAINTENANCE_PATH) return NextResponse.next();

    // 307, never 308. A permanent redirect is cached indefinitely by browsers
    // and search engines, which would let the pause outlive being switched off.
    return NextResponse.redirect(new URL(MAINTENANCE_PATH, request.url));
  }

  /**
   * The inverse. While the site is live the pause page is not a destination —
   * it is a leftover — so it is sent home rather than left as a second, stale
   * copy of the site that nothing links to.
   */
  if (pathname === MAINTENANCE_PATH) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

/**
 * What the switch does NOT touch, and why each one is load-bearing:
 *
 *   _next/          the framework's own CSS, JS and optimised images. Without
 *                   this the paused site serves a maintenance page whose own
 *                   assets 404 — a blank screen where the status message
 *                   should be.
 *   og/             the generated social cards, so a link already pasted into
 *                   Slack or LinkedIn still previews properly.
 *   <anything       every file with an extension — /cv.pdf above all, because
 *    with a dot>    a recruiter holding that link should not be blocked by a
 *                   pause. This has to be spelled out: the matcher is tested
 *                   before the filesystem, so a static file is only served if
 *                   it is excluded here.
 *
 * The last clause is a character class rather than a list of extensions on
 * purpose. The pattern goes through path-to-regexp, and the documented shape
 * has exactly ONE level of nesting — `(?!…)` inside the outer group. A nested
 * group such as `.*\.(?:pdf|png)$` adds a second level, which risks parsing as
 * a literal string: the pattern then silently matches nothing and the pause
 * quietly does nothing at all. `[a-z0-9]+` covers every extension this site
 * serves and keeps the nesting identical to the documented shape.
 *
 * No route in §7 contains a dot, so this cannot swallow a real page.
 */
export const config = {
  matcher: "/((?!_next/|og/|apple-icon|.*\\.[a-z0-9]+$).*)",
};
