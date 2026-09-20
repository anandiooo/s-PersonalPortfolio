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
 * v3.8 — the targets are `/work?year=YYYY` and `/work`. The route came back, so
 * these are no longer `/#archive` anchors. Everything below still holds, and one
 * part of it matters more than it did:
 *
 *   R10.4 requires the deep link to be correct on *first paint*, which the
 *   archive guarantees with a parser-blocking script (see `ArchivePrefilter`)
 *   that runs once, on document load. A soft navigation would change the query
 *   string without re-running it, so the URL would say `?year=2025` and the list
 *   would still show everything — a filter that silently does nothing.
 *
 *   Under v3.8 a `<Link>` would be worse than it was: from `/` it is intercepted
 *   into the modal, and markup that arrives by React render does not execute its
 *   own inline `<script>`. The reader would get a dialog whose filter had never
 *   been applied, with no way to tell it was the deep link that failed.
 *
 *   A real navigation re-runs the script — and now it also skips the interception
 *   entirely, landing on the standalone page. One cached document, and a URL that
 *   is genuinely shareable, which is what R10.2 is for.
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
                href={isYear ? `/work?year=${stage.year}` : "/work"}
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
