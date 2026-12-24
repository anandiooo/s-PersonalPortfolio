import { MDXRemote } from "next-mdx-remote/rsc";
import Image from "next/image";

import { mdxComponents } from "@/components/mdx/MDXComponents";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getAbout } from "@/lib/content";
import { showMocks } from "@/lib/mock";
import { isPlaceholderSrc } from "@/lib/placeholder";
import { chapter } from "@/lib/story";
import { site } from "@site";

export function AboutSection() {
  const placeholder = isPlaceholderSrc(site.portrait);
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="flex flex-col gap-s-8"
    >
      <SectionHeading id="about-heading">
        {chapter("about").title}
      </SectionHeading>
      <div className="grid items-start gap-s-8 md:grid-cols-[minmax(0,1fr)_16rem] md:gap-s-16">
        <div className="flex flex-col gap-s-6">
          <div className="prose text-step-1">
            <MDXRemote source={getAbout().body} components={mdxComponents} />
          </div>
          <p className="text-text-muted">
            {site.education.programme} at {site.education.institution},
            graduating {site.education.graduation}. Also:{" "}
            {site.activities.join(", ")}.
          </p>
        </div>
        {placeholder ? (
          showMocks ? (
            <div className="mockup aspect-4/5">Mockup: your portrait</div>
          ) : null
        ) : (
          <Image
            src={site.portrait}
            alt={`Portrait of ${site.name}`}
            width={1200}
            height={1500}
            sizes="(min-width: 768px) 16rem, 100vw"
            className="h-auto w-full"
          />
        )}
      </div>
    </section>
  );
}
