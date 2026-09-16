import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { WorkCard } from "@/components/work/WorkCard";
import { getFeaturedWork, toArchiveItem } from "@/lib/content";

/**
 * Featured work — SRS §9.3, R9.5–R9.8.
 *
 * R9.5 — exactly three entries, chosen by `priority: 1..3`. `getFeaturedWork()`
 * throws if the count is anything else, so a fourth priority or a missing one
 * fails the build rather than silently changing what the homepage shows.
 *
 * R9.8 — stacked vertically on mobile. The card itself handles the two-column
 * arrangement at `sm` and above; this component never puts them side by side.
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
    </section>
  );
}
