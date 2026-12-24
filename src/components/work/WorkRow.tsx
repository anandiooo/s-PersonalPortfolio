import Link from "next/link";
import { ViewTransition } from "react";

import { Stage } from "@/components/work/Stage";
import type { ArchiveItem } from "@/lib/content";

/** One project: the question, a toy that answers it, and the owner's part. */
export function WorkRow({ entry }: { entry: ArchiveItem }) {
  const team =
    entry.teamSize === 1 ? "On my own." : `A team of\u00a0${entry.teamSize}.`;
  return (
    <article className="work-row" data-toy={entry.toy}>
      <div className="work-row-head">
        <h3 data-reveal className="display">
          {entry.question}
        </h3>
        <p data-reveal>
          <ViewTransition
            name={`work-title-${entry.slug}`}
            share={{ "open-case": "morph-text", default: "none" }}
            default="none"
          >
            <strong className="inline-block">{entry.title}.</strong>
          </ViewTransition>{" "}
          {entry.shortDescription}
        </p>
      </div>
      <ViewTransition
        name={`work-cover-${entry.slug}`}
        share={{ "open-case": "morph", default: "none" }}
        default="none"
      >
        <div className="work-row-stage">
          <Stage entry={entry} sizes="(min-width: 74rem) 71rem, 100vw" />
        </div>
      </ViewTransition>
      <div className="work-row-foot">
        <p>
          <strong>{entry.role}</strong> {team}
          {entry.placement ? ` ${entry.placement}.` : null}
        </p>
        <Link
          href={`/${entry.slug}`}
          data-card-link
          transitionTypes={["open-case"]}
          className="more"
        >
          How {entry.title} works
        </Link>
      </div>
    </article>
  );
}
