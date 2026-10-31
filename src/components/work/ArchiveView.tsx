import Link from "next/link";

import { WorkCard } from "@/components/work/WorkCard";
import type { ArchiveItem } from "@/lib/content";
import { filterHref, filterWork, type WorkFilters } from "@/lib/workFilter";

/**
 * The `/work` archive body — SRS §10, R10.1–R10.3.
 *
 * Pure (no hooks), so it renders both as the server-prerendered Suspense
 * fallback (unfiltered, what a no-JS reader and a crawler get) and inside the
 * client `WorkArchive` once the query string is known.
 *
 * Filter chips are links to `/work?year=&type=`, so every filtered view is a
 * shareable URL (R10.2) and Trajectory can deep-link to a year (R9.10).
 */
const SIZES = "(min-width: 1024px) 18rem, (min-width: 640px) 50vw, 100vw";

const chipClass = (selected: boolean) =>
  [
    "inline-flex min-h-11 items-center rounded-[var(--radius-pill)] border px-s-4 font-mono text-step-n1 no-underline transition-colors duration-200 ease-out",
    selected
      ? "bg-accent border-accent text-surface"
      : "border-border text-text-muted hover:border-text hover:text-text",
  ].join(" ");

function Chip({
  href,
  selected,
  children,
}: {
  href: string;
  selected: boolean;
  children: React.ReactNode;
}) {
  return (
    <li>
      <Link
        href={href}
        scroll={false}
        aria-current={selected ? "true" : undefined}
        className={chipClass(selected)}
      >
        {children}
      </Link>
    </li>
  );
}

export function ArchiveView({
  entries,
  years,
  types,
  filters,
}: {
  entries: ArchiveItem[];
  years: number[];
  types: ArchiveItem["type"][];
  filters: WorkFilters<ArchiveItem["type"]>;
}) {
  const shown = filterWork(entries, filters);

  return (
    <div className="flex flex-col gap-s-8">
      <div className="flex flex-col gap-s-4">
        <nav aria-label="Filter by year">
          <ul className="flex flex-wrap items-center gap-s-2">
            <Chip href={filterHref({ ...filters, year: null })} selected={filters.year === null}>
              All years
            </Chip>
            {years.map((year) => (
              <Chip
                key={year}
                href={filterHref({ ...filters, year })}
                selected={filters.year === year}
              >
                {year}
              </Chip>
            ))}
          </ul>
        </nav>
        <nav aria-label="Filter by type">
          <ul className="flex flex-wrap items-center gap-s-2">
            <Chip href={filterHref({ ...filters, type: null })} selected={filters.type === null}>
              All types
            </Chip>
            {types.map((type) => (
              <Chip
                key={type}
                href={filterHref({ ...filters, type })}
                selected={filters.type === type}
              >
                {type}
              </Chip>
            ))}
          </ul>
        </nav>
      </div>

      <p className="text-text-muted font-mono text-step-n1" aria-live="polite">
        {shown.length} of {entries.length} projects
      </p>

      {shown.length > 0 ? (
        <ul className="grid gap-s-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((entry) => (
            <li key={entry.slug}>
              <WorkCard entry={entry} sizes={SIZES} headingLevel={2} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-text-muted py-s-12 text-center">
          No projects match these filters.{" "}
          <Link href="/work" scroll={false} className="hover:decoration-accent underline underline-offset-4">
            Clear filters
          </Link>
        </p>
      )}
    </div>
  );
}
