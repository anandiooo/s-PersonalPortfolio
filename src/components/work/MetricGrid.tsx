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
  metrics?: readonly { label: string; value: string }[];
}) {
  if (!metrics || metrics.length === 0) return null;

  return (
    <dl className="border-border my-s-12 grid grid-cols-2 gap-s-8 border-y py-s-8 sm:grid-cols-3">
      {metrics.map((metric) => (
        <div key={metric.label} className="flex flex-col gap-s-2">
          <dt className="text-text-muted font-mono text-step-n1 tracking-wide uppercase">
            {metric.label}
          </dt>
          {/* The numbers are the point of this block (E3), so they are set at
              display weight — a reader who skims the prose still gets them. */}
          <dd className="text-step-3 font-semibold tabular-nums tracking-[-0.02em]">
            {metric.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
