import type { ReactNode } from "react";

/**
 * Section heading — SRS R26.2, R29.2.
 *
 * Replaces the label that was copy-pasted across twelve components:
 * `text-text-muted font-mono text-step-n1 tracking-wide uppercase`. That made
 * every structural signpost on the site the *smallest* text on its page, so
 * R26.2 ("hierarchy MUST be carried by type scale and spacing") was not met —
 * there was no scale contrast to carry it with.
 *
 * Three parts, each doing one job:
 *
 *   index    a mono ordinal. This is the site's own character rather than a
 *            borrowed one: it reads as a document contents list, which suits an
 *            engineering archive and is the thing that keeps the page from
 *            looking like every other portfolio built to a platform styleguide.
 *   heading  the real heading, at a real size. This is what carries hierarchy.
 *   rule     one hairline to the right edge.
 *
 * On the rule and R26.2: hierarchy here is carried by the type contrast between
 * the ordinal (step -1) and the heading (step 2). The hairline marks where a
 * section starts; it is not what tells you the heading is a heading. It also
 * replaces the heavier `border-t`/`border-y` blocks this pass removes elsewhere,
 * so the number of borders on the page goes down, not up.
 *
 * Server component, no client JS (§25). `id` is required because every caller
 * references it from `aria-labelledby` on the enclosing section.
 */
export function SectionHeading({
  id,
  index,
  children,
  level = 2,
  rule = true,
}: {
  /** Referenced by the section's `aria-labelledby`. */
  id: string;
  /** Mono ordinal, e.g. "01". Decorative — hidden from assistive tech. */
  index?: string;
  children: ReactNode;
  /** R29.2 — the caller owns the level so heading order never skips. */
  level?: 2 | 3;
  rule?: boolean;
}) {
  const Heading = level === 2 ? "h2" : "h3";

  return (
    // flex-wrap and min-w-0 are what keep this intact at 200% text zoom: without
    // them the heading cannot shrink below its longest word and it pushes the
    // rule past the viewport.
    <div className="flex flex-wrap items-baseline gap-s-4">
      {index ? (
        // aria-hidden so the heading is announced as "Selected work", not
        // "01 Selected work" — the ordinal is a visual device, not content.
        <span
          aria-hidden="true"
          className="text-text-muted font-mono text-step-n1 tabular-nums"
        >
          {index}
        </span>
      ) : null}

      <Heading
        id={id}
        className="min-w-0 text-step-2 font-semibold tracking-[-0.01em]"
      >
        {children}
      </Heading>

      {rule ? (
        <span aria-hidden="true" className="bg-border h-px min-w-s-8 flex-1" />
      ) : null}
    </div>
  );
}
