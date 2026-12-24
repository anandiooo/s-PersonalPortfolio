import { ViewTransition } from "react";

import type { WorkEntry } from "@/lib/content";
import { formatDateRange } from "@/lib/dates";
import { linkLabel, visibleLinks } from "@/lib/links";

/**
 * Case-study hero — SRS §11.1.
 *
 * title · one-liner · role · team size · dates · context badge · links.
 *
 * The classification line replaces three stacked pill badges (type, category,
 * status). Three outlined chips in a row was the single busiest thing on the
 * site and none of the three is a control, so the outlines were pure adornment —
 * exactly what HIG Clarity asks to remove. As a mono kicker the same three facts
 * read in one pass, and nothing is lost: there is no adjacent date here to
 * confuse them with, because the dates live in the facts band below.
 *
 * The facts are set as a tabulated band rather than a side column. A side column
 * would need to be pinned to stay useful beside a long article, and R27.2
 * forbids pinning; unpinned it just leaves a tall void. Tabulating them
 * horizontally under the title keeps the document character and none of that.
 *
 * Server component. v4.7 — this rises in on first paint with the same CSS-only
 * `.enter` cascade as the homepage hero, and departs from R27.6 for the same
 * owner-requested reason (docs/status.md). The kicker and the title (the LCP
 * candidate on a phone) start at 0ms; the rest follows 90ms apart (v4.9). On
 * a client navigation the cascade stands down and the title morphs in from
 * the card that was opened instead.
 *
 * `headingLevel` is separate from the content for the same reason `WorkCard`
 * splits it: the level is document structure, not presentation (R29.2). On
 * `/work/[slug]` this title is the page's only `h1`. In the modal it opens over
 * `/`, whose `h1` is already the hero name, so the title steps down to `h2`
 * rather than giving the page a second `h1`.
 */
export function CaseStudyHero({
  entry,
  headingLevel = 1,
}: {
  entry: WorkEntry;
  headingLevel?: 1 | 2;
}) {
  const Heading = headingLevel === 1 ? "h1" : "h2";

  const links = visibleLinks(entry.links);

  const classification = [
    entry.type,
    entry.category,
    entry.status === "in-progress" ? "In progress" : null,
  ].filter(Boolean);

  const facts: { label: string; value: string }[] = [
    { label: "Role", value: entry.role },
    {
      label: "Team",
      value: entry.teamSize === 1 ? "Solo" : `${entry.teamSize} people`,
    },
    { label: "Dates", value: formatDateRange(entry.startDate, entry.endDate) },
  ];
  if (entry.context?.duration) {
    facts.push({ label: "Duration", value: entry.context.duration });
  }

  return (
    <header className="flex flex-col gap-s-6">
      <p className="enter text-text-muted font-mono text-step-n1 tracking-wide uppercase">
        {classification.join(" · ")}
      </p>

      <div className="flex flex-col gap-s-4">
        <Heading className="enter text-step-6 font-semibold tracking-[-0.02em]">
          {/* v4.9 — the same name as the work card's title, so opening a card
              morphs its title into this one. */}
          <ViewTransition
            name={`work-title-${entry.slug}`}
            share={{ "open-case": "morph-text", default: "none" }}
            default="none"
          >
            <span className="inline-block">{entry.title}</span>
          </ViewTransition>
        </Heading>
        {/* Full contrast, like the homepage role line: this is the sentence that
            decides whether the rest of the page gets read. */}
        <p className="enter text-step-1 max-w-[var(--measure)] [--enter-delay:90ms]">
          {entry.shortDescription}
        </p>
      </div>

      {/*
        R11.3 — eventNote renders next to the competition name. Without it a
        reader who has never heard of GEMASTIK or Garuda Hacks sees a name with
        no weight behind it (R16.1).
      */}
      {entry.context?.event ? (
        <p className="enter max-w-[var(--measure)] [--enter-delay:180ms]">
          <span className="font-medium">{entry.context.event}</span>
          {entry.context.placement ? (
            <span className="text-text-muted">
              {" "}
              · {entry.context.placement}
            </span>
          ) : null}
          <span className="text-text-muted mt-s-1 block text-step-n1">
            {entry.context.eventNote}
          </span>
        </p>
      ) : null}

      {/* Facts a recruiter scans for in the first 30 seconds (§3, audience 1). */}
      <dl className="enter border-border grid grid-cols-2 gap-s-6 border-t pt-s-6 sm:grid-cols-4 [--enter-delay:270ms]">
        {facts.map((fact) => (
          <div key={fact.label} className="flex flex-col gap-s-2">
            <dt className="text-text-muted font-mono text-step-n1 tracking-wide uppercase">
              {fact.label}
            </dt>
            <dd className="text-step-0">{fact.value}</dd>
          </div>
        ))}
      </dl>

      {links.length > 0 ? (
        <ul className="enter flex flex-wrap gap-s-6 [--enter-delay:360ms]">
          {links.map(([key, href]) => (
            <li key={key}>
              {/* Evidence, not a conversion path — underline rather than accent
                  (R26.1). The ↗ nudges toward where the link goes (§27). */}
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${linkLabel(key)} for ${entry.title} (opens in a new tab)`}
                className="group hover:decoration-accent inline-flex min-h-11 items-center text-step-0 underline decoration-1 underline-offset-4 transition-colors duration-200 ease-out"
              >
                {linkLabel(key)}{" "}
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-200 ease-out motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                >
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </header>
  );
}
