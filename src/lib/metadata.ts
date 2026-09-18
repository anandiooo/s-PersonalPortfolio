import type { Metadata } from "next";

import { site } from "@site";

/**
 * Metadata builder — SRS §31.
 *
 * R31.1 — every route generates title, description, canonical, OG and Twitter
 * card from frontmatter/config.
 * R31.5 — no manual per-page SEO configuration: routes call this, they do not
 * hand-write metadata objects.
 *
 * Priority note (§31): this site's SEO job is to rank for one name and to
 * preview well when a link is pasted into Slack, LinkedIn or email. The OG image
 * is the part that matters; the rest is table stakes.
 */

const DEFAULT_OG_SIZE = { width: 1200, height: 630 };

/**
 * R31.1 / R31.5 — the canonical title and description for each fixed route.
 *
 * These live here rather than in the page files because two consumers need the
 * same strings: the page's own `<head>`, and the OG image generated for it
 * (R31.2). Writing them twice would let a link preview disagree with the page it
 * previews, which is the one failure mode an OG image exists to avoid.
 *
 * v3.0 — `work` and `about` were removed. Both are sections of `/` now, and
 * `og/[...slug]/route.tsx` builds its `generateStaticParams` from this object's
 * keys, so leaving them in would keep generating two cards nothing references.
 * `/photography` is the only route left with a fixed section card — and the only
 * one that needs it, since a case study already gets a card of its own.
 */
export const SITE_SECTIONS = {
  photography: {
    title: "Photography",
    description:
      "Photographs, mostly taken while walking somewhere else. Location and year only.",
  },
} as const;

/** R31.2 — the OG image route that mirrors a page path. */
export function ogImagePath(path: string): string {
  return `/og${path === "/" ? "/home" : path}`;
}

export function buildMetadata({
  title,
  description,
  path,
  ogImage,
  type = "website",
}: {
  title: string;
  description: string;
  /** Root-relative, e.g. "/work/weruh". Used for the canonical URL. */
  path: string;
  /** Defaults to the generated OG route for this path (R31.2). */
  ogImage?: string;
  type?: "website" | "article";
}): Metadata {
  const canonical = path === "/" ? "/" : path;
  const image = ogImage ?? ogImagePath(path);

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: site.name,
      type,
      images: [{ url: image, ...DEFAULT_OG_SIZE }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

/**
 * R31.4 — JSON-LD `Person` for `/`, carrying name, jobTitle, alumniOf (BINUS)
 * and the social profiles as `sameAs`.
 *
 * The site's stated SEO job (§31) is to rank for one name, so this is the one
 * structured-data block worth having: it is what lets a search result associate
 * the name with the university and the GitHub/LinkedIn profiles rather than
 * guessing.
 *
 * R23.1 — every value comes from site.config.ts.
 */
export function personJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.name,
    url: site.url,
    jobTitle: site.role,
    description: `${site.role}, ${site.focus}. ${site.availability}`,
    email: `mailto:${site.email}`,
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: site.education.institution,
    },
    sameAs: [site.socials.github, site.socials.linkedin],
  };
}
