"use client";

import { useCallback, useEffect, useLayoutEffect, useState } from "react";

import { WorkCard } from "@/components/work/WorkCard";
import {
  ARCHIVE_COUNT_ATTR,
  ARCHIVE_ITEM_ATTR,
  PREFILTER_STYLE_ID,
} from "@/components/work/ArchivePrefilter";
import type { ArchiveItem } from "@/lib/content";

/**
 * Work archive list — SRS §10, R10.1–R10.7, R29.6.
 *
 * Why this is a client component, and why it does not use `useSearchParams`:
 *
 *   R7.1  requires `/` to be statically generated. Reading `searchParams` in
 *         the page — or calling `useSearchParams()` — opts the route out of
 *         static rendering.
 *   R10.3 requires client-side filtering with no route change and no refetch.
 *         So the URL is updated with `history.replaceState`, never `router.push`.
 *   R10.4 requires a deep link to render correctly on first paint.
 *   R29.8 requires the full list to be present with JavaScript disabled.
 *
 * The list is server-prerendered into the HTML, so it is complete without
 * JavaScript. First paint is handled by `ArchivePrefilter`, not by this
 * component: a layout effect is the earliest React can act, and that is still
 * after hydration — long after the browser has painted the unfiltered list. See
 * the note in `ArchivePrefilter.tsx`.
 *
 * This component takes over on mount: it reads the same query string into state
 * and removes the prefilter's stylesheet, so from then on React is the only
 * thing deciding what is visible.
 */

type Filter = { type: string | null; year: string | null };

/**
 * `next/image` sizes for a tile in this list's grid — 2-up from sm. The section
 * owns the grid, so the section owns this; a tile cannot infer its own cell.
 */
const CARD_SIZES = "(max-width: 640px) 100vw, 50vw";

const NO_FILTER: Filter = { type: null, year: null };

/**
 * React warns when `useLayoutEffect` runs during the server prerender of a
 * client component. It never actually runs there, so `useEffect` is a safe
 * stand-in on the server and the timing guarantee is kept in the browser.
 */
const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

/** R10.4 — the URL is the source of truth for the initial filter. */
function readFilter(): Filter {
  if (typeof window === "undefined") return NO_FILTER;
  const params = new URLSearchParams(window.location.search);
  return { type: params.get("type"), year: params.get("year") };
}

/** R10.2 — the filter state written back to the URL. */
function toUrl(filter: Filter): string {
  const params = new URLSearchParams();
  if (filter.type) params.set("type", filter.type);
  if (filter.year) params.set("year", filter.year);
  const query = params.toString();
  return query
    ? `${window.location.pathname}?${query}`
    : window.location.pathname;
}

function Chip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      // R29.6 — chips expose aria-pressed, so the active filter is announced
      // rather than only implied by colour.
      aria-pressed={active}
      onClick={onClick}
      className={[
        "inline-flex min-h-11 items-center rounded-[var(--radius-pill)] border px-s-4 text-step-n1",
        "transition-colors duration-200 ease-out",
        active
          ? "border-accent bg-accent text-white"
          : "border-border text-text-muted hover:border-text hover:text-text",
      ].join(" ")}
    >
      {label}
    </button>
  );
}

export function WorkArchive({
  entries,
  types,
  years,
}: {
  entries: ArchiveItem[];
  /** R10.2 — only types that actually occur, so no chip ever returns nothing. */
  types: ArchiveItem["type"][];
  years: number[];
}) {
  const [filter, setFilter] = useState<Filter>(NO_FILTER);

  // R10.4 — the prefilter decided the first frame; this adopts its state and
  // then hands visibility to React. Runs in a layout effect so the handover
  // happens before the next paint, with no frame where neither is in charge.
  useIsomorphicLayoutEffect(() => {
    const initial = readFilter();
    // Guarded so the common unfiltered case does not re-render on mount.
    if (initial.type || initial.year) setFilter(initial);
    document.getElementById(PREFILTER_STYLE_ID)?.remove();
  }, []);

  // Back and forward must move the filter too, not just the address bar.
  useEffect(() => {
    const onPopState = () => setFilter(readFilter());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const apply = useCallback((next: Filter) => {
    setFilter(next);
    // R10.3 — no route change, no refetch, no scroll jump.
    window.history.replaceState(null, "", toUrl(next));
  }, []);

  // Chips toggle: pressing the active chip clears that dimension, which is the
  // quickest way back to everything.
  const toggleType = (type: string) =>
    apply({ ...filter, type: filter.type === type ? null : type });

  const toggleYear = (year: number) =>
    apply({
      ...filter,
      year: filter.year === String(year) ? null : String(year),
    });

  const visible = entries.filter(
    (entry) =>
      (!filter.type || entry.type === filter.type) &&
      (!filter.year || String(entry.year) === filter.year),
  );

  const isFiltered = filter.type !== null || filter.year !== null;

  return (
    <>
      {/*
        One hairline, not two. This strip carried `border-y` while it sat
        directly under the page h1; now that a `SectionHeading` opens the section
        above it, the top rule was a third line inside 100px doing what the gap
        and the heading's own hairline already do (R26.2). The bottom rule stays:
        it separates the controls from what they control.
      */}
      <div className="border-border flex flex-col gap-s-4 border-b py-s-6">
        <div
          role="group"
          aria-label="Filter by type"
          className="flex flex-wrap items-center gap-s-2"
        >
          {types.map((type) => (
            <Chip
              key={type}
              label={type}
              active={filter.type === type}
              onClick={() => toggleType(type)}
            />
          ))}
        </div>

        <div
          role="group"
          aria-label="Filter by year"
          className="flex flex-wrap items-center gap-s-2"
        >
          {years.map((year) => (
            <Chip
              key={year}
              label={String(year)}
              active={filter.year === String(year)}
              onClick={() => toggleYear(year)}
            />
          ))}
        </div>
      </div>

      <p
        aria-live="polite"
        {...{ [ARCHIVE_COUNT_ATTR]: "" }}
        className="text-text-muted mt-s-6 text-step-n1"
      >
        {isFiltered
          ? `${visible.length} of ${entries.length} entries`
          : `${entries.length} entries`}
      </p>

      {/* R10.5 — an empty result explains itself and offers the way out. Set in
          type and space rather than as a dashed panel (R26.2). */}
      {visible.length === 0 ? (
        <div className="border-border mt-s-8 flex flex-col items-start gap-s-4 border-t pt-s-12">
          <p className="text-step-2 font-semibold">
            Nothing matches that combination.
          </p>
          <p className="text-text-muted max-w-[var(--measure)]">
            This archive holds every entry — the filter is the only thing
            narrowing it.
          </p>
          <button
            type="button"
            onClick={() => apply(NO_FILTER)}
            className="border-border hover:border-text inline-flex min-h-11 items-center rounded-[var(--radius-pill)] border px-s-6 text-step-0 font-medium transition-colors duration-200 ease-out"
          >
            Reset filters
          </button>
        </div>
      ) : (
        // R10.7 — every entry is rendered. There is no pagination in V1.
        //
        // v3.1 — 2-up from sm, one column below. The tiles are taller than the
        // index rows they replaced, so the archive is three rows of two rather
        // than a list; R10.6's field list is unchanged.
        <ul className="mt-s-8 grid gap-s-6 sm:grid-cols-2">
          {visible.map((entry) => (
            // The data attributes are what the R10.4 prefilter selects on. They
            // stay after hydration: they cost nothing and keep the markup and
            // the injected rule describing the same thing.
            <li
              key={entry.slug}
              {...{ [ARCHIVE_ITEM_ATTR]: "" }}
              data-type={entry.type}
              data-year={entry.year}
            >
              <WorkCard entry={entry} sizes={CARD_SIZES} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
