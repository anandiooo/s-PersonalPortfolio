import Link from "next/link";

import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { WorkCard } from "@/components/work/WorkCard";
import { getFeaturedWork, toArchiveItem } from "@/lib/content";

/**
 * Featured work — SRS §9.3, R9.5–R9.8, and §9.1's ARCHIVE LINK (amended v2.2).
 *
 * R9.5 — exactly three entries, chosen by `priority: 1..3`. `getFeaturedWork()`
 * throws if the count is anything else, so a fourth priority or a missing one
 * fails the build rather than silently changing what the homepage shows.
 *
 * R9.8 — stacked vertically on mobile. The card itself handles the two-column
 * arrangement at `sm` and above; this component never puts them side by side.
 *
 * The section ends with the archive exit. It used to live in page.tsx between
 * this section and Trajectory, where it read as a heading-less section of its
 * own: the reader met "All work" after a section it had nothing to do with. It
 * is the way out for someone who has read the three entries and wants the rest,
 * so it belongs to the entries — as the section's last row, under its own `01`.
 */
export function FeaturedWork() {
  const entries = getFeaturedWork();

  return (
    <section
      aria-labelledby="featured-heading"
      className="flex flex-col gap-s-12"
    >
      <SectionHeading id="featured-heading" index="01">
        Selected work
      </SectionHeading>

      <ul className="flex flex-col gap-s-16">
        {entries.map((entry, index) => (
          <li key={entry.slug}>
            {/*
              R27.6 — the first card can sit above the fold on a tall viewport,
              so only the ones below it carry a reveal.
            */}
            {index === 0 ? (
              <WorkCard
                entry={toArchiveItem(entry)}
                variant="featured"
                headingLevel={3}
              />
            ) : (
              <Reveal>
                <WorkCard
                  entry={toArchiveItem(entry)}
                  variant="featured"
                  headingLevel={3}
                />
              </Reveal>
            )}
          </li>
        ))}
      </ul>

      {/*
        The archive exit — §9.1's ARCHIVE LINK, moved here from page.tsx in v2.2.

        One hairline, not two. `border-y` boxed this row in while the spacing
        either side already separated it — the second rule was doing nothing the
        gap was not (R26.2). The `border-t` now separates the exit from the last
        card rather than from Trajectory.
      */}
      <Link
        href="/work"
        className="border-border hover:border-accent group flex flex-wrap items-baseline justify-between gap-s-2 border-t py-s-6 no-underline transition-colors duration-200 ease-out"
      >
        <span className="text-step-2 font-semibold">All work</span>
        <span className="text-text-muted text-step-n1 group-hover:text-text transition-colors duration-200 ease-out">
          Every project, newest first →
        </span>
      </Link>
    </section>
  );
}
