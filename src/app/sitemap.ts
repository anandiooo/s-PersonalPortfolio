import type { MetadataRoute } from "next";

import { getAllWork } from "@/lib/content";
import { site } from "@site";

/**
 * Sitemap — SRS R31.3.
 *
 * Generated from content, so a new entry appears here without anyone editing
 * this file (R21.1). Priority reflects §3's audience ranking rather than any
 * guess at search weighting: the case studies are what a recruiter is here for,
 * and §31 says explicitly not to over-invest in SEO.
 *
 * `/404` is deliberately absent — it is not a page to index.
 *
 * v3.0 — `/work` and `/about` were dropped. Both now 301 to an anchor on `/`, a
 * URL that is already the first entry below; listing them would advertise two
 * redirects as if they were destinations. The case-study entries stay exactly as
 * they were: R31.1's per-entry card is the reason this site has a sitemap at
 * all, and v3.0 deliberately left `/work/[slug]` a real route so those URLs keep
 * working.
 *
 * v3.4 — `/photography` goes the same way as the other two. It 301s to `/#about`
 * now that photography is a paragraph inside About, so the last entry here is
 * gone and the sitemap is `/` plus the case studies.
 *
 * v3.8 (SRS) — `/work` was to be restored as a route at priority 0.9, but
 * implementation retains the v3.0 redirect `/work` → `/#work`. The archive is the
 * `#work` section on `/`, not a separate route. Sitemap lists only `/` (1.0)
 * and `/work/[slug]` entries (0.8).
 */

function lastModified(startDate: string, endDate: string | null): string {
  return `${endDate ?? startDate}-01`;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const entries = getAllWork();

  return [
    {
      url: `${site.url}/`,
      changeFrequency: "monthly",
      priority: 1,
    },
    ...entries.map((entry) => ({
      url: `${site.url}/work/${entry.slug}`,
      lastModified: lastModified(entry.startDate, entry.endDate),
      changeFrequency: "yearly" as const,
      priority: 0.8,
    })),
  ];
}