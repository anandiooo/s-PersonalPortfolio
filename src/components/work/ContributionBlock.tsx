/** What the owner did, in their own words, above the rest of the story. */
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
      data-reveal
      className="flex flex-col gap-s-3"
    >
      <h2 id="contribution-heading" className="text-text-muted">
        {solo ? "What I built" : "My part"}
      </h2>
      <p className="text-step-2 max-w-[var(--measure)] leading-[1.5] font-medium tracking-[-0.015em]">
        {contribution}
      </p>
      {solo ? null : (
        <p className="text-text-muted">
          We were a team of {teamSize}. The rest of this page is about the whole
          project.
        </p>
      )}
    </section>
  );
}
