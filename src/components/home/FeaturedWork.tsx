import { SectionHeading } from "@/components/ui/SectionHeading";
import { WorkCard } from "@/components/work/WorkCard";
import { getFeaturedWork, toArchiveItem } from "@/lib/content";

/**
 * `next/image` sizes for a tile in this section's grid — 3-up at lg, 2-up from
 * sm, one column below that. Owned here because the grid is owned here; see the
 * note in `WorkCard`.
 */
const CARD_SIZES = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw";

/**
 * Featured work — SRS §9.3, R9.5–R9.8, and §9.1's ARCHIVE LINK (amended v2.2).
 *
 * R9.5 — exactly three entries, chosen by `priority: 1..3`. `getFeaturedWork()`
 * throws if the count is anything else, so a fourth priority or a missing one
 * fails the build rather than silently changing what the homepage shows.
 *
 * R9.8 — stacked vertically on mobile. It forbids a horizontal scroller, not a
 * grid, so the three tiles go 3-up at lg and 2-up from sm (v3.1).
 *
 * The section carried a `Reveal` on cards 2 and 3 until v3.1. R27.6 is the
 * reason it is gone: those cards are now *beside* the first one rather than
 * below it, so the row is one visual unit, and revealing two thirds of it while
 * the first sits solid reads as a glitch rather than as an entrance. The row can
 * also sit above the fold on a tall viewport, which is exactly what R27.6 says
 * must not animate.
 *
 * The section ends with the archive exit. It used to live in page.tsx between
 * this section and Trajectory, where it read as a heading-less section of its
 * own: the reader met "All work" after a section it had nothing to do with. It
 * is the way out for someone who has read the three entries and wants the rest,
 * so it belongs to the entries — as the section's last row, under its own `01`.
 *
 * `id="work"` is the nav's second target (R8.5) and the landing point of the
 * retired `/work` route's 301. It is on this section rather than on the archive
 * below because "Work" means the selected entries; the archive is what the exit
 * row at the foot of this section is for.
 */
export function FeaturedWork() {
  const entries = getFeaturedWork();

  return (
    <section
      id="work"
      aria-labelledby="featured-heading"
      className="flex flex-col gap-s-12"
    >
      <SectionHeading id="featured-heading" index="01">
        Latest Work
      </SectionHeading>

      <ul className="grid gap-s-6 sm:grid-cols-2 lg:grid-cols-3">
        {entries.map((entry) => (
          <li key={entry.slug}>
            <WorkCard entry={toArchiveItem(entry)} sizes={CARD_SIZES} />
          </li>
        ))}
      </ul>

      {/*
        The archive exit — §9.1's ARCHIVE LINK, moved here from page.tsx in v2.2
        and retargeted in v3.0. It pointed at the `/work` route; the archive is
        now the section immediately below this one, so it points at that
        section's anchor.

        v3.4 — the label is "All of My Work", matching the heading of the
        section it opens. It read "All work" while that heading read
        "Everything", so the link and its destination named the same section
        two different ways; one name is used for both now.

        A plain `<a>`, not `next/link`: this is a jump down the page the reader is
        already on, and the browser's own anchor handling is what makes it smooth
        and what makes it work with JavaScript disabled (R29.8).

        One hairline, not two. `border-y` boxed this row in while the spacing
        either side already separated it — the second rule was doing nothing the
        gap was not (R26.2). The `border-t` now separates the exit from the last
        card rather than from Trajectory.
      */}
      <a
        href="#archive"
        className="border-border hover:border-accent group flex flex-wrap items-baseline justify-between gap-s-2 border-t py-s-6 no-underline transition-colors duration-200 ease-out"
      >
        <span className="text-step-2 font-semibold">All of My Work</span>
        <span className="text-text-muted text-step-n1 group-hover:text-text transition-colors duration-200 ease-out">
          Every project, newest first →
        </span>
      </a>
    </section>
  );
}
