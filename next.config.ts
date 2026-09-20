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
 * `SITE_MODE=maintenance` redirects every page route to /maintenance. That
 * switch is NOT here any more — it lives in `src/proxy.ts`, and the reason is
 * the one thing this file cannot do: `next.config.ts` is evaluated once at
 * build time, so a pause installed here needed a rebuild to switch off and
 * could not express its own inverse. The proxy reads the variable per request.
 * See that file for the full note.
 */

const nextConfig: NextConfig = {
  reactStrictMode: true,

  images: {
    // R20.3 — work images go through the default loader (Vercel Hobby quota).
    // R20.6 — the photographs opt out per-image with `unoptimized`. That was the
    // gallery's rule (§30.3: a full gallery would exhaust the quota); v3.4 cut it
    // down to three stills inside About, and three is not a quota risk, but the
    // rule stays because the reason was never the count — images carried by a
    // photography section at all are the ones §30.3 says not to spend quota on.
    formats: ["image/avif", "image/webp"],
  },

  async redirects() {
    // R7.3 / R36.4 — slugs are stable once published. A rename MUST add an
    // entry here in the same commit, e.g.
    //   { source: "/work/old-slug", destination: "/work/new-slug", permanent: true },
    //
    // v3.0 — the two routes the one-page restructure retired. `/about` is now a
    // section of `/`, and an old inbound link has to land on the section it used
    // to render rather than the top of the page.
    //
    // v3.4 — `/photography` is the third. It lands on `/#about` rather than the
    // top of the page for the same reason: the photographs are still there, as
    // a paragraph inside About, and this is where they moved to.
    //
    // v3.8 — `/work` is un-retired and its entry is gone again. The archive left
    // `/` for a route of its own (R10.1), so the redirect that used to point at
    // `/#work` would now shadow the very page it was forwarding to. Nothing else
    // moves: the case-study routes were never redirected and are still real.
    //
    // The sources are exact strings, not `:path*` or `(.*)`, and that is
    // load-bearing: `public/work/<slug>/cover.webp` and
    // `public/about/placeholder-portrait.svg` are real files served under those
    // prefixes. A wildcard source would swallow every cover image on the site.
    // Exact sources leave the filesystem alone.
    //
    // 308 vs 307: `permanent: true` is deliberate here. These two routes are
    // gone for good, so the result is allowed to be cached indefinitely. The
    // maintenance redirect in `src/proxy.ts` is the opposite — never permanent,
    // because a cached pause would outlive being switched off.
    //
    // Note the ordering: config `redirects` run BEFORE the proxy. That is fine
    // while the site is live, and while it is paused these two land on `/#about`,
    // which the proxy then forwards to /maintenance like any other page route.
    const slugRedirects: {
      source: string;
      destination: string;
      permanent: boolean;
    }[] = [
      { source: "/about", destination: "/#about", permanent: true },
      { source: "/photography", destination: "/#about", permanent: true },
    ];

    return slugRedirects;
  },
};

// R27.5 — the Framer Motion budget is verified with `pnpm analyze`, not by eye.
export default withBundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
})(nextConfig);
