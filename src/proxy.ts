import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * The pause switch. With `SITE_MODE=maintenance` every page leads to
 * /maintenance. With any other value, or none, the site is live and
 * /maintenance leads home.
 *
 * It is a proxy and not a redirect in next.config.ts, because that file is read
 * once, when the site is built. This reads the variable on every visit, so
 * pausing doesn't need a new build.
 */
const PAUSED = "/maintenance";

export function proxy(request: NextRequest) {
  const paused = process.env.SITE_MODE === "maintenance";
  const onPausedPage = request.nextUrl.pathname === PAUSED;
  if (paused === onPausedPage) return NextResponse.next();

  // 307, never 308: browsers keep a permanent redirect after the pause is over.
  return NextResponse.redirect(new URL(paused ? PAUSED : "/", request.url));
}

/**
 * The pause leaves alone the framework's own files, the share pictures and
 * every address with a dot in it (styles, images, sitemap.xml).
 *
 * Keep the pattern this flat. A second level of brackets can make it match
 * nothing, and then the pause does nothing either.
 */
export const config = {
  matcher: "/((?!_next/|og/|apple-icon|.*\\.[a-z0-9]+$).*)",
};
