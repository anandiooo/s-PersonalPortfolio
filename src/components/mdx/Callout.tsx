import type { ReactNode } from "react";

/**
 * Callout — SRS §24.2.
 *
 * Used sparingly, for an aside that would otherwise break the flow of a section
 * (a caveat, a constraint, a dead end worth naming). §26.2 rules out decorative
 * containers; this one earns its border by marking a genuine change of voice.
 */
export function Callout({
  children,
  label,
}: {
  children: ReactNode;
  label?: string;
}) {
  return (
    // §27 — reveals on scroll, on its own inside the narrative.
    <aside
      data-reveal
      className="border-text my-s-8 rounded-[var(--radius)] border-l-2 bg-surface px-s-4 py-s-3"
    >
      {label ? (
        <p className="text-text-muted mb-s-2 font-mono text-step-n1 tracking-wide uppercase">
          {label}
        </p>
      ) : null}
      <div className="[&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
        {children}
      </div>
    </aside>
  );
}
