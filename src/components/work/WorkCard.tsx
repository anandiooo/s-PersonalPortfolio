import Image from "next/image";
import Link from "next/link";

import { Badge } from "@/components/ui/Badge";
import type { ArchiveItem } from "@/lib/content";
import { isPlaceholderSrc } from "@/lib/placeholder";
import { formatDateRange, startYear } from "@/lib/dates";

/**
 * Work card — SRS §25, §9.3 and §10 (amended v3.1).
 *
 * One tile, used by both sections of `/`. Until v3.1 this component switched
 * between a featured layout (cover beside text) and an archive row (year/type
 * column, cover, text); v3.1 collapsed all of them into the tile the design
 * reference specifies, because both callers now want the same shape and only the
 * grid around them differs. The grid is the parent's business, so the parent
 * owns `sizes` too.
 *
 * R9.6 / R10.6 — every field either section requires is below, in this order:
 * type and year in the eyebrow, then title, one-liner, role / team / duration,
 * outcome, technologies, cover. Nothing was dropped in the restyle.
 *
 * R9.7 — technologies stay last and small. R26.7 (v3.1) — a work card is a
 * filled surface; this is the only place on the site where one is permitted.
 *
 * Server component: no state, no client JS (§25). The `+` is markup, not a
 * control and not a component.
 *
 * Typed against `ArchiveItem` rather than `WorkEntry` so the same card can be
 * rendered inside the client-side archive list without dragging MDX bodies
 * across the boundary.
 */
export function WorkCard({
  entry,
  /**
   * `next/image` sizes for the cell this tile lands in. It cannot be inferred
   * here: the featured grid is 3-up at lg and the archive 2-up, so a single
   * hard-coded value would have one of them fetch a source too small for its
   * slot and render it soft.
   */
  sizes,
}: {
  entry: ArchiveItem;
  sizes: string;
}) {
  const links = Object.entries(entry.links).filter(
    ([, href]) => typeof href === "string" && href.length > 0,
  ) as [string, string][];

  /**
   * R9.6 — duration is a required field on the card but `context.duration` is
   * optional in the content model (§17.1). Falling back to the date range keeps
   * the requirement met for an entry that never filled it in, rather than
   * silently dropping it.
   */
  const duration =
    entry.context?.duration ??
    formatDateRange(entry.startDate, entry.endDate);

  return (
    <article className="bg-surface border-border relative flex h-full flex-col gap-s-4 rounded-[var(--radius)] border p-s-4 transition-colors duration-200 ease-out hover:border-text sm:p-s-6">
      {/* R10.6 — type and year, as the eyebrow. */}
      <div className="flex flex-wrap items-center gap-s-3">
        <Badge>{entry.type}</Badge>
        <span className="text-text-muted font-mono text-step-n1 tabular-nums">
          {startYear(entry.startDate)}
        </span>
      </div>

      <div className="flex flex-col gap-s-3">
        {/*
          The tile's one link into the case study — and, through the `::after`
          below, its only one anywhere on the card's surface.

          `after:inset-0` resolves against the `relative` <article>, so the link's
          hit area covers the whole tile while its own box stays the size of the
          title. That is the stretched-link pattern, and it is what makes "click
          the card to open the modal" work without wrapping the card in an
          anchor — which would nest the Code and GitHub links inside it, and
          nesting links is invalid HTML.

          The link itself must therefore NOT be `relative`: that would make it
          the positioning context and collapse the overlay back onto the title.

          R28.7 — `min-h-11` keeps this link, which measure.mjs checks, at 44px
          on its own box regardless of where the overlay reaches.
        */}
        <h3 className="text-step-1 font-semibold">
          <Link
            href={`/work/${entry.slug}`}
            className="text-text hover:text-accent inline-flex min-h-11 items-center no-underline transition-colors duration-200 ease-out after:absolute after:inset-0 after:content-['']"
          >
            {entry.title}
          </Link>
        </h3>

        <p className="text-text-muted max-w-[var(--measure)]">
          {entry.shortDescription}
        </p>

        {/* R9.6 — role and team size are the credibility signals. */}
        <p className="text-step-n1 text-text-muted">
          {entry.role} ·{" "}
          {entry.teamSize === 1 ? "Solo" : `Team of ${entry.teamSize}`} ·{" "}
          {duration}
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
      </div>

      {/*
        `mt-auto` is what puts the cover on a common baseline across a row: the
        grid stretches every tile in it to the same height, and this pushes the
        image to the foot of whichever one has the least text.
      */}
      <div className="mt-auto flex flex-col gap-s-4">
        <Image
          src={entry.cover}
          alt={entry.coverAlt}
          width={1600}
          height={1000}
          sizes={sizes}
          unoptimized={isPlaceholderSrc(entry.cover)}
          // R15.2 — a broken cover degrades to the page colour. The fixed ratio
          // keeps one row's images on one baseline and stops the tile reflowing
          // as they load (CLS, §30.1).
          className="bg-bg border-border aspect-16/10 w-full rounded-[var(--radius)] border object-cover"
        />

        <div className="flex items-end gap-s-4">
          {links.length > 0 ? (
            /*
              `relative z-10` is what keeps these clickable. The stretched link's
              overlay covers the entire tile, so anything that must still receive
              its own clicks has to be lifted above it.
            */
            <ul className="relative z-10 flex flex-wrap gap-s-4">
              {links.map(([key, href]) => (
                <li key={key}>
                  {/*
                    Evidence links, not conversion paths — so they carry an
                    underline rather than the accent (R26.1). Three tiles each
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
            The corner affordance, decorative on purpose. The card already has
            exactly one link into the case study — the title — and a second would
            be a duplicate destination for a screen reader. This says "there is
            more in here" visually; the stretched link underneath does the work.

            `ml-auto` rather than `justify-between` on the row, so the corner
            stays the corner on a card with no external links.

            `pointer-events-none` is load-bearing: without it the span would
            swallow the click and the tile would be dead in its bottom corner.
          */}
          <span
            aria-hidden="true"
            className="border-border text-text-muted pointer-events-none ml-auto flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-[var(--radius-pill)] border"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="h-5 w-5"
            >
              <path d="M10 4v12M4 10h12" />
            </svg>
          </span>
        </div>
      </div>
    </article>
  );
}
