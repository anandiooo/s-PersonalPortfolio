import { SectionHeading } from "@/components/ui/SectionHeading";
import { AppIcon } from "@/components/work/AppIcon";
import { WorkRow } from "@/components/work/WorkRow";
import { getAllWork, toArchiveItem } from "@/lib/content";
import { chapter } from "@/lib/story";
import { site } from "@site";

/** Every project at a glance, then each one with its facts and its toy. */
export function WorkSection() {
  const projects = getAllWork();
  return (
    <section id="work" aria-labelledby="work-heading" className="work">
      <div className="section-intro">
        <SectionHeading id="work-heading">
          {chapter("work").title}
        </SectionHeading>
        <p>{site.projectsIntro}</p>
      </div>
      <ul className="lineup">
        {projects.map(({ slug, title, tagline, toy }) => (
          <li key={slug}>
            <a href={`#${slug}`}>
              <AppIcon title={title} toy={toy} />
              <strong>{title}</strong>
              <span>{tagline}</span>
            </a>
          </li>
        ))}
      </ul>
      <ul data-work-preview className="projects">
        {projects.map((entry) => (
          <li key={entry.slug} id={entry.slug}>
            <WorkRow entry={toArchiveItem(entry)} />
          </li>
        ))}
      </ul>
    </section>
  );
}
