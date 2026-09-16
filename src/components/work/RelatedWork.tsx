import Link from "next/link";

import { SectionHeading } from "@/components/ui/SectionHeading";
import type { WorkEntry } from "@/lib/content";
import { formatDateRange } from "@/lib/dates";

/**
 * Related work — SRS R11.8.
 *
 * Selection (shared type first, then nearest date) is computed at build time in
 * `getRelatedWork`. This component only renders what it is given, so the
 * ordering rule has exactly one implementation.
 */
export function RelatedWork({ entries }: { entries: WorkEntry[] }) {
  if (entries.length === 0) return null;

  return (
    <section
      aria-labelledby="related-heading"
      className="mt-s-16 flex flex-col gap-s-6"
    >
      <SectionHeading id="related-heading">Related work</SectionHeading>
      <ul className="flex flex-col gap-s-6">
        {entries.map((entry) => (
          <li key={entry.slug} className="flex flex-col gap-s-1">
            <Link
              href={`/work/${entry.slug}`}
              // R28.7 — padded to a 44px hit area, with the padding cancelled
              // for layout so the pair keeps its spacing.
              className="inline-flex min-h-11 items-center py-s-2 -my-s-2 text-step-1 font-medium no-underline hover:underline hover:decoration-1 hover:underline-offset-4"
            >
              {entry.title}
            </Link>
            <span className="text-text-muted text-step-n1">
              {formatDateRange(entry.startDate, entry.endDate)} ·{" "}
              {entry.shortDescription}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
