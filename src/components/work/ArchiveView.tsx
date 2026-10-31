import Link from "next/link";

import { WorkCard } from "@/components/work/WorkCard";
import type { ArchiveItem } from "@/lib/content";
import { filterHref, filterWork, type WorkFilters } from "@/lib/workFilter";
import { site } from "@site";

/**
 * The `/work` archive body — SRS §10, R10.1–R10.3.
 *
 * Pure (no hooks), so it renders both as the server-prerendered Suspense
 * fallback and inside the client `WorkArchive` once the query string is known.
 *
 * Filter chips are links to `/work?year=&type=`, so every filtered view is a
 * shareable URL (R10.2) and Trajectory can deep-link to a year (R9.10).
 *
 * v4.0 (HIG):
 *   - selected state carries a check and weight, not just a fill
 *     (color.md › Inclusive color, toggles.md › Best practices), and maps to
 *     system Highlight colours under forced colours;
 *   - each row is a labelled group, not a navigation landmark
 *     (segmented-controls.md: introductory text clarifies the purpose);
 *   - `pending` (the prerendered fallback) selects nothing and announces
 *     nothing, so a deep link never paints a state the URL contradicts
 *     (loading.md › Best practices).
 */
const SIZES = "(min-width: 1024px) 18rem, (min-width: 640px) 50vw, 100vw";

const chipClass = (selected: boolean) =>
  [
    "inline-flex min-h-11 items-center gap-s-2 rounded-[var(--radius-pill)] border px-s-4 text-step-n1 no-underline transition-colors duration-200 ease-out",
    selected
      ? "bg-accent border-accent text-surface font-semibold forced-colors:border-[Highlight] forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]"
      : "border-border text-text hover:border-text hover:bg-surface",
  ].join(" ");

function Check() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-3.5 w-3.5 shrink-0"
    >
      <path d="M3.5 8.5 6.5 11.5 12.5 5" />
    </svg>
  );
}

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
        {selected ? <Check /> : null}
        {children}
      </Link>
    </li>
  );
}

function FilterGroup({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div role="group" aria-labelledby={id} className="flex flex-col gap-s-2">
      <span id={id} className="text-text-muted font-mono text-step-n1 tracking-wide uppercase">
        {label}
      </span>
      <ul className="flex flex-wrap items-center gap-s-2">{children}</ul>
    </div>
  );
}

export function ArchiveView({
  entries,
  years,
  types,
  filters,
  pending = false,
}: {
  entries: ArchiveItem[];
  years: number[];
  types: ArchiveItem["type"][];
  filters: WorkFilters<ArchiveItem["type"]>;
  /** The prerendered fallback, before the query string is known. */
  pending?: boolean;
}) {
  const shown = filterWork(entries, filters);
  const copy = site.workArchive;
  const sel = (on: boolean) => !pending && on;

  return (
    <div className="flex flex-col gap-s-8">
      <div className="flex flex-col gap-s-6">
        <FilterGroup id="filter-year" label={copy.filterYear}>
          <Chip href={filterHref({ ...filters, year: null })} selected={sel(filters.year === null)}>
            {copy.allYears}
          </Chip>
          {years.map((year) => (
            <Chip
              key={year}
              href={filterHref({ ...filters, year })}
              selected={sel(filters.year === year)}
            >
              {year}
            </Chip>
          ))}
        </FilterGroup>
        <FilterGroup id="filter-type" label={copy.filterType}>
          <Chip href={filterHref({ ...filters, type: null })} selected={sel(filters.type === null)}>
            {copy.allTypes}
          </Chip>
          {types.map((type) => (
            <Chip
              key={type}
              href={filterHref({ ...filters, type })}
              selected={sel(filters.type === type)}
            >
              <span className="capitalize">{type}</span>
            </Chip>
          ))}
        </FilterGroup>
      </div>

      {pending ? (
        <p className="text-text-muted text-step-n1">&nbsp;</p>
      ) : (
        <p className="text-text-muted text-step-n1" aria-live="polite">
          {shown.length} of {entries.length} projects
        </p>
      )}

      {shown.length > 0 ? (
        <ul
          aria-busy={pending ? "true" : undefined}
          className="grid gap-s-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {shown.map((entry) => (
            <li key={entry.slug}>
              <WorkCard entry={entry} sizes={SIZES} headingLevel={2} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-text-muted py-s-12">
          {copy.empty}{" "}
          <Link
            href="/work"
            scroll={false}
            className="hover:decoration-accent text-text inline-flex min-h-11 items-center underline underline-offset-4"
          >
            {copy.clear}
          </Link>
        </p>
      )}
    </div>
  );
}
