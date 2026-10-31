import Link from "next/link";

import { ContactActions } from "@/components/layout/ContactActions";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { WorkEntry } from "@/lib/content";
import { linkLabel, visibleLinks } from "@/lib/links";
import { site } from "@site";

/**
 * The end of a case study — R11.1 "… → related → contact" (v4.1).
 *
 * interactive-portfolio.md: the case-study structure ends on links, and a
 * visitor who has read to the bottom must never be left without a next step.
 * So: the project's links again, the next project in archive order, and the
 * contact actions.
 *
 * Server component. Copy comes from `site.caseStudyEnd`.
 */
export function CaseStudyEnd({
  entry,
  next,
}: {
  entry: WorkEntry;
  next: WorkEntry | null;
}) {
  const copy = site.caseStudyEnd;
  const links = visibleLinks(entry.links);

  return (
    <section aria-labelledby="case-end-heading" className="flex flex-col gap-s-8">
      <SectionHeading id="case-end-heading">{copy.heading}</SectionHeading>

      {links.length > 0 ? (
        <div className="flex flex-col gap-s-2">
          <p className="text-text-muted font-mono text-step-n1 tracking-wide uppercase">
            {copy.links}
          </p>
          <ul className="flex flex-wrap gap-s-6">
            {links.map(([key, href]) => (
              <li key={key}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${linkLabel(key)} for ${entry.title} (opens in a new tab)`}
                  className="hover:decoration-accent inline-flex min-h-11 items-center text-step-0 underline decoration-1 underline-offset-4"
                >
                  {linkLabel(key)} <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {next ? (
        <Link
          href={`/work/${next.slug}`}
          className="group border-border hover:border-text bg-surface flex flex-col gap-s-1 rounded-[var(--radius)] border p-s-6 no-underline transition-colors duration-200 ease-out"
        >
          <span className="text-text-muted font-mono text-step-n1 tracking-wide uppercase">
            {copy.next} <span aria-hidden="true">→</span>
          </span>
          <span className="text-text text-step-2 font-semibold group-hover:underline group-hover:underline-offset-4">
            {next.title}
          </span>
          <span className="text-text-muted">{next.shortDescription}</span>
        </Link>
      ) : null}

      <div className="flex flex-col gap-s-4">
        <p className="max-w-[var(--measure)]">{copy.cta}</p>
        <ContactActions emphasis />
      </div>
    </section>
  );
}
