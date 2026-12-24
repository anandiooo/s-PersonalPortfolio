import Link from "next/link";
import { ViewTransition } from "react";

import { AppIcon } from "@/components/work/AppIcon";
import { Stage } from "@/components/work/Stage";
import type { ArchiveItem } from "@/lib/content";
import { formatDateRange } from "@/lib/dates";
import { linkLabel } from "@/lib/links";

/** One project: what it is, the owner's part and the facts, then its toy. */
export function WorkRow({ entry }: { entry: ArchiveItem }) {
  const facts = [
    { label: "My part", value: entry.role },
    {
      label: "Team",
      value: entry.teamSize === 1 ? "Just me" : `${entry.teamSize} people`,
    },
    { label: "Result", value: entry.placement },
    { label: "When", value: formatDateRange(entry.startDate, entry.endDate) },
    { label: "Built with", value: entry.technologies.join(", ") },
  ].filter((fact) => fact.value);

  return (
    <article className="project" data-toy={entry.toy}>
      <header className="project-head">
        <AppIcon title={entry.title} toy={entry.toy} />
        <h3 className="display">
          <ViewTransition
            name={`work-title-${entry.slug}`}
            share={{ "open-case": "morph-text", default: "none" }}
            default="none"
          >
            <span className="inline-block">{entry.title}</span>
          </ViewTransition>
        </h3>
        <p className="project-what">{entry.shortDescription}</p>
        <div className="project-links">
          <Link
            href={`/${entry.slug}`}
            data-card-link
            transitionTypes={["open-case"]}
            className="more"
          >
            How it works<span className="sr-only">: {entry.title}</span>
          </Link>
          {Object.entries(entry.links).map(([key, href]) => (
            <a
              key={key}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${linkLabel(key)} for ${entry.title} (opens in a new tab)`}
              className="more"
            >
              {linkLabel(key)}
              <span aria-hidden="true" className="ml-s-2">
                ↗
              </span>
            </a>
          ))}
        </div>
        <dl className="project-facts">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      </header>
      {entry.toy ? (
        <p className="project-try">
          <strong>{entry.question}</strong> Try the mini version.
        </p>
      ) : null}
      <ViewTransition
        name={`work-cover-${entry.slug}`}
        share={{ "open-case": "morph", default: "none" }}
        default="none"
      >
        <div className="project-stage">
          <Stage entry={entry} sizes="(min-width: 74rem) 71rem, 100vw" />
        </div>
      </ViewTransition>
    </article>
  );
}
