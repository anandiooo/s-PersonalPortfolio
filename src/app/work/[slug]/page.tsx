import { MDXRemote } from "next-mdx-remote/rsc";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { mdxComponents } from "@/components/mdx/MDXComponents";
import { ContactActions } from "@/components/layout/ContactActions";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CaseStudyHero } from "@/components/work/CaseStudyHero";
import { ContributionBlock } from "@/components/work/ContributionBlock";
import { MetricGrid } from "@/components/work/MetricGrid";
import { RelatedWork } from "@/components/work/RelatedWork";
import { Retrospective } from "@/components/work/Retrospective";
import { getAllSlugs, getRelatedWork, getWorkBySlug } from "@/lib/content";
import { isPlaceholderSrc } from "@/lib/placeholder";
import { buildMetadata } from "@/lib/metadata";

/**
 * Case study — SRS §11 / R7.1 / R7.2.
 *
 * Section order is fixed by R11.1:
 *   hero → cover → contribution → narrative → retrospective → related → contact
 *
 * R11.5 — the narrative is capped at six rendered sections. That limit is a
 * content rule enforced by the validator, not by this file; the route renders
 * whatever the body contains.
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

  /**
   * R24.4 — the body is compiled here, for this slug only, never eagerly for
   * every entry. `MetricGrid` is bound to this entry's frontmatter metrics so
   * the author writes `<MetricGrid />` in MDX and the numbers keep a single
   * source of truth.
   */
  const components = {
    ...mdxComponents,
    MetricGrid: () => <MetricGrid metrics={entry.metrics} />,
  };

  const related = getRelatedWork(entry.slug, 2);

  return (
    <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-s-6 py-s-16">
      <Link
        href="/work"
        className="text-text-muted hover:text-text inline-flex min-h-11 items-center text-step-n1 no-underline transition-colors duration-200 ease-out"
      >
        ← All work
      </Link>

      <article className="mt-s-6 flex flex-col">
        {/* R27.6 — the hero is above the fold and never animates in. */}
        <CaseStudyHero entry={entry} />

        {/*
          R26.6 — the cover is held to the reading measure rather than the full
          frame. At container width this is 1024×640, which is a whole laptop
          screen of image before a single sentence, and these covers are the
          weakest asset on the page. Holding it to the text column makes it a
          figure in a document instead of a marketing banner, and gives the page
          one consistent left edge.
        */}
        <Image
          src={entry.cover}
          alt={entry.coverAlt}
          width={1600}
          height={1000}
          priority
          sizes="(max-width: 680px) 100vw, 680px"
          unoptimized={isPlaceholderSrc(entry.cover)}
          className="bg-surface mt-s-12 h-auto w-full max-w-[var(--measure)] rounded-[var(--radius)] object-cover"
        />

        {/* R11.2 / E1 — on a team entry this is the paragraph that proves the
            author's own work, so it sits above the narrative, not inside it. */}
        {entry.contribution ? (
          <ContributionBlock
            contribution={entry.contribution}
            teamSize={entry.teamSize}
          />
        ) : null}

        {/* R11.4 / R28.6 — `.prose` caps the reading column at 68ch, which is
            what lets the frame be wider than the text without the text
            following it. */}
        <div className="prose mt-s-16">
          <MDXRemote source={entry.body} components={components} />
        </div>

        {entry.retrospective ? (
          <Reveal>
            <Retrospective>{entry.retrospective}</Retrospective>
          </Reveal>
        ) : null}

        {related.length > 0 ? (
          <Reveal>
            <RelatedWork entries={related} />
          </Reveal>
        ) : null}

        {/* R11.7 — every case study ends with a way to make contact. */}
        <section
          aria-labelledby="case-contact-heading"
          className="mt-s-24 flex flex-col gap-s-6"
        >
          <div className="flex flex-col gap-s-3">
            <SectionHeading id="case-contact-heading">
              Get in touch
            </SectionHeading>
            <p className="text-text-muted max-w-[var(--measure)]">
              Happy to go into more detail on any part of this build.
            </p>
          </div>
          <ContactActions />
        </section>
      </article>
    </main>
  );
}
