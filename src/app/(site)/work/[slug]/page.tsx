import { notFound } from "next/navigation";

import { BackLink } from "@/components/ui/BackLink";
import { CaseStudyContent } from "@/components/work/CaseStudyContent";
import { getAllSlugs, getWorkBySlug } from "@/lib/content";
import { buildMetadata } from "@/lib/metadata";

/**
 * Case study — SRS §11 / R7.1 / R7.2.
 *
 * The full-page shell. Since v3.0 the same body also opens as a modal over `/`
 * (see `@modal/(.)work/[slug]/page.tsx`); this route is what a shared link, a
 * refresh, or a crawler gets, and it is the reason a case study still has a URL
 * of its own. R31.1's per-entry OG card depends on this route existing.
 *
 * The frame is decided here rather than in `CaseStudyContent`, because a page
 * and a dialog frame their content differently: this file owns `<main>`, the
 * back link, and the page's top and bottom padding.
 *
 * Page frame, shared with every content route: a lead whose break below is the
 * largest interval on the page, then the blocks, with no `mt-*` between them.
 * The lead's break is inside `CaseStudyContent`, since the modal needs the same
 * opening block with a smaller one.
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
    // Unreachable while `dynamicParams = false` holds — Next answers with the
    // build-time 404 before this runs. Kept as a guard, and deliberately without
    // a canonical: R31.3 forbids a 404 advertising a URL of its own.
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
    <main id="main" className="mx-auto w-full max-w-[var(--page)] flex-1 px-s-6">
      <CaseStudyContent
        entry={entry}
        // v3.8 — `/work` is a real destination again rather than the `#archive`
        // anchor on `/`, and it is the same link the modal carries, so the two
        // presentations of a case study agree on the way back.
        lead={<BackLink href="/work">← All work</BackLink>}
      />
    </main>
  );
}
