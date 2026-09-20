"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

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
 *   R7.1  requires the routes that render it to be statically generated.
 *         Reading `searchParams` in a page — or calling `useSearchParams()` —
 *         opts the route out of static rendering.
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
 * v3.5–v3.7 this list lived inside `/`'s work section, behind a `<details>` and
 * then beside a preview, and it carried the machinery for deciding which of the
 * two views was on screen. v3.8 moved it to a route of its own (`/work`), where
 * it is the only list and there is nothing to choose between: the `data-filtered`
 * marker, the `previewSlugs` prop, the `toggle` listener that reset the filter on
 * collapse and the `data-archive-preview` attribute are all gone.
 *
 * This component takes over on mount: it reads the same query string into state
 * and removes the prefilter's stylesheet, so from then on React is the only
 * thing deciding what is visible.
 */

type Filter = { type: string | null; year: string | null };

/**
 * `next/image` sizes for a tile in this list's grid.
 *
 * v3.8 — 4-up from lg, in the archive modal's wider frame rather than the
 * section's three columns. This is why `sizes` is owned by the list rather than
 * by the card: the same tile lands in a 3-up section grid on `/` and a 4-up modal
 * grid here, and `next/image` cannot infer its own cell.
 */
const CARD_SIZES = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw";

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

/**
 * One filter control — a native `<select>` (v3.3, replacing the chip rows).
 *
 * Native rather than a custom listbox: it arrives with keyboard handling,
 * type-ahead, the OS picker on touch and its own announcement to a screen
 * reader, and remaking that is a focus trap, an outside-click handler and a
 * roving tabindex to reproduce what the platform already ships.
 *
 * State is carried by contrast, not by the accent. R26.1 keeps the accent for
 * links and CTAs, so an active control reads full-contrast against the muted
 * placeholder — and R29.9 is satisfied outright, because the control *spells
 * out* its value ("product", "2026") rather than only tinting for it.
 *
 * `appearance-none` plus the chevron is the entire restyle: the pulldown arrow
 * is the one part of a `<select>` the design language cannot reach.
 */
function Select({
  label,
  value,
  placeholder,
  options,
  onChange,
}: {
  /** The accessible name — "Filter by type". There is no visible label. */
  label: string;
  value: string;
  placeholder: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <span className="relative inline-flex items-center">
      <select
        // R29.6 (amended v3.3) — the control's own value is what announces the
        // active filter; a native select needs no aria-pressed to do it.
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={[
          // R28.7 — min-h-11 keeps the target at 44px. `measure.mjs` measures
          // `a[href], button`, so this control is not in its audit; the height
          // is here because the requirement is about fingers, not about the
          // script that checks it.
          "bg-bg min-h-11 cursor-pointer appearance-none rounded-[var(--radius-pill)] border py-s-2 pr-s-8 pl-s-4 text-step-n1",
          "transition-colors duration-200 ease-out",
          value
            ? "border-text text-text"
            : "border-border text-text-muted hover:border-text hover:text-text",
        ].join(" ")}
      >
        {/* The empty value is "no filter on this dimension", which is what
            R10.5's reset returns to. */}
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {/* Decorative — the `<select>` beside it is the control and is named. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="text-text-muted pointer-events-none absolute right-s-4 h-4 w-4"
      >
        <path d="M6 8l4 4 4-4" />
      </svg>
    </span>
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
  const rootRef = useRef<HTMLDivElement>(null);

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

  const visible = entries.filter(
    (entry) =>
      (!filter.type || entry.type === filter.type) &&
      (!filter.year || String(entry.year) === filter.year),
  );

  const isFiltered = filter.type !== null || filter.year !== null;

  return (
    <>
      {/*
        One row: what is being shown on the left, what narrows it on the right.
        Until v3.3 this was two chip rows with the count underneath them; the
        count and the controls answer the same question in the same breath, so
        they belong on one line (R26.2). `flex-wrap` drops the selects below the
        count rather than beside it once the row runs out of width.
      */}
      <div
        ref={rootRef}
        className="flex flex-wrap items-center justify-between gap-s-4"
      >
        <p
          aria-live="polite"
          {...{ [ARCHIVE_COUNT_ATTR]: "" }}
          className="text-text-muted text-step-n1"
        >
          {isFiltered
            ? `${visible.length} of ${entries.length} entries`
            : `${entries.length} entries`}
        </p>

        {/*
          Two controls, not one. R10.4's deep link carries a type and a year at
          once (`/work?year=2025&type=ai`), and a single `<select>` with
          both sets as option groups could only ever hold one of them — it would
          render a correctly filtered list whose control misreported the state.
        */}
        <div className="flex flex-wrap items-center gap-s-2">
          <Select
            label="Filter by type"
            value={filter.type ?? ""}
            placeholder="All types"
            options={types.map((type) => ({ value: type, label: type }))}
            onChange={(value) => apply({ ...filter, type: value || null })}
          />
          <Select
            label="Filter by year"
            value={filter.year ?? ""}
            placeholder="All years"
            options={years.map((year) => ({
              value: String(year),
              label: String(year),
            }))}
            onChange={(value) => apply({ ...filter, year: value || null })}
          />
        </div>
      </div>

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
        // than a list. R10.6's field list changed in v3.3 (§9.3), which is the
        // card's business, not this list's.
        //
        // v3.4 — 3-up from lg, and the tile itself is the denser one (`dense`).
        //
        // v3.8 — 4-up from lg, because the archive now renders in a frame wider
        // than the page column (the modal's 1200px card). Fifteen entries are
        // four rows rather than five, and the tiles are smaller than they were:
        // this is an index the reader scans, so more entries per row is the
        // point. `CARD_SIZES` above moved with the columns.
        //
        // `headingLevel={2}` on the cards: this list is only ever the archive,
        // whose route has an `h1` of its own, where the preview's tiles sit under
        // a section `h2` and stay `h3` (R29.2). See `WorkCard`.
        <ul className="mt-s-8 grid gap-s-6 sm:grid-cols-2 lg:grid-cols-4">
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
              <WorkCard entry={entry} sizes={CARD_SIZES} dense headingLevel={2} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
