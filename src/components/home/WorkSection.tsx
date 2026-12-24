import { SectionHeading } from "@/components/ui/SectionHeading";
import { WorkRow } from "@/components/work/WorkRow";
import { getAllWork, toArchiveItem } from "@/lib/content";
import { chapter } from "@/lib/story";

export function WorkSection() {
  return (
    <section id="work" aria-labelledby="work-heading" className="work">
      <SectionHeading id="work-heading">{chapter("work").title}</SectionHeading>
      <ul data-work-preview>
        {getAllWork().map((entry) => (
          <li key={entry.slug} id={entry.slug}>
            <WorkRow entry={toArchiveItem(entry)} />
          </li>
        ))}
      </ul>
    </section>
  );
}
