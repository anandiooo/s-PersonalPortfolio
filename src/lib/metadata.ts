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
 * v3.4 — `SITE_SECTIONS` is gone with its last member.
 *
 * It held the canonical title and description for each *fixed* route so that the
 * page's `<head>` and its generated OG card (R31.2) could not disagree. v3.0
 * removed `work` and `about` from it; v3.4 retires `/photography`, which was the
 * only key left. What remains are `/`, which the OG route special-cases as
 * `home`, and `/work/[slug]`, whose strings come from the entry's own
 * frontmatter. So there is nothing left for a table of fixed sections to hold,
 * and an empty one would be a mechanism waiting for a caller that R21.1 says
 * should not need it.
 */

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
    // v3.4 — no availability claim in the structured data either. It was the
    // fourth consumer of `site.availability`, and the one most likely to be
    // indexed and then quoted back long after it stopped being true.
    description: `${site.role}, ${site.focus}.`,
    email: `mailto:${site.email}`,
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: site.education.institution,
    },
    sameAs: [site.socials.github, site.socials.linkedin],
  };
}
