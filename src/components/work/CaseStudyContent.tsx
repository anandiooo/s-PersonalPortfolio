import { MDXRemote } from "next-mdx-remote/rsc";
import { ViewTransition } from "react";

import { ContactSection } from "@/components/layout/ContactSection";
import { mdxComponents } from "@/components/mdx/MDXComponents";
import { CaseStudyHero } from "@/components/work/CaseStudyHero";
import { Cover } from "@/components/work/Cover";
import { ModelPicker } from "@/components/work/ModelPicker";
import { Shots } from "@/components/work/Shots";
import { ContributionBlock } from "@/components/work/ContributionBlock";
import { MetricGrid } from "@/components/work/MetricGrid";
import { Retrospective } from "@/components/work/Retrospective";
import type { WorkEntry } from "@/lib/content";
import { site } from "@site";

/**
 * Case study body — SRS §11.
 *
 * Section order is fixed by R11.1, minus related (v4.8):
 *   hero → cover → contribution → narrative → retrospective → contact
 *
 * v4.9 — the page uses the same rhythm as `/`: its parts are sections in one
 * stack separated by `gap-section`, and inside a section blocks sit `s-8`
 * apart. The parts are [hero + cover], [contribution + narrative], the
 * retrospective, and the same contact section `/` ends on, carrying this
 * page's own call to action as its note.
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
    <article className="flex flex-col gap-section">
      <div className="flex flex-col gap-s-8">
        {/* v4.7 — the hero rises in on first paint (CSS only, see its file). */}
        <CaseStudyHero entry={entry} headingLevel={headingLevel} />

        {/*
          R26.6 — the cover is held to the reading measure rather than the full
          frame. At container width this is 1024×640, which is a whole laptop
          screen of image before a single sentence, and these covers are the
          weakest asset on the page. Holding it to the text column makes it a
          figure in a document instead of a marketing banner, and gives the page
          one consistent left edge.

          v4.9 — named like the work card's cover, so opening a card morphs the
          card's image into this one. On a hard load it comes into focus
          instead; it is the LCP element on a wide screen, so that starts at 0ms.
        */}
        <ViewTransition
          name={`work-cover-${entry.slug}`}
          share={{ "open-case": "morph", default: "none" }}
          default="none"
        >
          <div className="max-w-[52rem]">
            <Cover
              src={entry.cover}
              alt={entry.coverAlt}
              priority
              sizes="(max-width: 832px) 100vw, 832px"
            />
          </div>
        </ViewTransition>
      </div>

      <div className="flex flex-col gap-s-8">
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
            following it. §27 — the narrative rises in as one block; figures,
            callouts and metric grids inside it reveal on their own. Single
            paragraphs do not, so reading never waits on an animation. */}
        {entry.models ? (
          <div className="max-w-[44rem]">
            <ModelPicker models={entry.models} id={`model-${entry.slug}`} />
          </div>
        ) : null}
        <div data-reveal className="prose">
          <MDXRemote source={entry.body} components={components} />
        </div>
        {entry.limits?.length ? (
          <section aria-labelledby="limits-heading" className="prose">
            <h2 id="limits-heading">What it gets wrong</h2>
            <ul>
              {entry.limits.map((limit) => (
                <li key={limit}>{limit}</li>
              ))}
            </ul>
          </section>
        ) : null}
        <Shots shots={entry.shots} />
      </div>

      {entry.retrospective ? (
        <Retrospective>{entry.retrospective}</Retrospective>
      ) : null}

      {/* v4.8 — "Related work" and "What next" are removed at the owner's
          request; the call to action stays (R8.10). v4.9 — as the same
          contact section `/` ends on, with this page's own line as its note. */}
      <ContactSection id="case-contact-heading" note={site.caseStudyEnd.cta} />
    </article>
  );
}
