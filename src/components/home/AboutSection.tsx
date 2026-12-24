import { MDXRemote } from "next-mdx-remote/rsc";

import { mdxComponents } from "@/components/mdx/MDXComponents";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getAbout } from "@/lib/content";
import { chapter } from "@/lib/story";
import { site } from "@site";

export function AboutSection() {
  const { programme, institution, graduation } = site.education;
  const facts = [
    ...site.traits,
    { label: "Outside class", text: `${site.activities.join(", ")}.` },
    {
      label: "Studying",
      text: `${programme} at ${institution}, graduating ${graduation}.`,
    },
  ];
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="flex flex-col gap-s-12"
    >
      <SectionHeading id="about-heading">
        {chapter("about").title}
      </SectionHeading>
      <div className="about">
        <div className="prose text-step-2 leading-[1.4] tracking-[-0.015em]">
          <MDXRemote source={getAbout().body} components={mdxComponents} />
        </div>
        <dl className="traits">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
