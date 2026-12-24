import Link from "next/link";
import { ViewTransition } from "react";

import { Cover } from "@/components/work/Cover";
import type { ArchiveItem } from "@/lib/content";

/** One project: what it is, who did what, which model, what it is built with. */
export function WorkRow({ entry }: { entry: ArchiveItem }) {
  const facts = [
    { label: "My part", value: entry.role },
    { label: "Model", value: entry.modelLine },
    { label: "Built with", value: entry.technologies.join(", ") },
  ];
  return (
    <article className="work-row">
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
      <div className="flex flex-col gap-s-4">
        <div className="flex flex-col gap-s-2">
          <h3 className="display text-step-3">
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
          <p className="text-step-1">{entry.shortDescription}</p>
          {entry.placement ? (
            <p className="font-semibold">{entry.placement}</p>
          ) : null}
        </div>
        <dl className="work-row-facts">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}
