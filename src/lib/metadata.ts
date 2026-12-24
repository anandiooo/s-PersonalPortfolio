import type { Metadata } from "next";

import { site } from "@site";

/**
 * What search engines and link previews read. Every page gets its title,
 * description, address and share picture from here.
 */

const OG_SIZE = { width: 1200, height: 630 };

/** The share picture that belongs to a page. */
export function ogImagePath(path: string): string {
  return `/og${path === "/" ? "/home" : path}`;
}

export function buildMetadata({
  title,
  description,
  path,
  pictureText,
  type = "website",
}: {
  title: string;
  description: string;
  /** Such as "/echo". */
  path: string;
  /** What the share picture says, for people who can't see it. */
  pictureText: string;
  type?: "website" | "article";
}): Metadata {
  const picture = { url: ogImagePath(path), alt: pictureText };

  return {
    // The home page is the site's own title. Others get the owner's name added
    // by the root layout, except on share cards, which name the site already.
    title: path === "/" ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: site.name,
      type,
      images: [{ ...picture, ...OG_SIZE }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [picture],
    },
  };
}

/** Tells search engines whose site this is, so the name leads here. */
export function personJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.name,
    url: site.url,
    jobTitle: site.role,
    description: `${site.role}, ${site.focus}.`,
    email: `mailto:${site.email}`,
    // Not `alumniOf`: that is for people who have finished.
    affiliation: {
      "@type": "CollegeOrUniversity",
      name: site.education.institution,
    },
    sameAs: [
      site.socials.github,
      site.socials.linkedin,
      site.socials.instagram,
    ],
  };
}

/** The full address, as search engines want it. */
export function absoluteUrl(path: string): string {
  return `${site.url}${path.startsWith("/") ? path : `/${path}`}`;
}

type CaseStudyLdInput = {
  slug: string;
  title: string;
  shortDescription: string;
  startDate: string;
  endDate: string | null;
  technologies: readonly string[];
};

/** The same for one project. */
export function caseStudyJsonLd(entry: CaseStudyLdInput) {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: entry.title,
    description: entry.shortDescription,
    url: absoluteUrl(`/${entry.slug}`),
    image: absoluteUrl(ogImagePath(`/${entry.slug}`)),
    dateCreated: entry.startDate,
    ...(entry.endDate ? { dateModified: entry.endDate } : {}),
    ...(entry.technologies.length > 0
      ? { keywords: entry.technologies.join(", ") }
      : {}),
    author: { "@type": "Person", name: site.name, url: site.url },
  };
}

/** "Home › Projects › echo" in search results. */
export function breadcrumbJsonLd(
  items: readonly { name: string; path: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/** `<` is escaped, so no text can close the script early. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
