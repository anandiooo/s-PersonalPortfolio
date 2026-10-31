import { MDXRemote } from "next-mdx-remote/rsc";
import Image from "next/image";
import { mdxComponents } from "@/components/mdx/MDXComponents";
import { Reveal } from "@/components/ui/Reveal";
import { CaseStudyHero } from "@/components/work/CaseStudyHero";
import { ContributionBlock } from "@/components/work/ContributionBlock";
import { MetricGrid } from "@/components/work/MetricGrid";
import { CaseStudyEnd } from "@/components/work/CaseStudyEnd";
import { RelatedWork } from "@/components/work/RelatedWork";
import { Retrospective } from "@/components/work/Retrospective";
import { getNextWork, getRelatedWork, type WorkEntry } from "@/lib/content";
import { isPlaceholderSrc } from "@/lib/placeholder";

/**
 * Case study body — SRS §11.
 *
 * Section order is fixed by R11.1:
 *   hero → cover → contribution → narrative → retrospective → related → contact
 *
 * Single implementation for the full page. Server component.
 */
export function CaseStudyContent({
  entry,
  headingLevel = 1,
}: {
  entry: WorkEntry;
  headingLevel?: 1 | 2;
}) {
  /**
   * R24.4 — `MetricGrid` is bound to this entry's frontmatter metrics so the
   * author writes `<MetricGrid />` in MDX and the numbers keep a single source
   * of truth.
   */
  const components = {
    ...mdxComponents,
    MetricGrid: () => <MetricGrid metrics={entry.metrics} />,
  };

  return (
    <article className="flex flex-col">
      <div className="flex flex-col gap-s-6 pb-s-8">
        {/* R27.6 — the hero is above the fold and never animates in. */}
        <CaseStudyHero entry={entry} headingLevel={headingLevel} />
      </div>

      <div className="flex flex-col gap-s-8 pb-s-16">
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

        {/* R11.8 — shared type first, then nearest date; computed at build. */}
        <RelatedWork entries={getRelatedWork(entry.slug)} />

        {/* R11.1 — … → related → contact. Links, next project, contact. */}
        <CaseStudyEnd entry={entry} next={getNextWork(entry.slug)} />
      </div>
    </article>
  );
}
