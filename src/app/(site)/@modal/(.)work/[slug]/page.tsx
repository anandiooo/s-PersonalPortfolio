import { notFound } from "next/navigation";

import { BackLink } from "@/components/ui/BackLink";
import { Modal } from "@/components/ui/Modal";
import { CaseStudyContent } from "@/components/work/CaseStudyContent";
import { getAllSlugs, getWorkBySlug } from "@/lib/content";

/**
 * Intercepted case study — the modal.
 *
 * `(.)` rather than `(..)`: the convention counts *route segments*, and `@modal`
 * is a slot, not a segment. So the slot sits at the same route level as the root
 * and `/work/[slug]` is one segment below it, not two. Same shape as
 * `@modal/(.)photo/[id]` in the framework's own gallery example.
 *
 * What this buys, and why it is worth a parallel route:
 *
 *   - a click from `/` opens the entry without leaving the page (the point of
 *     the whole restructure)
 *   - the URL still becomes `/work/chiro`, so the entry is shareable, and Back
 *     closes the modal rather than navigating away
 *   - a refresh or a direct visit renders `work/[slug]/page.tsx` instead, which
 *     is what keeps R31.1's per-entry OG card working
 *
 * R7.1 — `generateStaticParams` is repeated here on purpose. This is a separate
 * route tree from `work/[slug]/page.tsx` and inherits none of that file's
 * params; without its own, the modal route has nothing to prerender.
 * `dynamicParams = false` keeps it in step with R7.2 — an unknown slug 404s
 * here too, rather than rendering on demand.
 */
export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export const dynamicParams = false;

export default async function CaseStudyModal({
  params,
}: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const entry = getWorkBySlug(slug);

  if (!entry) notFound();

  return (
    /*
      R11.9 — the same `CaseStudyContent` the full page renders, so the two
      presentations cannot show different things.

      `headingLevel={2}` because this dialog opens over `/`, whose `h1` is the
      hero name; giving the title an `h1` here would put two on the page and
      break R29.2.

      v3.8 — the lead is now `← All work`, and it is unconditional. The route is
      `/work/[slug]` whether the reader came from the archive or from `/`'s
      three-tile preview, so there is nothing here to condition on; the browser
      Back button unwinds those two arrivals correctly on its own. For a reader
      who came from `/` the link reads as "see the whole list", which is true.
    */
    <Modal label={`${entry.title} — case study`}>
      <CaseStudyContent
        entry={entry}
        headingLevel={2}
        lead={<BackLink href="/work">← All work</BackLink>}
      />
    </Modal>
  );
}
