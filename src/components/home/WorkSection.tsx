import { SectionHeading } from "@/components/ui/SectionHeading";
import { ArchivePrefilter } from "@/components/work/ArchivePrefilter";
import { WorkArchive } from "@/components/work/WorkArchive";
import { WorkCard } from "@/components/work/WorkCard";
import {
  getAllTypes,
  getAllWork,
  getAllYears,
  getPreviewWork,
  toArchiveItem,
} from "@/lib/content";

/**
 * `next/image` sizes for a tile in this section's grid — 3-up at lg, 2-up from
 * sm, one column below that. Owned here because the grid is owned here; see the
 * note in `WorkCard`.
 *
 * Both grids in this section are the same shape, so they share the value. They
 * differ in density, not in columns: the preview is a pitch and takes the large
 * tile, the archive is an index and takes the `dense` one (§10).
 */
const CARD_SIZES = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw";

/**
 * Work — SRS §9.3 and §10, merged (amended v3.5, v3.6). R9.5–R9.8, R10.1–R10.8.
 *
 * This was two numbered sections: `01 LATEST WORK` (three pinned entries) and
 * `02 ALL OF MY WORK` (the same archive, all fifteen). A reader met the work,
 * then met it again, and the second heading's only job was to say "and here is
 * the rest of it" — one body of work presented as two lists.
 *
 * There is one section now, holding one collection, and nothing is drawn twice:
 *
 *   closed   01 Work · six tiles · "View all work →"
 *   open     01 Work · the same six, unmoved, then the remaining nine ·
 *                     count, type and year selects
 *   filtered 01 Work · the archive alone, narrowed across all fifteen
 *
 * **The six stay where they are and the rest arrives beneath them** (v3.6;
 * v3.5 swapped the preview out instead). The control discloses a body of work
 * rather than replacing one list with another, so nothing the reader was looking
 * at moves when they press it, and the section reads as one grid filling in.
 *
 * **The archive still lists all fifteen.** Filtering has to be able to reach
 * every entry — `WorkArchive` narrows the same collection the preview was drawn
 * from, and an `ai` filter that showed only the ai entries which happened to
 * miss the top six would be the filter lying about what it covers. So the six
 * are in the list too, marked `data-archive-preview`, and `globals.css` hides
 * them while no filter is active: two views, never the same project twice.
 *
 * **The disclosure is a native `<details>`.** It brings the toggle, the
 * expanded state it announces, keyboard operation and its own focus handling
 * with it, so this costs no client component (R25.1 stays at two of three) and
 * R29.8 holds — with JavaScript off the summary still opens and all fifteen
 * entries are readable, six here and nine below. v3.1 removed `Reveal` from this
 * page precisely because R27.6 forbids an entrance animation on something that
 * can sit above the fold, so there is no such animation here either; the only
 * motion is the label swap and the 200ms chevron rotation, both of which
 * `prefers-reduced-motion` already collapses globally (§27.4).
 *
 * **`id="archive"` stays.** R8.5's nav targets `#work`; `#archive` is what the
 * Trajectory strip, the 404 and the case study's back link point at, and it is
 * the id `ArchivePrefilter` opens the disclosure by. It moved from the old
 * section wrapper onto the `<details>`, so `/#archive` now lands on the control
 * that opens it rather than on a heading above it.
 *
 * `id="work"` is unchanged and still the nav's second target — "Work" means this
 * section, and it is also the landing point of the retired `/work` route's 301.
 *
 * Server component. The MDX metadata is read at build time (§24.1) and only
 * `WorkArchive` hydrates, as it did before.
 */
export function WorkSection({ index }: { index?: string }) {
  const entries = getAllWork().map(toArchiveItem);
  const preview = getPreviewWork().map(toArchiveItem);
  const types = getAllTypes();
  const years = getAllYears();

  // Fewer entries than the preview holds means the preview *is* the archive.
  // Rendering both would put the same tiles on the page twice and offer a
  // disclosure that reveals nothing, so this state renders the archive alone.
  // It is unreachable on the current content and exists so that trimming the
  // archive does not produce a duplicate list or a summary that does nothing.
  const hasMore = entries.length > preview.length;

  const archive = (
    <>
      {/* R10.4 — must precede the list it hides. See `ArchivePrefilter`, which
          also opens this section's disclosure on a filtered deep link and marks
          the section as filtered so the preview steps out of the way with it. */}
      <ArchivePrefilter />
      <WorkArchive
        entries={entries}
        // The six this section already draws above. Only meaningful when there
        // is a preview to duplicate; the branch below passes none.
        previewSlugs={hasMore ? preview.map((entry) => entry.slug) : []}
        types={types}
        years={years}
      />
    </>
  );

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      data-work
      className="flex flex-col gap-s-12"
    >
      <SectionHeading id="work-heading" index={index}>
        Work
      </SectionHeading>

      <div className="flex flex-col gap-s-6">
        {hasMore ? (
          <>
            <ul
              data-work-preview
              className="grid gap-s-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {preview.map((entry) => (
                <li key={entry.slug}>
                  <WorkCard entry={entry} sizes={CARD_SIZES} />
                </li>
              ))}
            </ul>

            {/*
              The disclosure. `<summary>` is the control, so it carries no
              `role` and no `aria-expanded` — the element has both already, and
              a second one would announce the state twice.

              `list-none` plus the `::-webkit-details-marker` rule remove the
              platform triangle; the chevron replaces it. `group/archive` is
              what lets the two labels and the chevron follow the open state
              without any JavaScript.

              A hairline `border-t` separates the exit from the last preview
              tile, as it did on the v3.4 row this replaces. It is the same row,
              same weight, same place — only the two labels swap now. When a
              filter is active the preview is hidden and the archive has come up
              to sit under the section heading, so the rule would be separating
              nothing: it goes transparent, keeping its 1px of layout so
              filtering does not shift the row (R15.2).
            */}
            <details id="archive" className="group/archive">
              <summary
                className={[
                  "border-border hover:border-accent flex cursor-pointer flex-wrap",
                  "items-baseline justify-between gap-s-2 border-t py-s-6",
                  // R28.7's floor is 44px; the padding alone clears it.
                  "group-open/archive:border-transparent",
                  "list-none transition-colors duration-200 ease-out",
                  "[&::-webkit-details-marker]:hidden",
                ].join(" ")}
              >
                <span className="text-step-2 flex items-baseline gap-s-2 font-semibold">
                  <span className="group-open/archive:hidden">View all work</span>
                  <span className="hidden group-open/archive:inline">
                    Show fewer
                  </span>
                  {/* Decorative: the label beside it already says which way the
                      content goes, and the `<details>` announces the state. */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    className="h-4 w-4 self-center transition-transform duration-200 ease-out group-open/archive:rotate-180"
                  >
                    <path d="M6 8l4 4 4-4" />
                  </svg>
                </span>

                <span className="text-text-muted text-step-n1">
                  All {entries.length} projects, newest first
                </span>
              </summary>

              {/*
                `pt-s-8` and no gap: the archive's own children carry their
                spacing (`WorkArchive` puts `mt-s-8` under the count row), so a
                flex column with a gap here would double it.
              */}
              <div className="pt-s-8">{archive}</div>
            </details>
          </>
        ) : (
          <div id="archive">{archive}</div>
        )}
      </div>
    </section>
  );
}
