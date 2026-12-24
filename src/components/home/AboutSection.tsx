import Image from "next/image";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { getAbout } from "@/lib/content";
import { showMocks } from "@/lib/mock";
import { chapter } from "@/lib/story";
import { site } from "@site";

/** Who the owner is, then their story from `content/about.mdx`. */
export function AboutSection() {
  const { programme, institution, graduation } = site.education;
  const parts = getAbout().parts;

  return (
    <section id="about" aria-labelledby="about-heading" className="story">
      <div className="section-intro">
        <SectionHeading id="about-heading">
          {chapter("about").title}
        </SectionHeading>
        <p>
          I study {programme} at {institution} and graduate in {graduation}.
          This is how I got here.
        </p>
      </div>
      <ol>
        {parts.map(({ title, text, photo }) => (
          <li key={title} data-reveal>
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
      <p className="story-facts">
        <strong>Outside class:</strong> {site.activities.join(", ")}.
      </p>
    </section>
  );
}
