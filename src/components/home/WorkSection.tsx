import Link from "next/link";

import { Badge } from "@/components/ui/Badge";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getAllWork, toArchiveItem } from "@/lib/content";

/**
 * Work — SRS §9.3, R9.5–R9.8 and R9.12–R9.13.
 *
 * Three recent projects with collapsible expansion to full archive.
 * Native <details> — no JS, no client budget.
 */
export function WorkSection({ index }: { index?: string }) {
  const all = getAllWork().map(toArchiveItem);
  const preview = all.slice(0, 3);
  const rest = all.slice(3);

  const Card = ({ entry }: { entry: (typeof all)[number] }) => (
    <article className="bg-surface border-border relative flex h-full flex-col rounded-[var(--radius)] border p-s-4 sm:p-s-6 transition-colors duration-200 ease-out hover:border-text">
      <div className="flex flex-wrap items-center gap-s-3">
        <Badge>{entry.type}</Badge>
        <span className="text-text-muted font-mono text-step-n1 tabular-nums">{entry.year}</span>
      </div>
      <div className="flex flex-col flex-1 gap-s-3 mt-s-4">
        <h3 className="text-step-1 font-semibold">
          <Link
            href={`/work/${entry.slug}`}
            className="text-text hover:text-accent no-underline transition-colors duration-200 ease-out"
          >
            {entry.title}
          </Link>
        </h3>
        <p className="text-text-muted max-w-[var(--measure)]">{entry.shortDescription}</p>
        {entry.technologies.length > 0 ? (
          <p className="text-text-muted font-mono text-step-n1">{entry.technologies.join(" · ")}</p>
        ) : null}
      </div>
      <div className="mt-s-4">
        <div
          className="bg-bg border-border w-full aspect-16/10 rounded-[var(--radius)] border object-cover"
          style={{
            backgroundImage: `url(${entry.cover})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="flex items-end gap-s-4 mt-s-4 min-h-11">
          {Object.entries(entry.links)
            .filter(([, href]) => typeof href === "string" && href.length > 0)
            .map(([key, href]) => (
              <a
                key={key}
                href={href as string}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:decoration-accent inline-flex min-h-11 min-w-11 items-center text-step-n1 underline decoration-1 underline-offset-4 text-text-muted hover:text-text transition-colors duration-200 ease-out"
              >
                {key === "github" ? "Code" : key}
              </a>
            ))}
        </div>
      </div>
    </article>
  );

  return (
    <section id="work" aria-labelledby="work-heading" className="flex flex-col gap-s-8">
      <SectionHeading id="work-heading" index={index}>
        Work
      </SectionHeading>

      <div className="flex flex-col gap-s-6">
        <ul className="grid gap-s-6 sm:grid-cols-2 lg:grid-cols-3">
          {preview.map((entry) => (
            <li key={entry.slug}>
              <Card entry={entry} />
            </li>
          ))}
        </ul>

        {rest.length > 0 && (
          <details className="group/archive flex flex-col gap-s-6">
            <summary className="border-border hover:border-accent flex cursor-pointer list-none flex-wrap items-baseline justify-between gap-s-2 border-t py-s-6 no-underline transition-colors duration-200 ease-out [&::-webkit-details-marker]:hidden">
              <span className="text-step-2 text-text flex items-baseline gap-s-2 font-semibold">
                <span className="group-open/archive:hidden inline-flex items-baseline gap-s-2">
                  View all work
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    className="h-4 w-4 self-center"
                  >
                    <path d="M7 5l5 5-5 5" />
                  </svg>
                </span>
                <span className="hidden group-open/archive:inline-flex items-baseline gap-s-2">
                  Show less
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    className="h-4 w-4 self-center"
                  >
                    <path d="M13 5l-5 5 5 5" />
                  </svg>
                </span>
              </span>
              <span className="text-text-muted text-step-n1">All {all.length} projects, newest first</span>
            </summary>

            <ul className="grid gap-s-6 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((entry) => (
                <li key={entry.slug}>
                  <Card entry={entry} />
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </section>
  );
}
