import { SectionHeading } from "@/components/ui/SectionHeading";
import { Lineup } from "@/components/work/Lineup";
import { Project } from "@/components/work/Project";
import { getAllWork } from "@/lib/content";
import { chapter } from "@/lib/story";
import { site } from "@site";

/** Every project at a glance, then each one with its facts and its toy. */
export function WorkSection() {
  return (
    <section id="work" aria-labelledby="work-heading" className="work">
      <div className="section-intro">
        <SectionHeading id="work-heading">
          {chapter("work").title}
        </SectionHeading>
        <p>{site.projectsIntro}</p>
      </div>
      <Lineup to="#" />
      <ul data-work-preview className="projects">
        {getAllWork().map((entry) => (
          <li key={entry.slug} id={entry.slug}>
            <Project entry={entry} level={3} />
          </li>
        ))}
      </ul>
    </section>
  );
}
