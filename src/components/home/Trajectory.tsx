import Link from "next/link";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { site } from "@site";

/**
 * Trajectory — SRS §9.4, R9.9–R9.11. v4.0: the site's signature element.
 *
 * The HIG skill asks for the boldness to be spent in one place, on something
 * true about the content (branding.md: branding defers to content). This is the
 * one real sequence on the page and the one structure that encodes
 * information: each year opens the archive filtered to it (R9.10). So it gets
 * the display treatment — large years on a continuous timeline, the current
 * stage marked with the accent — and everything around it stays quiet.
 *
 * R9.9  — one screen or less, and not a separate route.
 * R9.11 — no scroll hijacking, no pinning, no horizontal scroll capture: the
 *         timeline is vertical on phones and a single row from `sm` up.
 * R28.7 — every stage is a ≥44px link.
 */
export function Trajectory() {
  const stages = site.trajectory;

  return (
    <section
      id="trajectory"
      aria-labelledby="trajectory-heading"
      className="flex flex-col gap-s-8"
    >
      <SectionHeading id="trajectory-heading">Trajectory</SectionHeading>

      <ol className="relative grid grid-cols-1 gap-s-8 sm:grid-cols-4 sm:gap-s-4">
        {/* The timeline rule: down the left edge on phones, across on wider
            screens. Decorative — the list order already carries the sequence. */}
        <span
          aria-hidden="true"
          className="bg-border absolute top-s-2 bottom-s-2 left-[0.3125rem] w-px sm:top-[0.3125rem] sm:right-0 sm:bottom-auto sm:left-0 sm:h-px sm:w-auto"
        />

        {stages.map((stage, i) => {
          const isYear = /^\d{4}$/.test(stage.year);
          const current = i === stages.length - 1;

          return (
            <li key={stage.year} className="relative pl-s-8 sm:pt-s-8 sm:pl-0">
              <span
                aria-hidden="true"
                className={[
                  "absolute top-s-2 left-0 h-[0.6875rem] w-[0.6875rem] rounded-full border-2 sm:top-0",
                  current
                    ? "bg-accent border-accent forced-colors:bg-[Highlight] forced-colors:border-[Highlight]"
                    : "bg-bg border-text-muted",
                ].join(" ")}
              />
              <Link
                href={isYear ? `/work?year=${stage.year}` : "/work"}
                aria-current={current ? "step" : undefined}
                className="group flex min-h-11 flex-col gap-s-1 no-underline"
              >
                <span
                  className={[
                    "text-step-3 font-semibold tracking-[-0.02em] tabular-nums",
                    current ? "text-accent" : "text-text",
                  ].join(" ")}
                >
                  {stage.year}
                </span>
                <span className="text-text-muted group-hover:text-text text-step-0 group-hover:underline group-hover:underline-offset-4">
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
