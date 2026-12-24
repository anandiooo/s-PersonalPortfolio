import { notFound } from "next/navigation";
import { ViewTransition } from "react";

import { CaseStudyContent } from "@/components/work/CaseStudyContent";
import { JsonLd } from "@/components/seo/JsonLd";
import { getAllSlugs, getWorkBySlug } from "@/lib/content";
import {
  breadcrumbJsonLd,
  buildMetadata,
  caseStudyJsonLd,
} from "@/lib/metadata";

/**
 * Case study — SRS §11 / R7.1 / R7.2 (v4.6).
 *
 * Full-page case study at the site root (`/[slug]`). The `/work` archive route
 * is retired; this is the only project route. Slug collisions with reserved
 * paths are caught at build time in `loadWork()` (content.ts).
 */

/** R7.1 — every case study is prerendered at build time. */
export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

/**
 * R7.2 — an unknown slug is a 404, not an on-demand render. `dynamicParams`
 * false means `/anything` 404s rather than rendering at request time; combined
 * with the reserved-slug guard, a root case study can never shadow a real route.
 */
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  const entry = getWorkBySlug(slug);

  if (!entry) {
    return { title: "Not found", robots: { index: false, follow: true } };
  }

  return buildMetadata({
    title: entry.title,
    description: entry.shortDescription,
    path: `/${entry.slug}`,
    type: "article",
  });
}

export default async function CaseStudyPage({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  const entry = getWorkBySlug(slug);

  // R7.2
  if (!entry) notFound();

  return (
    // §27 page transition — the same fade as `/` (see `(site)/page.tsx`).
    // v4.9 — the same page frame as every route: `pt-page` at the top and
    // the section gap again before the footer.
    <ViewTransition enter="page" exit="page" default="none">
      {/* The street toy is as wide as the window; clip the scrollbar's width. */}
      <main id="main" className="flex-1 overflow-x-clip">
        <div className="mx-auto max-w-[var(--page)] px-s-6 pt-page pb-section">
          <JsonLd data={caseStudyJsonLd(entry)} />
          <JsonLd
            data={breadcrumbJsonLd([
              { name: "Home", path: "/" },
              // Work has no route of its own now — the breadcrumb points at the
              // home section the case study was reached from.
              { name: "Projects", path: "/#work" },
              { name: entry.title, path: `/${entry.slug}` },
            ])}
          />
          <CaseStudyContent entry={entry} />
        </div>
      </main>
    </ViewTransition>
  );
}
