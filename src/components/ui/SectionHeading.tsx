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
  size = "default",
}: {
  /** Referenced by the section's `aria-labelledby`. */
  id: string;
  /** Mono ordinal, e.g. "01". Decorative — hidden from assistive tech. */
  index?: string;
  children: ReactNode;
  /** R29.2 — the caller owns the level so heading order never skips. */
  level?: 2 | 3;
  rule?: boolean;
  /**
   * v3.4 — the contact section's heading is a statement rather than a label
   * ("Let's build something that ships."), so it needs to outrank the other
   * section headings without becoming a second display element. One step up,
   * not the h1's `--step-6`: §26.1 allows at most one apex per page and the
   * name owns it.
   */
  size?: "default" | "large";
}) {
  const Heading = level === 2 ? "h2" : "h3";

  return (
    <div className="flex flex-wrap items-baseline gap-s-4">
      {index ? (
        // aria-hidden so the heading is announced as "Latest Work", not
        // "01 Latest Work" — the ordinal is a visual device, not content.
        <span
          aria-hidden="true"
          className="text-text-muted font-mono text-step-n1 tabular-nums"
        >
          {index}
        </span>
      ) : null}

      <Heading
        id={id}
        className={[
          "min-w-0 tracking-[-0.01em]",
          size === "large"
            ? "text-step-4 font-semibold tracking-[-0.02em]"
            : "text-step-2 font-semibold",
        ].join(" ")}
      >
        {children}
      </Heading>

      {rule ? (
        <span aria-hidden="true" className="bg-border h-px min-w-s-8 flex-1" />
      ) : null}
    </div>
  );
}
