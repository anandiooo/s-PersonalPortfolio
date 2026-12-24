import { SectionHeading } from "@/components/ui/SectionHeading";
import { WorkRow } from "@/components/work/WorkRow";
import { getAllWork, toArchiveItem } from "@/lib/content";
import { chapter } from "@/lib/story";

export function WorkSection() {
  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="flex flex-col gap-s-12"
    >
      <SectionHeading id="work-heading">{chapter("work").title}</SectionHeading>
      <ul data-work-preview className="flex flex-col gap-s-16">
        {getAllWork().map((entry) => (
          <li key={entry.slug}>
            <WorkRow entry={toArchiveItem(entry)} />
          </li>
        ))}
      </ul>
    </section>
  );
}
