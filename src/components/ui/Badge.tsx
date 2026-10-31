import type { ReactNode } from "react";

/**
 * Secondary metadata label — work type, status, context placement.
 *
 * R9.7 / §26.2 — small and muted so it can never become a card's headline.
 *
 * v4.0 — plain text, no outline or capsule. The pill shape belongs to things
 * you can press (the `/work` filter chips); a badge that looks like a chip but
 * does nothing breaks design-principles.md › Familiarity ("Once you establish
 * a behavior or appearance for an element, apply it throughout your design").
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
      className={`text-text-muted font-mono text-step-n1 tracking-wide uppercase ${className}`.trim()}
    >
      {children}
    </span>
  );
}
