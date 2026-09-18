import withBundleAnalyzer from "@next/bundle-analyzer";
import type { NextConfig } from "next";

/**
 * Next.js configuration — SRS §22, §30, §36.
 *
 * NOTE ON `output: 'export'`
 * SRS §22 describes the stack as "static export of all routes", but enabling
 * `output: 'export'` would silently break three hard requirements:
 *
 *   - R7.3 / R36.4  redirects are unsupported in a static export, so renamed
 *                   slugs could never be 301'd.
 *   - R20.3         `next/image` loses the default (Vercel) loader, so work
 *                   covers would ship unoptimized.
 *   - R31.2 / §7    route handlers must be `force-static`, which constrains the
 *                   generated OG image route.
 *
 * Every route is still fully prerendered at build time (C3 / R7.1: no ISR, no
 * runtime fetch), which is what the requirement actually asks for. This is a
 * deliberate deviation from the §22 note and is flagged in the M0 report.
 *
 * NOTE ON THE MAINTENANCE SWITCH
 * `SITE_MODE=maintenance` redirects every page route to /maintenance (see
 * `redirects` below). It is an environment variable set in Vercel's Production
 * environment rather than a flag committed to the repo, and that is the whole
 * point: R36.2 reviews content on the preview, so a flag in the repo would pause
 * previews too and every PR would be reviewed against the maintenance page.
 * Routes stay statically generated (R7.1) — this is routing config that the
 * build reads, not a proxy running per request.
 */

/** The pause switch. See the note above, and docs/status.md. */
const MAINTENANCE = process.env.SITE_MODE === "maintenance";

const nextConfig: NextConfig = {
  reactStrictMode: true,

  images: {
    // R20.3 — work images go through the default loader (Vercel Hobby quota).
    // R20.6 — the photography gallery opts out per-image with `unoptimized`,
    // because the gallery would exhaust that quota (§30.3).
    formats: ["image/avif", "image/webp"],
  },

  async redirects() {
    // R7.3 / R36.4 — slugs are stable once published. A rename MUST add an
    // entry here in the same commit, e.g.
    //   { source: "/work/old-slug", destination: "/work/new-slug", permanent: true },
    //
    // v3.0 — the two routes the one-page restructure retired. `/work` and
    // `/about` are now sections of `/`, and an old inbound link has to land on
    // the section it used to render rather than the top of the page.
    //
    // The sources are exact strings, not `:path*` or `(.*)`, and that is
    // load-bearing: `public/work/<slug>/cover.webp` and
    // `public/about/placeholder-portrait.svg` are real files served under those
    // prefixes. A wildcard source would swallow every cover image on the site.
    // Exact sources leave the filesystem alone.
    //
    // 308 vs 307: `permanent: true` is deliberate here and is the opposite of
    // the maintenance switch below. These two routes are gone for good, so the
    // result is allowed to be cached indefinitely.
    const slugRedirects: {
      source: string;
      destination: string;
      permanent: boolean;
    }[] = [
      { source: "/work", destination: "/#work", permanent: true },
      { source: "/about", destination: "/#about", permanent: true },
    ];

    if (!MAINTENANCE) return slugRedirects;

    return [
      ...slugRedirects,
      {
        /**
         * Everything except the things a paused site still needs to serve:
         *
         *   maintenance$    the destination itself, or this loops forever
         *   _next/          the framework's own CSS, JS and optimised images
         *   og/             the generated social cards, so a link pasted into
         *                   Slack or LinkedIn still previews properly
         *   <anything       every file with an extension — /cv.pdf above all,
         *    with a dot>    because a recruiter holding that link should not be
         *                   blocked by a pause. Static files need this spelled
         *                   out: Next checks redirects BEFORE the filesystem.
         *
         * The last clause is a character class rather than a list of extensions
         * on purpose. `source` goes straight to path-to-regexp's `parse()`, and
         * the documented Next catch-all works because it has exactly ONE level
         * of nesting — `(?!…)` inside the outer group. A nested group such as
         * `.*\.(?:pdf|png)$` adds a second level, which risks parsing as a
         * literal string: the source then silently matches nothing and the
         * pause quietly does nothing at all. `[a-z0-9]+` covers every extension
         * we serve and keeps the nesting identical to the documented shape.
         *
         * No route in §7 contains a dot, so this cannot swallow a real page.
         *
         * This regex is still the fragile part of the feature — if it is wrong,
         * the paused site serves a maintenance page whose own CSS and JS 404.
         * The matrix in docs/status.md is not optional.
         */
        source: "/((?!maintenance$|_next/|og/|.*\\.[a-z0-9]+$).*)",
        destination: "/maintenance",
        /**
         * 307 — temporary and never cached. This MUST stay `false`: `true` is a
         * 308, which browsers and search engines cache indefinitely, and the
         * pause would outlive being switched off. Note this is the one redirect
         * in this file that is never `permanent` — slug renames above are.
         */
        permanent: false,
      },
    ];
  },
};

// R27.5 — the Framer Motion budget is verified with `pnpm analyze`, not by eye.
export default withBundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
})(nextConfig);
