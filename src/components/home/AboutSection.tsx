import Image from "next/image";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { getAbout } from "@/lib/content";
import { showMocks } from "@/lib/mock";
import { chapter } from "@/lib/story";
import { site } from "@site";

/** Who the owner is, their story from `content/about.mdx`, and life outside class. */
export function AboutSection() {
  const { programme, institution, graduation } = site.education;

  return (
    <section id="about" aria-labelledby="about-heading" className="story">
      <div className="section-intro">
        <SectionHeading id="about-heading">
          {chapter("about").title}
        </SectionHeading>
        <p>
          I study {programme} at {institution} and graduate in {graduation}.{" "}
          <span className="inline-block">This is how I got here.</span>
        </p>
      </div>
      <ol>
        {getAbout().parts.map(({ title, text, photo }) => (
          <li
            key={title}
            data-reveal
            data-photo={photo?.src || (photo && showMocks) ? "" : undefined}
          >
            {photo?.src ? (
              <Image
                src={photo.src}
                alt={photo.alt ?? ""}
                width={1200}
                height={900}
                sizes="(min-width: 56rem) 36rem, 100vw"
              />
            ) : photo && showMocks ? (
              <div className="story-space">
                <p>
                  Space for a photo
                  <span>{photo.idea}</span>
                </p>
              </div>
            ) : null}
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
      <div className="outside">
        <h3>{site.activitiesLabel}</h3>
        <dl>
          {site.activities.map(({ name, role, year }) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>
                {role}, {year}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
