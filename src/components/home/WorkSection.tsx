import Link from "next/link";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { WorkCard } from "@/components/work/WorkCard";
import { PREVIEW_SIZE, getAllWork, toArchiveItem } from "@/lib/content";

/**
 * Work — SRS §9.3, R9.5–R9.8 and R9.12–R9.13.
 *
 * The three newest entries, then a native <details> holding the rest (no client
 * JS), then a link to `/work` for filtering by year and type.
 */
const SIZES = "(min-width: 1024px) 18rem, (min-width: 640px) 50vw, 100vw";

export function WorkSection({ index }: { index?: string }) {
  const all = getAllWork().map(toArchiveItem);
  const preview = all.slice(0, PREVIEW_SIZE);
  const rest = all.slice(PREVIEW_SIZE);

  return (
    <section id="work" aria-labelledby="work-heading" className="flex flex-col gap-s-8">
      <SectionHeading id="work-heading" index={index}>
        Work
      </SectionHeading>

      <div className="flex flex-col gap-s-6">
        <ul data-work-preview className="grid gap-s-6 sm:grid-cols-2 lg:grid-cols-3">
          {preview.map((entry) => (
            <li key={entry.slug}>
              <WorkCard entry={entry} sizes={SIZES} />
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
              <span className="text-text-muted text-step-n1">
                All {all.length} projects, newest first
              </span>
            </summary>

            <ul className="grid gap-s-6 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((entry) => (
                <li key={entry.slug}>
                  <WorkCard entry={entry} sizes={SIZES} />
                </li>
              ))}
            </ul>
          </details>
        )}

        <p>
          <Link
            href="/work"
            className="hover:decoration-accent text-text inline-flex min-h-11 items-center gap-s-2 text-step-0 underline decoration-1 underline-offset-4"
          >
            Browse and filter all work
            <span aria-hidden="true">→</span>
          </Link>
        </p>
      </div>
    </section>
  );
}
