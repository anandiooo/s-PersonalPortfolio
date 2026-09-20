import { SectionHeading } from "@/components/ui/SectionHeading";
import { site } from "@site";

/**
 * Trajectory — SRS §9.4, R9.9–R9.11.
 *
 * R9.9  — one screen or less, and not a separate route.
 * R9.10 — four stages, labels authored by hand in site.config.ts. Each links to
 *         the archive filtered to its year.
 * R9.11 — no scroll hijacking, no pinning, no horizontal scroll capture. This
 *         is a plain ordered list with a border doing the work of the timeline;
 *         there is no scroll listener anywhere near it.
 *
 * v3.5 — the ordinal is `02` rather than `03`, because the two work sections
 * above it merged into one (§9.1).
 *
 * The `NOW` stage has no year behind it, so it points at the unfiltered archive
 * rather than inventing a year that would match nothing (R10.2 keeps chips to
 * values that exist — the same principle applies to these links).
 *
 * v3.0 — the year links are `/?year=YYYY#archive`, not `#archive`, and they are
 * plain `<a>` rather than `next/link`. That is not an oversight:
 *
 *   R10.4 requires the deep link to be correct on *first paint*, which the
 *   archive guarantees with a parser-blocking script (see `ArchivePrefilter`)
 *   that runs once, on document load. A soft navigation would change the query
 *   string without re-running it, so the URL would say `?year=2025` and the list
 *   would still show everything — a filter that silently does nothing.
 *
 *   A real navigation re-runs the script. On a statically generated page that
 *   costs one cached document, and it buys a URL that is genuinely shareable,
 *   which is what R10.2 is for.
 *
 * v3.5 — every link here now also opens the archive's disclosure, since the
 * archive sits behind one on `/`. Every stage carries a filter except `NOW`,
 * which carries none and is opened by the `#archive` hash instead; both paths go
 * through the same script, so the strip lands on the filtered list in either
 * case rather than on a collapsed "View all work".
 */
export function Trajectory() {
  return (
    <section
      id="trajectory"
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
              <a
                href={isYear ? `/?year=${stage.year}#archive` : "#archive"}
                className="group border-border hover:border-accent block border-t pt-s-4 no-underline transition-colors duration-200 ease-out"
              >
                <span className="text-text-muted font-mono text-step-n1 tracking-wide">
                  {stage.year}
                </span>
                <span className="text-text mt-s-1 block text-step-0 group-hover:underline group-hover:underline-offset-2">
                  {stage.label}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
