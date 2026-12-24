import { SectionHeading } from "@/components/ui/SectionHeading";
import { WorkRow } from "@/components/work/WorkRow";
import { getAllWork, toArchiveItem } from "@/lib/content";
import { chapter } from "@/lib/story";
import { site } from "@site";

export function WorkSection() {
  const { before, marked, after } = site.workNote;
  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="flex flex-col gap-s-16"
    >
      <div className="flex flex-col gap-s-4">
        <SectionHeading id="work-heading">
          {chapter("work").title}
        </SectionHeading>
        <p className="text-step-1">
          {before}
          <mark className="mark">{marked}</mark>
          {after}
        </p>
      </div>
      <ul data-work-preview className="flex flex-col gap-s-24">
        {getAllWork().map((entry) => (
          <li key={entry.slug}>
            <WorkRow entry={toArchiveItem(entry)} />
          </li>
        ))}
      </ul>
    </section>
  );
}
