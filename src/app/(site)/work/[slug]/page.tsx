import { notFound } from "next/navigation";

import { CaseStudyBreadcrumb } from "@/components/work/CaseStudyBreadcrumb";
import { CaseStudyContent } from "@/components/work/CaseStudyContent";
import { getAllSlugs, getWorkBySlug } from "@/lib/content";
import { buildMetadata } from "@/lib/metadata";

/**
 * Case study — SRS §11 / R7.1 / R7.2.
 *
 * Full-page case study. No modal, no back link.
 */

/** R7.1 — every case study is prerendered at build time. */
export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

/**
 * R7.2 — an unknown slug is a 404, not an on-demand render. Without this,
 * Next would try to render `/work/anything` at request time and only then hit
 * `notFound()`, which is a slower and less honest answer.
 */
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const entry = getWorkBySlug(slug);

  if (!entry) {
    return { title: "Not found", robots: { index: false, follow: true } };
  }

  return buildMetadata({
    title: entry.title,
    description: entry.shortDescription,
    path: `/work/${entry.slug}`,
    type: "article",
  });
}

export default async function CaseStudyPage({
  params,
}: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const entry = getWorkBySlug(slug);

  // R7.2
  if (!entry) notFound();

  return (
    <main
      id="main"
      className="mx-auto w-full max-w-[var(--page)] flex-1 px-s-6 py-s-16"
    >
      <CaseStudyBreadcrumb title={entry.title} />
      <CaseStudyContent entry={entry} headingLevel={1} />
    </main>
  );
}
