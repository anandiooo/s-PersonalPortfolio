import Image from "next/image";
import Link from "next/link";

import { Badge } from "@/components/ui/Badge";
import type { ArchiveItem } from "@/lib/content";
import { isPlaceholderSrc } from "@/lib/placeholder";
import { formatDateRange, startYear } from "@/lib/dates";

/**
 * Work card — SRS §25 (shared by Home and the archive).
 *
 * R9.6 — a featured card shows title, one-line description, role, team size,
 * duration, outcome line, and at least one external link.
 * R10.6 — an archive row shows title, one-liner, year, type, role, outcome and a
 * cover thumbnail.
 * R9.7 — technologies are secondary metadata, never the headline.
 *
 * Server component: no state, no client JS (§25).
 *
 * Typed against `ArchiveItem` rather than `WorkEntry` so the same card can be
 * rendered inside the client-side archive list without dragging MDX bodies
 * across the boundary.
 *
 * `headingLevel` is separate from `variant` on purpose: `variant` is layout,
 * `headingLevel` is document structure, and R29.2 ("heading levels never skip")
 * is a property of the page the card lands in, not of how the card looks. On the
 * homepage the cards sit under a "Selected work" h2; on /work they sit under the
 * archive section's own h2. Both are h3, for the same reason rather than by
 * coincidence — §10's list gained a heading of its own, so the entries stopped
 * being the page's top level of structure.
 */
export function WorkCard({
  entry,
  variant = "archive",
  headingLevel = 3,
  hideHeader = false,
}: {
  entry: ArchiveItem;
  variant?: "featured" | "archive";
  headingLevel?: 2 | 3;
  /**
   * Drops the index column (year + type) and the title. Used when the card is
   * inside the homepage disclosure, whose <summary> already shows all three —
   * rendering them again in the expanded body is the one thing that made the
   * expansion read as duplicated. Everything else (cover, one-liner, role,
   * outcome, tech, links) is what the summary does not carry, so it stays.
   */
  hideHeader?: boolean;
}) {
  const links = Object.entries(entry.links).filter(
    ([, href]) => typeof href === "string" && href.length > 0,
  ) as [string, string][];

  const featured = variant === "featured";
  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <article
      className={
        featured
          ? // R9.8 — one column on mobile, never a horizontal scroller.
            "grid gap-s-6 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:items-start"
          : hideHeader
            ? // Inside the disclosure: no index column, no top border (the
              // <summary> owns both), cover beside content from lg.
              "grid gap-s-6 lg:grid-cols-12 lg:gap-s-8"
            : // R10.6 as an index row: year and type get their own column, so the
              // archive scans down a fixed left edge like a contents list instead
              // of reading as a stack of cards. Twelve columns only from lg; below
              // that it stacks (R28.3).
              "border-border grid gap-s-6 border-t pt-s-8 lg:grid-cols-12 lg:gap-s-8"
      }
    >
      {/*
        The index column exists only in the archive. On the homepage there are
        three entries and no scanning problem to solve, so the same metadata
        stays inline above the title instead. In the disclosure the <summary>
        already carries it.
      */}
      {featured || hideHeader ? null : (
        <div className="flex flex-wrap items-baseline gap-s-3 lg:col-span-2 lg:flex-col lg:items-start lg:gap-s-2">
          {" "}
          <span className="text-text-muted font-mono text-step-n1 tabular-nums">
            {startYear(entry.startDate)}
          </span>
          <Badge>{entry.type}</Badge>
        </div>
      )}

      <Link
        href={`/work/${entry.slug}`}
        className={featured ? "block" : "block lg:col-span-3"}
        tabIndex={-1}
        aria-hidden="true"
      >
        <Image
          src={entry.cover}
          alt={entry.coverAlt}
          width={1600}
          height={1000}
          sizes={
            featured
              ? "(max-width: 1024px) 100vw, 33vw"
              : "(max-width: 1024px) 100vw, 240px"
          }
          unoptimized={isPlaceholderSrc(entry.cover)}
          className="bg-surface rounded-[var(--radius)] h-auto w-full object-cover"
        />
      </Link>

      <div
        className={`flex flex-col gap-s-3 ${featured ? "flex-1" : hideHeader ? "lg:col-span-9" : "lg:col-span-7"}`}
      >
        {/* In the archive the type and year are already in the index column, so
            this row would be repeating them. */}
        {featured ? (
          <div className="flex flex-wrap items-center gap-s-2">
            <Badge>{entry.type}</Badge>
            <span className="text-text-muted font-mono text-step-n1">
              {formatDateRange(entry.startDate, entry.endDate)}
            </span>
          </div>
        ) : null}

        {hideHeader ? null : (
          <Heading
            className={
              featured
                ? "text-step-2 font-semibold"
                : "text-step-1 font-semibold"
            }
          >
            <Link
              href={`/work/${entry.slug}`}
              // R28.7 — this is the primary way into a case study, so the hit area
              // is padded to 44px. The negative margin cancels the padding for
              // layout, so the target grows without the card's rhythm changing.
              className="text-text hover:text-accent inline-flex min-h-11 items-center py-s-2 -my-s-2 no-underline transition-colors duration-200 ease-out"
            >
              {entry.title}
            </Link>
          </Heading>
        )}

        <p className="text-text-muted max-w-[var(--measure)]">
          {entry.shortDescription}
        </p>

        {/* R9.6 — role, team size and duration are the credibility signals. */}
        <p className="text-step-n1 text-text-muted">
          {entry.role} ·{" "}
          {entry.teamSize === 1 ? "Solo" : `Team of ${entry.teamSize}`}
          {entry.context?.duration ? ` · ${entry.context.duration}` : null}
        </p>

        {/* E3 — an outcome states a number, or states what shipped. */}
        {entry.outcome ? (
          <p className="max-w-[var(--measure)]">{entry.outcome}</p>
        ) : null}

        {/* R9.7 — secondary metadata, deliberately last and small. */}
        {entry.technologies.length > 0 ? (
          <p className="text-text-muted font-mono text-step-n1">
            {entry.technologies.join(" · ")}
          </p>
        ) : null}

        {links.length > 0 ? (
          <ul className="flex flex-wrap gap-s-4">
            {links.map(([key, href]) => (
              <li key={key}>
                {/*
                  Evidence links, not conversion paths — so they carry an
                  underline rather than the accent (R26.1). Three cards each
                  showing an accent "Code" link is what made the accent
                  meaningless on the homepage.
                */}
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:decoration-accent inline-flex min-h-11 min-w-11 items-center text-step-n1 underline decoration-1 underline-offset-4"
                >
                  {key === "github" ? "Code" : key}
                </a>
              </li>
            ))}
          </ul>
        ) : null}

        {/*
          The disclosure suppresses the title, so this is the expanded card's
          real link into the case study — the cover is aria-hidden, so without
          this there would be none. Only rendered in that mode.
        */}
        {hideHeader ? (
          <Link
            href={`/work/${entry.slug}`}
            className="text-accent inline-flex min-h-11 items-center text-step-n1 font-medium underline decoration-1 underline-offset-4"
          >
            Read the case study →
          </Link>
        ) : null}
      </div>
    </article>
  );
}
