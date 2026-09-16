import Link from "next/link";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { site } from "@site";

/**
 * Trajectory — SRS §9.4, R9.9–R9.11.
 *
 * R9.9  — one screen or less, and not a separate route.
 * R9.10 — four stages, labels authored by hand in site.config.ts. Each links to
 *         /work?year=YYYY.
 * R9.11 — no scroll hijacking, no pinning, no horizontal scroll capture. This
 *         is a plain ordered list with a border doing the work of the timeline;
 *         there is no scroll listener anywhere near it.
 *
 * The `NOW` stage has no year behind it, so it links to the archive unfiltered
 * rather than inventing a query string that would match nothing (R10.2 keeps
 * chips to values that exist — the same principle applies to these links).
 */
export function Trajectory() {
  return (
    <section
      aria-labelledby="trajectory-heading"
      className="flex flex-col gap-s-8"
    >
      <SectionHeading id="trajectory-heading" index="02">
        Trajectory
      </SectionHeading>

      <ol className="grid grid-cols-1 gap-s-6 sm:grid-cols-4 sm:gap-s-4">
        {site.trajectory.map((stage) => {
          const isYear = /^\d{4}$/.test(stage.year);

          return (
            <li key={stage.year}>
              <Link
                href={isYear ? `/work?year=${stage.year}` : "/work"}
                className="group border-border hover:border-accent block border-t pt-s-4 no-underline transition-colors duration-200 ease-out"
              >
                <span className="text-text-muted font-mono text-step-n1 tracking-wide">
                  {stage.year}
                </span>
                <span className="text-text mt-s-1 block text-step-0 group-hover:underline group-hover:underline-offset-2">
                  {stage.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
