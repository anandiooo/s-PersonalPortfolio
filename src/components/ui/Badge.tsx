import type { ReactNode } from "react";

/**
 * Secondary metadata label — work type, status, context placement.
 *
 * R9.7 / §26.2 — technologies and labels are secondary metadata. They are
 * rendered small and muted so they can never become the headline of a card.
 *
 * The outline is kept rather than subtracted: a badge usually sits directly
 * beside a date in the same mono size, and without an edge the two read as one
 * run of text. It uses the capsule token, so it matches the controls (§26.1).
 */
export function Badge({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`border-border text-text-muted inline-flex items-center rounded-[var(--radius-pill)] border px-s-3 py-1 font-mono text-step-n1 tracking-wide uppercase ${className}`.trim()}
    >
      {children}
    </span>
  );
}
