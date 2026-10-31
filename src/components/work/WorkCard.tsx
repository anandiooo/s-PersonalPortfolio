import Image from "next/image";
import Link from "next/link";

import { Badge } from "@/components/ui/Badge";
import type { ArchiveItem } from "@/lib/content";
import { linkLabel, visibleLinks } from "@/lib/links";
import { isPlaceholderSrc } from "@/lib/placeholder";

/**
 * Work card — SRS §9.3 / §10, R9.6–R9.7, R10.6.
 *
 * One tile shared by the home preview and the `/work` archive. Server-compatible
 * (no hooks); it is also rendered inside the client `WorkArchive`, which is why
 * it imports only types and import-free helpers.
 *
 * The title link is stretched over the tile (`after:inset-0`), so the whole card
 * opens the case study without nesting the evidence links inside an anchor.
 * The evidence links sit above the overlay with `relative z-10`.
 */
export function WorkCard({
  entry,
  sizes,
  headingLevel = 3,
}: {
  entry: ArchiveItem;
  /** `next/image` sizes for the grid cell the tile lands in. */
  sizes: string;
  /** R29.2 — h3 under a section h2 on `/`, h2 under the page h1 on `/work`. */
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const links = visibleLinks(entry.links);

  return (
    <article className="bg-surface border-border hover:border-text has-[a[data-card-link]:focus-visible]:outline-accent has-[a[data-card-link]:focus-visible]:outline-2 has-[a[data-card-link]:focus-visible]:outline-offset-2 relative flex h-full flex-col gap-s-4 rounded-[var(--radius)] border p-s-4 transition-colors duration-200 ease-out sm:p-s-6">
      <div className="flex flex-wrap items-center gap-s-3">
        <Badge>{entry.type}</Badge>
        <span className="text-text-muted font-mono text-step-n1 tabular-nums">
          {entry.year}
        </span>
      </div>

      <div className="flex flex-col gap-s-3">
        <Heading className="text-step-1 font-semibold">
          <Link
            href={`/work/${entry.slug}`}
            data-card-link
            // v4.0 — focus-and-selection.md: highlight the item in a
            // collection, not its title; the article carries the ring.
            className="text-text hover:text-accent focus-visible:outline-none inline-flex min-h-11 items-center no-underline transition-colors duration-200 ease-out after:absolute after:inset-0 after:content-['']"
          >
            {entry.title}
          </Link>
        </Heading>
        <p className="text-text-muted max-w-[var(--measure)]">
          {entry.shortDescription}
        </p>
        {/* The result, when the entry states one — proof of impact. */}
        {entry.outcome ? (
          <p className="text-text border-border max-w-[var(--measure)] border-l-2 pl-s-3 text-step-n1">
            {entry.outcome}
          </p>
        ) : null}
        {entry.technologies.length > 0 ? (
          <p className="text-text-muted font-mono text-step-n1">
            {entry.technologies.join(" · ")}
          </p>
        ) : null}
      </div>

      <div className="mt-auto flex flex-col gap-s-4">
        <Image
          src={entry.cover}
          alt={entry.coverAlt}
          width={1600}
          height={1000}
          sizes={sizes}
          unoptimized={isPlaceholderSrc(entry.cover)}
          className="bg-bg border-border aspect-16/10 w-full rounded-[var(--radius)] border object-cover"
        />

        {links.length > 0 ? (
          <ul className="relative z-10 flex flex-wrap gap-s-4">
            {links.map(([key, href]) => {
              const label = linkLabel(key);
              return (
                <li key={key}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${label} for ${entry.title} (opens in a new tab)`}
                    className="hover:decoration-accent text-text-muted hover:text-text inline-flex min-h-11 min-w-11 items-center text-step-n1 underline decoration-1 underline-offset-4 transition-colors duration-200 ease-out"
                  >
                    {label}
                  </a>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    </article>
  );
}
