import Link from "next/link";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { WorkCard } from "@/components/work/WorkCard";
import { getAllWork, getPreviewWork, toArchiveItem } from "@/lib/content";

/**
 * `next/image` sizes for a tile in this section's grid — 3-up at lg, 2-up from
 * sm, one column below that. Owned here because the grid is owned here; see the
 * note in `WorkCard`.
 */
const CARD_SIZES = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw";

/**
 * Work — SRS §9.3, R9.5–R9.8 and R9.12–R9.13.
 *
 * Three recent projects and one way to see the rest. That is the whole section,
 * and it is the point of v3.8: `/` is a pitch, not an index.
 *
 *   v3.5  merged the two work sections into one
 *   v3.6  appended the remaining nine beneath the unmoved six
 *   v3.7  collapsed the six so the control row reached the top
 *   v3.8  deleted the disclosure and moved the archive to `/work`
 *
 * Three passes refined an arrangement that the fourth replaced. The section had
 * been asking "preview or archive, and where does the control sit?" — a question
 * that only existed because both lists lived on `/`. Take the archive off `/`
 * and there is nothing to switch between, nothing to collapse, and no motion to
 * justify.
 *
 * **The three are the three newest** (R9.5, amended v3.8). `getPreviewWork` is
 * the archive's own head rather than a second selection — so the tiles here are
 * literally the first row of `/work`, by construction rather than by two sorts
 * agreeing (§24.1).
 *
 * **"View all work" is a real link, not a control.** It is a `<Link href="/work">`
 * rather than a `<details>` summary, so the archive it opens has a URL, a place
 * in the back stack, and a route that renders without JavaScript (R9.12, R29.8 —
 * both now satisfied by the route existing, rather than by a disclosure that
 * worked without a script). On `/` a click is intercepted into a modal
 * (`@modal/(.)work`); anywhere else, or with no JavaScript, it is an ordinary
 * navigation to a full page.
 *
 * The row keeps the shape the v3.4 "View all work" row had — a hairline above it
 * and the count on the right — because it is the same invitation in the same
 * place, and the only thing that changed is where it goes.
 *
 * `id="work"` is unchanged and is still R8.5's nav target, and it is what `/work`'s
 * own "← Work" lead lands on.
 *
 * Server component; nothing here hydrates. `WorkArchive` no longer renders on
 * this route at all, which is what drops `/` from two client components to one
 * (R25.1, §25).
 */
export function WorkSection({ index }: { index?: string }) {
  const preview = getPreviewWork().map(toArchiveItem);
  const total = getAllWork().length;

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="flex flex-col gap-s-12"
    >
      <SectionHeading id="work-heading" index={index}>
        Work
      </SectionHeading>

      <div className="flex flex-col gap-s-6">
        <ul className="grid gap-s-6 sm:grid-cols-2 lg:grid-cols-3">
          {preview.map((entry) => (
            <li key={entry.slug}>
              <WorkCard entry={entry} sizes={CARD_SIZES} />
            </li>
          ))}
        </ul>

        {/*
          A row rather than a lone link so the count has somewhere to sit — the
          same reason the v3.4 row carried one. `justify-between` with `flex-wrap`
          drops the count under the link once the row runs out of width, which is
          what the previous summary row did.

          `min-h-11` clears R28.7's 44px target on the link itself; the padding is
          what makes the row feel like a row.
        */}
        <Link
          href="/work"
          className="border-border hover:border-accent flex flex-wrap items-baseline justify-between gap-s-2 border-t py-s-6 no-underline transition-colors duration-200 ease-out"
        >
          <span className="text-step-2 text-text flex items-baseline gap-s-2 font-semibold">
            View all work
            {/*
              Decorative, and no longer a state indicator: it points the way now
              rather than reporting whether something is open, so it points right
              and does not rotate. No hover motion either — the row's hairline
              already carries the affordance, and v3.7's motion existed to explain
              a collapse that no longer happens.
            */}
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

          <span className="text-text-muted text-step-n1">
            All {total} projects, newest first
          </span>
        </Link>
      </div>
    </section>
  );
}
