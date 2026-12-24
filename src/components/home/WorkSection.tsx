import { Bridge } from "@/components/home/Bridge";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { WorkCard } from "@/components/work/WorkCard";
import { PREVIEW_SIZE, getAllWork, toArchiveItem } from "@/lib/content";
import { chapter } from "@/lib/story";
import { site } from "@site";

/**
 * Work — SRS §9.3, R9.5–R9.8 and R9.12–R9.13.
 *
 * The three newest entries, then a native <details> holding the rest (no client
 * JS).
 */
const SIZES = "(min-width: 1024px) 18rem, (min-width: 640px) 50vw, 100vw";

export function WorkSection() {
  const all = getAllWork().map(toArchiveItem);
  const preview = all.slice(0, PREVIEW_SIZE);
  const rest = all.slice(PREVIEW_SIZE);

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="flex flex-col gap-s-8"
    >
      <SectionHeading id="work-heading">{chapter("work").title}</SectionHeading>

      {/* v4.5 — the section's takeaway, so a skimmed Work section says what the
          body of work is, not just that there is one (visual-storytelling). */}
      <p data-reveal className="text-text-muted max-w-[var(--measure)]">
        {site.workIntro}
      </p>

      <div className="flex flex-col gap-s-6">
        {/* §27 — each tile is revealed on its own, rising and growing from
            96%; tiles that arrive in the same row cascade left to right
            (RevealObserver). */}
        <ul
          data-work-preview
          className="grid gap-s-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {preview.map((entry) => (
            <li key={entry.slug} data-reveal="card">
              <WorkCard entry={entry} sizes={SIZES} />
            </li>
          ))}
        </ul>

        {rest.length > 0 && (
          <details data-reveal className="group/archive flex flex-col gap-s-6">
            <summary className="border-border hover:border-accent flex cursor-pointer list-none flex-wrap items-baseline justify-between gap-s-2 border-t py-s-6 no-underline transition-colors duration-200 ease-out [&::-webkit-details-marker]:hidden">
              {/* v4.0 — disclosure-controls.md: one triangle pointing at the
                  content when closed, rotated down when open, and a label that
                  says what is disclosed. */}
              <span className="text-step-2 text-text flex items-center gap-s-2 font-semibold">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5 shrink-0 transition-transform duration-200 ease-out group-open/archive:rotate-90"
                >
                  <path d="M7 5l5 5-5 5" />
                </svg>
                <span className="group-open/archive:hidden">
                  Show {rest.length} more projects
                </span>
                <span className="hidden group-open/archive:inline">
                  Show fewer projects
                </span>
              </span>
              <span className="text-text-muted text-step-n1">
                All {all.length} projects, newest first
              </span>
            </summary>

            {/* `data-open-stagger` — the tiles rise in, 90ms apart, as the
                list opens (globals.css › Motion). */}
            <ul
              data-open-stagger
              className="grid gap-s-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {rest.map((entry) => (
                <li key={entry.slug}>
                  <WorkCard entry={entry} sizes={SIZES} />
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>

      <Bridge>{chapter("work").bridge}</Bridge>
    </section>
  );
}
