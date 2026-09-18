import { MDXRemote } from "next-mdx-remote/rsc";
import Image from "next/image";
import type { ReactNode } from "react";

import { ContactSection } from "@/components/layout/ContactSection";
import { mdxComponents } from "@/components/mdx/MDXComponents";
import { Reveal } from "@/components/ui/Reveal";
import { CaseStudyHero } from "@/components/work/CaseStudyHero";
import { ContributionBlock } from "@/components/work/ContributionBlock";
import { MetricGrid } from "@/components/work/MetricGrid";
import { RelatedWork } from "@/components/work/RelatedWork";
import { Retrospective } from "@/components/work/Retrospective";
import { getRelatedWork, type WorkEntry } from "@/lib/content";
import { isPlaceholderSrc } from "@/lib/placeholder";

/**
 * Case study body — SRS §11.
 *
 * Section order is fixed by R11.1:
 *   hero → cover → contribution → narrative → retrospective → related → contact
 *
 * This is the one implementation of that order. It has two shells:
 *
 *   `work/[slug]/page.tsx`      the full page, reached by a direct link or a
 *                               refresh. Passes a back link as `lead`.
 *   `@modal/(.)work/[slug]`     the modal, opened by a click from `/`. The
 *                               modal's own chrome carries the close control,
 *                               so it passes no `lead`.
 *
 * R11.9 (added v3.0) — both shells MUST render this same content. Keeping the
 * order in one component is what makes that true by construction rather than
 * by review; a second copy would drift the first time a section is added.
 *
 * Note this is deliberately NOT a route file: it renders no `<main>`, no page
 * padding and no metadata, because a dialog and a page frame those differently.
 * What the two share is the content and its internal rhythm, not its frame.
 *
 * Server component. R24.4 — the MDX body is compiled here, for this slug only,
 * never eagerly for every entry.
 */
export function CaseStudyContent({
  entry,
  /**
   * R29.2 — the level this title takes in the surrounding document. `h1` on the
   * full page; `h2` in the modal, which opens over `/` where the `h1` is
   * already the hero name.
   */
  headingLevel = 1,
  /** Rendered above the hero, inside the opening block. The page's back link. */
  lead,
}: {
  entry: WorkEntry;
  headingLevel?: 1 | 2;
  lead?: ReactNode;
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
      {/*
        The opening block. `gap-s-6` is the 24px the back link used to get from
        its own `mt-6`.

        The break below it differs by shell, and that is the one thing the two
        do not share. On the page it is `--s-48` — the largest interval on any
        route, which is what carries the hierarchy between the opening and the
        blocks under it. In the modal there is no page above to be separated
        from: the reader already chose this entry, so the same 192px would be a
        void inside a dialog that is itself the focus.
      */}
      <div
        className={
          lead
            ? "flex flex-col gap-s-6 pt-s-16 pb-s-48 sm:pt-s-24"
            : "flex flex-col gap-s-6 pb-s-16"
        }
      >
        {lead}

        {/* R27.6 — the hero is above the fold and never animates in. */}
        <CaseStudyHero entry={entry} headingLevel={headingLevel} />
      </div>

      <div className="flex flex-col gap-s-16 pb-s-24">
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

        {/*
          R11.8 — selected at build time by `getRelatedWork`. In the modal these
          are ordinary links to `/work/[slug]`, which the same intercepting route
          catches, so following one swaps the dialog's content instead of
          dropping the reader out of the page they were reading.
        */}
        <RelatedWork entries={getRelatedWork(entry.slug, 2)} />

        {/* R11.7 — every case study ends with a way to make contact. */}
        <ContactSection
          id="case-contact-heading"
          note="Happy to go into more detail on any part of this build."
        />
      </div>
    </article>
  );
}
