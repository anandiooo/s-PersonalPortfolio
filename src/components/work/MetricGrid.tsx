/**
 * Metric grid — SRS §25, §34.
 *
 * Renders the `metrics` frontmatter list as scannable figures. E3 requires every
 * outcome to state a number where one exists; this is where those numbers live,
 * so a reader can find them without reading the prose.
 *
 * Server component — no client JS.
 */
export function MetricGrid({
  metrics,
}: {
  metrics?: readonly {
    label: string;
    value: string;
    from?: string;
    note?: string;
  }[];
}) {
  if (!metrics || metrics.length === 0) return null;

  return (
    <dl className="border-border my-s-8 grid grid-cols-2 gap-s-8 border-y py-s-8 sm:grid-cols-3">
      {metrics.map((metric) => (
        // §27 — the figures arrive together, so they cascade 40ms apart.
        <div key={metric.label} data-reveal className="flex flex-col gap-s-2">
          <dt className="text-text-muted font-mono text-step-n1 tracking-wide uppercase">
            {metric.label}
          </dt>
          {/* The numbers are the point of this block (E3), so they are set at
              display weight — a reader who skims the prose still gets them.
              v4.5 — `from` frames the figure against a baseline and `note` says
              what it means, so a skimmed number is not left unexplained
              (visual-storytelling: annotate the insight, provide context). */}
          <dd className="flex flex-col gap-s-1">
            {metric.from ? (
              <span className="text-text-muted text-step-n1 tabular-nums">
                from {metric.from}
              </span>
            ) : null}
            <span className="text-step-3 font-semibold tabular-nums tracking-[-0.02em]">
              {metric.value}
            </span>
            {metric.note ? (
              <span className="text-text-muted text-step-n1">
                {metric.note}
              </span>
            ) : null}
          </dd>
        </div>
      ))}
    </dl>
  );
}
