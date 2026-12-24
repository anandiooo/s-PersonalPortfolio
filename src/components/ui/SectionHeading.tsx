import type { ReactNode } from "react";

/**
 * Section heading — SRS R26.2, R29.2.
 *
 * Two parts: the real heading at a real size, which carries hierarchy, and one
 * hairline to the right edge marking where the section starts.
 *
 * v4.0 — the mono ordinal ("01", "02" …) is gone. The sections it numbered are
 * peers, not a sequence, and the HIG skill's craft lens names "01 / 02 / 03
 * markers on content that isn't a sequence" as a template marker: numbering
 * should say something true about the content (design-principles.md ›
 * Simplicity).
 *
 * Server component, no client JS (§25). `id` is required because every caller
 * references it from `aria-labelledby` on the enclosing section.
 *
 * v4.7 — `data-reveal`: every section heading rises in when it is scrolled to
 * (see RevealObserver). Callers therefore never put `data-reveal` on a block
 * that contains one, or the heading would animate twice.
 */
export function SectionHeading({
  id,
  children,
  level = 2,
  rule = true,
  size = "default",
}: {
  /** Referenced by the section's `aria-labelledby`. */
  id: string;
  children: ReactNode;
  /** R29.2 — the caller owns the level so heading order never skips. */
  level?: 2 | 3;
  rule?: boolean;
  /**
   * The contact heading is a statement ("Let's build something that ships."),
   * so it is one step larger — never the h1's display step.
   */
  size?: "default" | "large";
}) {
  const Heading = level === 2 ? "h2" : "h3";

  return (
    <div data-reveal className="flex flex-wrap items-baseline gap-s-4">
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
        // `data-rule` — the hairline draws out from the heading as it rises (§27).
        <span
          aria-hidden="true"
          data-rule
          className="bg-border h-px min-w-s-8 flex-1"
        />
      ) : null}
    </div>
  );
}
