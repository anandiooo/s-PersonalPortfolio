import type { MetadataRoute } from "next";

import { site } from "@site";

/**
 * robots.txt — SRS R31.3.
 *
 * Everything is crawlable: there is no private area, no staging route and no
 * API surface (C2 — no backend). The only job here is to point crawlers at the
 * sitemap.
 *
 * `/maintenance` is not an exception. It is public, it is absent from the
 * sitemap like `/404`, and it carries its own `noindex` — so it needs no rule
 * here, and adding one would only be a second place to keep in sync.
 *
 * R32.1 — no analytics, no tracking and no third-party scripts are loaded, so
 * there is nothing to declare or exclude.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
