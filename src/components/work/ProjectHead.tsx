import Link from "next/link";
import { ViewTransition } from "react";

import { AppIcon } from "@/components/work/AppIcon";
import type { WorkEntry } from "@/lib/content";
import { formatDateRange } from "@/lib/dates";
import { linkLabel, visibleLinks } from "@/lib/links";

type Fact = { label: string; value: string; note?: string | null };

/** "For people pushed off ..." is stored as a sentence and shown as a fact. */
function audience(madeFor: string) {
  const who = madeFor.replace(/^For /, "");
  return who.charAt(0).toUpperCase() + who.slice(1);
}

function factsOf(entry: WorkEntry, ownPage: boolean): Fact[] {
  const { context, teamSize, status } = entry;
  const when = formatDateRange(entry.startDate, entry.endDate);
  const facts: Fact[] = ownPage
    ? [
        { label: "Made for", value: audience(entry.madeFor) },
        { label: "Field", value: entry.category },
      ]
    : [{ label: "My part", value: entry.role }];
  facts.push({
    label: "Team",
    value: teamSize === 1 ? "Just me" : `${teamSize} people`,
  });
  if (context?.event && context.placement)
    facts.push({
      label: "Result",
      value: `${context.placement}, ${context.event}`,
      note: ownPage ? context.eventNote : null,
    });
  facts.push(
    {
      label: "When",
      value: status === "in-progress" ? `${when}, in progress` : when,
    },
    { label: "Built with", value: entry.technologies.join(", ") },
  );
  return facts;
}

/**
 * The top of a project: icon, name, what it is, links and facts. The same on
 * the home page (level 3) and on the project's own page (level 1), so opening
 * a project moves its name instead of swapping it.
 */
export function ProjectHead({
  entry,
  level,
}: {
  entry: WorkEntry;
  level: 1 | 3;
}) {
  const Heading = `h${level}` as "h1" | "h3";
  const ownPage = level === 1;

  return (
    <header className={ownPage ? "project-head enter" : "project-head"}>
      <AppIcon title={entry.title} toy={entry.toy} greet />
      <Heading className="display">
        <ViewTransition
          name={`work-title-${entry.slug}`}
          share={{ "open-case": "morph-text", default: "none" }}
          default="none"
        >
          <span translate="no" className="inline-block">
            {entry.title}
          </span>
        </ViewTransition>
      </Heading>
      <p className="project-what">{entry.shortDescription}</p>
      <div className="project-links">
        {ownPage ? null : (
          <Link
            href={`/${entry.slug}`}
            transitionTypes={["open-case"]}
            aria-label={`How it works: ${entry.title}`}
            className="more"
          >
            How it works
          </Link>
        )}
        {visibleLinks(entry.links).map(([key, href]) => (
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
        {factsOf(entry, ownPage).map(({ label, value, note }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              {value}
              {note ? <span>{note}</span> : null}
            </dd>
          </div>
        ))}
      </dl>
    </header>
  );
}
