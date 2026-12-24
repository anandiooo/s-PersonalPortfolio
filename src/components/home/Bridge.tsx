/**
 * The line that closes a chapter and leads into the next one
 * (`site.story.bridges`). Italic and muted, with a short arrow, so it reads
 * as the narrator turning the page rather than as part of the section.
 */
export function Bridge({ children }: { children?: string }) {
  if (!children) return null;
  return (
    <p
      data-reveal
      className="text-text-muted flex items-center gap-s-3 text-step-1 italic"
    >
      <span aria-hidden="true" className="text-accent not-italic">
        ↓
      </span>
      {children}
    </p>
  );
}
