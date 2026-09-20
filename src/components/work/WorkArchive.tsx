"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { WorkCard } from "@/components/work/WorkCard";
import {
  ARCHIVE_COUNT_ATTR,
  ARCHIVE_FILTERED_ATTR,
  ARCHIVE_ITEM_ATTR,
  ARCHIVE_PREVIEW_ATTR,
  ARCHIVE_SECTION_ATTR,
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
 * v3.5 — this list sat behind the disclosure and was not rendered at all while
 * it was closed. v3.6 put it on the page as the section's second half. v3.7
 * made it the *only* list whenever the control is open or a filter is set, which
 * is one condition rather than two: the six it shares with the preview are still
 * in here, marked, so a filter can reach every entry, and the CSS that decides
 * between the two views keys off an attribute on the section — this component is
 * what keeps that attribute true once React is running.
 *
 * This component takes over on mount: it reads the same query string into state
 * and removes the prefilter's stylesheet, so from then on React is the only
 * thing deciding what is visible.
 */

type Filter = { type: string | null; year: string | null };

/**
 * `next/image` sizes for a tile in this list's grid — 3-up from lg. The section
 * owns the grid, so the section owns this; a tile cannot infer its own cell.
 *
 * v3.4 — the third column is the main lever on card size. See `dense` in
 * `WorkCard` for what else moved.
 */
const CARD_SIZES =
  "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw";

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
  previewSlugs = [],
  types,
  years,
}: {
  entries: ArchiveItem[];
  /**
   * v3.6 — the slugs the preview above draws. They are marked in this list so
   * `globals.css` can hide them while the preview is the visible list; see the
   * note there for why they are in the list at all. Empty in the small-archive
   * branch, where `WorkSection` renders this list and no preview.
   */
  previewSlugs?: string[];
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

  /**
   * v3.6 — the section, not this list, is what the CSS switches on. Set here so
   * React owns it from hydration onwards; the prefilter owns it before that.
   *
   * v3.7 reads it together with the disclosure's own open state, which is why
   * this is still worth writing: `data-filtered` covers the filtered half of
   * "the archive is the visible list" and `details[open]` covers the other, and
   * only one of the two is something CSS cannot see for itself.
   */
  useIsomorphicLayoutEffect(() => {
    rootRef.current
      ?.closest(`[${ARCHIVE_SECTION_ATTR}]`)
      ?.toggleAttribute(ARCHIVE_FILTERED_ATTR, isFiltered);
  }, [isFiltered]);

  /**
   * v3.6 — collapsing ends the filtered view. A filter hides the preview and
   * leaves the archive as the only list, so closing the disclosure on top of one
   * would hide the list and the controls that undo it in the same gesture: the
   * section would be a heading and a row saying "View all work". §12 is that
   * collapsing returns the section to its initial state, so it does.
   *
   * `toggle` fires for opening too, and the open case is left alone.
   */
  useEffect(() => {
    const disclosure = rootRef.current?.closest("details");
    if (!disclosure) return;
    const onToggle = () => {
      if (!disclosure.open && isFiltered) apply(NO_FILTER);
    };
    disclosure.addEventListener("toggle", onToggle);
    return () => disclosure.removeEventListener("toggle", onToggle);
  }, [apply, isFiltered]);

  const previewed = new Set(previewSlugs);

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
          once (`/?year=2025&type=ai#archive`), and a single `<select>` with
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
        // Six entries now fit in two rows where they took three, which is §10's
        // archive doing its job: the reader scans an index rather than paging
        // through it. The gap is unchanged even though the columns are narrower
        // — the tiles shrank, the breathing room between them did not.
        <ul className="mt-s-8 grid gap-s-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((entry) => (
            // The data attributes are what the R10.4 prefilter selects on. They
            // stay after hydration: they cost nothing and keep the markup and
            // the injected rule describing the same thing.
            <li
              key={entry.slug}
              {...{ [ARCHIVE_ITEM_ATTR]: "" }}
              data-type={entry.type}
              data-year={entry.year}
              // v3.6 — drawn by the preview above, so hidden here while that
              // preview is the visible list. See `globals.css`.
              {...{
                [ARCHIVE_PREVIEW_ATTR]: previewed.has(entry.slug)
                  ? ""
                  : undefined,
              }}
            >
              <WorkCard entry={entry} sizes={CARD_SIZES} dense />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
