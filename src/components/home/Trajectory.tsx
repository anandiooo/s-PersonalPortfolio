import Link from "next/link";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { site } from "@site";

/**
 * Trajectory — SRS §9.4, R9.9–R9.11.
 *
 * R9.9  — one screen or less, and not a separate route.
 * R9.10 — four stages, labels authored in site.config.ts. A numeric `year`
 *         deep-links to `/work?year=YYYY`; anything else (e.g. "NOW") links to
 *         the unfiltered archive.
 * R9.11 — no scroll hijacking, no pinning, no horizontal scroll capture.
 */
export function Trajectory({ index }: { index?: string }) {
  return (
    <section
      id="trajectory"
      aria-labelledby="trajectory-heading"
      className="flex flex-col gap-s-8"
    >
      <SectionHeading id="trajectory-heading" index={index}>
        Trajectory
      </SectionHeading>

      <ol className="grid grid-cols-1 gap-s-6 sm:grid-cols-4 sm:gap-s-4">
        {site.trajectory.map((stage) => (
          <li key={stage.year}>
            <Link
              href={/^\d{4}$/.test(stage.year) ? `/work?year=${stage.year}` : "/work"}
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
        ))}
      </ol>
    </section>
  );
}
