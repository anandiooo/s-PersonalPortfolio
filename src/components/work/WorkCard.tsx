import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";

import type { ArchiveItem } from "@/lib/content";
import { isPlaceholderSrc } from "@/lib/placeholder";

/**
 * Work card — SRS §9.3 / §10, R9.6–R9.7, R10.6.
 *
 * One tile shared by the home preview and the `<details>` list. Server
 * component (no hooks).
 *
 * v5 — a sneak peek: the cover, the title and one line of what
 * it is. The outcome, the stack and the evidence links moved off the card;
 * the case study carries all three. The title link is stretched over the
 * tile (`after:inset-0`), so the whole card opens the case study.
 *
 * v4.9 — the cover and the title are named view transitions
 * (`work-cover-<slug>`, `work-title-<slug>`). The case study names its own
 * cover and title the same way, so opening a card morphs them into place
 * instead of cutting to a new page. `default="none"` keeps them still during
 * every other transition. Names are unique per page because slugs are.
 */
export function WorkCard({
  entry,
  sizes,
  headingLevel = 3,
}: {
  entry: ArchiveItem;
  /** `next/image` sizes for the grid cell the tile lands in. */
  sizes: string;
  /** R29.2 — h3 under the home section h2. */
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <article className="group/card has-[a[data-card-link]:focus-visible]:outline-accent has-[a[data-card-link]:focus-visible]:outline-2 has-[a[data-card-link]:focus-visible]:outline-offset-4 relative flex h-full flex-col gap-s-4 rounded-[var(--radius)]">
      {/*
        The cover leads: the card is a sneak peek, so the picture does most of
        the talking. The frame clips and keeps the border; only the image
        inside scales on hover, so the hover area never moves. Tailwind v4's
        `hover:` only applies on devices that can hover.
      */}
      <ViewTransition
        name={`work-cover-${entry.slug}`}
        share={{ "open-case": "morph", default: "none" }}
        default="none"
      >
        <div className="bg-surface border-border group-hover/card:border-text overflow-hidden rounded-[var(--radius)] border transition-colors duration-200 ease-out">
          <Image
            src={entry.cover}
            alt={entry.coverAlt}
            width={1600}
            height={1000}
            sizes={sizes}
            unoptimized={isPlaceholderSrc(entry.cover)}
            className="aspect-16/10 w-full object-cover transition-[scale] duration-700 ease-[var(--ease-out-strong)] motion-safe:group-hover/card:scale-[1.05]"
          />
        </div>
      </ViewTransition>

      <div className="flex flex-col gap-s-1">
        <Heading className="text-step-1 font-semibold">
          <Link
            href={`/${entry.slug}`}
            data-card-link
            // Only opening a card morphs. Coming back (Back button, or the
            // header's `/#work`) carries no type, so it is the plain page fade.
            transitionTypes={["open-case"]}
            // The whole card is the click target; the article carries the
            // focus ring (focus-and-selection.md).
            className="text-text group-hover/card:text-accent focus-visible:outline-none inline-flex min-h-11 items-center gap-s-2 no-underline transition-colors duration-200 ease-out after:absolute after:inset-0 after:content-['']"
          >
            {/* The morph target hugs the text, so the title scales rather
                than stretching across the card's full width. */}
            <ViewTransition
              name={`work-title-${entry.slug}`}
              share={{ "open-case": "morph-text", default: "none" }}
              default="none"
            >
              <span className="inline-block">{entry.title}</span>
            </ViewTransition>
            <span
              aria-hidden="true"
              className="text-text-muted group-hover/card:text-accent inline-block transition-[color,translate] duration-300 ease-out motion-safe:group-hover/card:translate-x-1"
            >
              →
            </span>
          </Link>
        </Heading>
        {/* One line of what it is. The outcome, the stack and the links live
            on the case study. */}
        <p className="text-text-muted line-clamp-2 max-w-[var(--measure)]">
          {entry.shortDescription}
        </p>
      </div>
    </article>
  );
}
