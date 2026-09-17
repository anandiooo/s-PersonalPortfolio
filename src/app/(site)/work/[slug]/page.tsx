import { MDXRemote } from "next-mdx-remote/rsc";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { mdxComponents } from "@/components/mdx/MDXComponents";
import { ContactSection } from "@/components/layout/ContactSection";
import { Reveal } from "@/components/ui/Reveal";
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
 *
 * Page frame, shared with every content route: a lead whose break below is the
 * largest interval on the page, then one wrapper at one gap holding the blocks,
 * with no `mt-*` between them. The wrapper's gap is `s-16` here rather than the
 * index routes' `s-40`: on /work and /photography the sections are peers the
 * reader may take in any order, so the gap separates them; here the blocks are
 * steps in one argument read top to bottom, so the gap is the pause between
 * paragraphs of that argument and the hierarchy comes from the lead break being
 * three times larger than any of them.
 *
 * The lead sits inside `<article>` rather than beside it, so the h1 the hero
 * carries is part of the case study document rather than the page's chrome.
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
    <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-s-6">
      <article className="flex flex-col pb-s-24">
        {/* The lead: the way back, then the masthead. `gap-s-6` is the 24px the
            back link used to get from its own `mt-6`. */}
        <div className="flex flex-col gap-s-6 pt-s-16 pb-s-48 sm:pt-s-24">
          <Link
            href="/work"
            className="text-text-muted hover:text-text inline-flex min-h-11 items-center self-start text-step-n1 no-underline transition-colors duration-200 ease-out"
          >
            ← All work
          </Link>

          {/* R27.6 — the hero is above the fold and never animates in. */}
          <CaseStudyHero entry={entry} />
        </div>

        <div className="flex flex-col gap-s-16">
          {/*
            R26.6 — the cover is held to the reading measure rather than the full
            frame. At container width this is 1024×640, which is a whole laptop
            screen of image before a single sentence, and these covers are the
            weakest asset on the page. Holding it to the text column makes it a
            figure in a document instead of a marketing banner, and gives the page
            one consistent left edge.

            Its top margin is gone like every other block's: the 64px that used to
            separate it from the hero is now the wrapper's gap.
          */}
          <Image
            src={entry.cover}
            alt={entry.coverAlt}
            width={1600}
            height={1000}
            priority
            sizes="(max-width: 680px) 100vw, 680px"
            unoptimized={isPlaceholderSrc(entry.cover)}
            className="bg-surface h-auto w-full max-w-[var(--measure)] rounded-[var(--radius)] object-cover"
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
          <div className="prose">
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
          <ContactSection
            id="case-contact-heading"
            note="Happy to go into more detail on any part of this build."
          />
        </div>
      </article>
    </main>
  );
}
