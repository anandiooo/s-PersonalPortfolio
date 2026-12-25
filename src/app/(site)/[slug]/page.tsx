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

/** A project's own page, at `/<slug>`. All of them are built ahead of time. */
export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

/** Any other address is a 404. */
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
    pictureText: `${entry.title}: ${entry.shortDescription}`,
    type: "article",
  });
}

export default async function CaseStudyPage({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  const entry = getWorkBySlug(slug);

  if (!entry) notFound();

  return (
    <ViewTransition enter="page" exit="page" default="none">
      {/* The street toy is as wide as the window; clip the scrollbar's width. Not
          with `overflow-x` alone: old Safari engines then paint nothing below the
          first screen. */}
      <main id="main" className="flex-1 overflow-clip">
        <div className="mx-auto max-w-[var(--page)] px-s-6 pt-page pb-section">
          <JsonLd data={caseStudyJsonLd(entry)} />
          <JsonLd
            data={breadcrumbJsonLd([
              { name: "Home", path: "/" },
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
