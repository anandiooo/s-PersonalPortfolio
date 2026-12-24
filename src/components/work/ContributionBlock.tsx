/**
 * Contribution block — SRS §11.1, R11.2, E1.
 *
 * R11.2 — mandatory when teamSize > 1; the build fails if `contribution` is
 * missing in that case (enforced in the schema, which requires it always).
 *
 * E1 — contribution names components, files or systems. Never "worked on the
 * backend". This block is the single most important paragraph on a team entry,
 * so §11.1 requires it to be visually distinct.
 *
 * It used to get that distinction from a tinted panel with an accent left edge —
 * a card, which is what R26.2 says must not carry hierarchy. It is now distinct
 * by type and space instead: the paragraph is set a full step above body copy,
 * with a mono label and a hairline above it, and generous room either side. It
 * is the largest block of running text on the page, which is a stronger signal
 * than a box because it survives being skimmed.
 */
export function ContributionBlock({
  contribution,
  teamSize,
}: {
  contribution: string;
  teamSize: number;
}) {
  const solo = teamSize <= 1;

  return (
    <section
      aria-labelledby="contribution-heading"
      // §27 — reveals on scroll; it sits just under the cover.
      data-reveal
      className="border-border flex flex-col gap-s-4 border-t pt-s-8"
    >
      <h2 id="contribution-heading" className="text-text-muted text-step-n1">
        {solo ? "What I built" : "My part"}
      </h2>
      <p className="text-step-2 max-w-[var(--measure)] leading-[1.5] font-medium tracking-[-0.015em]">
        <mark data-reveal="mark" className="mark">
          {contribution}
        </mark>
      </p>
      {solo ? null : (
        <p className="text-text-muted text-step-n1">
          We were a team of {teamSize}. The rest of this page is about the whole
          project.
        </p>
      )}
    </section>
  );
}
