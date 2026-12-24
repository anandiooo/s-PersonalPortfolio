import { MDXRemote } from "next-mdx-remote/rsc";

import { ContactSection } from "@/components/layout/ContactSection";
import { mdxComponents } from "@/components/mdx/MDXComponents";
import { ModelPicker } from "@/components/work/ModelPicker";
import { Project } from "@/components/work/Project";
import { Shots } from "@/components/work/Shots";
import { Steps } from "@/components/work/Steps";
import type { WorkEntry } from "@/lib/content";
import { site } from "@site";

/**
 * A project's own page: the same top as on the home page, then the owner's
 * part, the text of its `.mdx` file and contact.
 */
export function CaseStudyContent({ entry }: { entry: WorkEntry }) {
  const solo = entry.teamSize === 1;
  // Bound to this project, so its text only has to say `<Steps />`.
  const components = {
    ...mdxComponents,
    Steps: () => <Steps steps={entry.steps} />,
  };

  return (
    <article className="flex flex-col gap-section">
      <Project entry={entry} level={1} />

      {/* One flat run of headings and text, so the grid can put every heading
          on the left and its text on the right. */}
      <div className="prose">
        <h2>{solo ? "What I built" : "My part"}</h2>
        <p className="lead">{entry.contribution}</p>
        {solo ? null : (
          <p className="text-text-muted">
            {entry.status === "in-progress" ? "We are" : "We were"} a team of{" "}
            {entry.teamSize}. The rest of this page is about the whole project.
          </p>
        )}
        <MDXRemote source={entry.body} components={components} />
        {entry.models ? (
          <>
            <h2 id="models-heading">{entry.models.question}</h2>
            <ModelPicker
              models={entry.models}
              id={`model-${entry.slug}`}
              labelledBy="models-heading"
            />
          </>
        ) : null}
        <Shots shots={entry.shots} />
      </div>

      <ContactSection id="case-contact-heading" note={site.caseStudyEnd.cta} />
    </article>
  );
}
