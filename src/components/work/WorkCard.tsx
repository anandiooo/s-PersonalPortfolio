import Image from "next/image";
import Link from "next/link";

import { Badge } from "@/components/ui/Badge";
import type { ArchiveItem } from "@/lib/content";
import { isPlaceholderSrc } from "@/lib/placeholder";

/**
 * Work card — SRS §25, §9.3 and §10 (amended v3.1, v3.3).
 *
 * One tile, used by both sections of `/`. Until v3.1 this component switched
 * between a featured layout (cover beside text) and an archive row (year/type
 * column, cover, text); v3.1 collapsed all of them into the tile the design
 * reference specifies, because both callers now want the same shape and only the
 * grid around them differs. The grid is the parent's business, so the parent
 * owns `sizes` too.
 *
 * R9.6 / R10.6 (amended v3.3) — type and year in the eyebrow, then title,
 * one-liner, technologies, cover. v3.3 took the other two blocks off, because
 * six of them made the tile read as a résumé rather than as a work card:
 *
 *   - **role / team / duration.** §11.1's hero states all three, so the line was
 *     the same facts twice, one click apart.
 *   - **outcome.** The one field with no second home. It is still in the
 *     frontmatter and still validated (§17.1, §34 — every entry states a number
 *     or states what shipped), and each entry's `## Result` section carries the
 *     substance in the body. So the site loses nothing; the card does.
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
  /**
   * v3.4 — the archive's tile, one notch smaller than the featured one.
   *
   * §10's archive is an index and §9.3's featured row is a pitch, so the two
   * want different densities: the archive is read by scanning, and every entry
   * visible at once is one the reader does not have to go looking for.
   * R26.6 asks for exactly this — "where an entry has weak imagery, reduce
   * whitespace rather than inflating the layout around it" — and every cover on
   * this site is still a placeholder, so the tiles that surround them are the
   * thing to tighten.
   *
   * Not a uniform scale-down. Three things move and one deliberately does not:
   *
   *   - the padding and inner gaps step down, so the tile loses frame rather
   *     than content;
   *   - the one-liner steps down to the metadata size, which is what makes the
   *     title the only large thing on the card (R26.2 wants hierarchy from the
   *     type scale, and this is where the scale has room to say it);
   *   - the cover goes 16/10 → 16/9. A tile in a three-column grid is narrower
   *     than the text inside it wants to be, so the image gives up height, not
   *     width;
   *   - the title keeps its step. Shrinking it with everything else would scale
   *     the card without changing what it says — and the title is the one thing
   *     on the tile a reader is actually looking for.
   *
   * Everything the card must carry is unchanged: R9.6/R10.6's field list,
   * R9.7's technologies, the badge, the hover, the stretched link and the `z-10`
   * on the evidence links. Only their frame is smaller.
   */
  dense = false,
  /**
   * v3.8 — the card's title is a heading, and which heading depends on where the
   * card lands. R29.2 forbids skipping a level, and the two callers sit at
   * different depths:
   *
   *   `/`         section heading `h2` ("01 Work") → card `h3`. The default.
   *   `/work` and the archive modal → the page's `h1` is "All work" (or, in the
   *               modal, `/`'s hero `h1` behind it), so the cards are `h2`.
   *
   * Before v3.8 the archive was inside `/`'s work section and shared the preview's
   * level, so this was hard-coded. It is a prop now because the two lists have
   * genuinely different parents — threading it through `WorkArchive` is one prop
   * and no client cost, where the alternative was a duplicate card component.
   */
  headingLevel = 3,
}: {
  entry: ArchiveItem;
  sizes: string;
  dense?: boolean;
  headingLevel?: 2 | 3;
}) {
  const links = Object.entries(entry.links).filter(
    ([, href]) => typeof href === "string" && href.length > 0,
  ) as [string, string][];

  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <article
      className={[
        "bg-surface border-border relative flex h-full flex-col rounded-[var(--radius)] border",
        "transition-colors duration-200 ease-out hover:border-text",
        dense ? "gap-s-3 p-s-4" : "gap-s-4 p-s-4 sm:p-s-6",
      ].join(" ")}
    >
      {/* R9.6 / R10.6 — type and year, as the eyebrow. */}
      <div className="flex flex-wrap items-center gap-s-3">
        <Badge>{entry.type}</Badge>
        <span className="text-text-muted font-mono text-step-n1 tabular-nums">
          {entry.year}
        </span>
      </div>

      <div
        className={
          dense ? "flex flex-col gap-s-2" : "flex flex-col gap-s-3"
        }
      >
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
        <Heading className="text-step-1 font-semibold">
          <Link
            href={`/work/${entry.slug}`}
            className="text-text hover:text-accent inline-flex min-h-11 items-center no-underline transition-colors duration-200 ease-out after:absolute after:inset-0 after:content-['']"
          >
            {entry.title}
          </Link>
        </Heading>

        <p
          className={[
            "text-text-muted max-w-[var(--measure)]",
            // v3.4 — see `dense` above: the one-liner is what steps down.
            dense ? "text-step-n1" : "",
          ].join(" ")}
        >
          {entry.shortDescription}
        </p>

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
      <div
        className={
          dense
            ? "mt-auto flex flex-col gap-s-3"
            : "mt-auto flex flex-col gap-s-4"
        }
      >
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
          className={[
            "bg-bg border-border w-full rounded-[var(--radius)] border object-cover",
            dense ? "aspect-16/9" : "aspect-16/10",
          ].join(" ")}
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
