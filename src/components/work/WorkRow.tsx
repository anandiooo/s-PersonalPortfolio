import Link from "next/link";
import { ViewTransition } from "react";

import { Cover } from "@/components/work/Cover";
import type { ArchiveItem } from "@/lib/content";

const list = new Intl.ListFormat("en-GB");

/** One project: who it is for, what it does, and the owner's part, highlighted. */
export function WorkRow({ entry }: { entry: ArchiveItem }) {
  const team = entry.teamSize === 1 ? "Solo" : `Team of ${entry.teamSize}`;
  return (
    <article className="work-row">
      <div className="flex flex-col gap-s-4">
        <div>
          <h3 className="display text-step-4">
            <Link
              href={`/${entry.slug}`}
              data-card-link
              transitionTypes={["open-case"]}
              className="inline-flex min-h-11 items-center no-underline after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
            >
              <ViewTransition
                name={`work-title-${entry.slug}`}
                share={{ "open-case": "morph-text", default: "none" }}
                default="none"
              >
                <span className="inline-block">{entry.title}</span>
              </ViewTransition>
            </Link>
          </h3>
          <p className="text-text-muted text-step-1">{entry.madeFor}</p>
        </div>
        <p className="text-step-1">{entry.shortDescription}</p>
        <p className="text-step-1">
          <mark data-reveal="mark" className="mark">
            {entry.role}
          </mark>
        </p>
        <p className="text-text-muted">
          {entry.placement ? (
            <span className="text-text font-semibold">{entry.placement}. </span>
          ) : null}
          {team}, built with {list.format(entry.technologies)}.
        </p>
      </div>
      <ViewTransition
        name={`work-cover-${entry.slug}`}
        share={{ "open-case": "morph", default: "none" }}
        default="none"
      >
        <div className="work-row-cover">
          <Cover
            src={entry.cover}
            alt={entry.coverAlt}
            sizes="(min-width: 1024px) 34rem, 100vw"
          />
        </div>
      </ViewTransition>
    </article>
  );
}
