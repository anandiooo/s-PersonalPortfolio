"use client";

import { useSearchParams } from "next/navigation";

import { ArchiveView } from "@/components/work/ArchiveView";
import type { ArchiveItem } from "@/lib/content";
import { parseFilters } from "@/lib/workFilter";

/**
 * `/work` filter state, read from the URL — SRS §10, R10.2–R10.3.
 *
 * The only client code on the route. It must sit inside a `<Suspense>`
 * boundary: `useSearchParams` cannot be known at prerender, so the boundary's
 * fallback (the unfiltered `ArchiveView`) is what the static HTML carries.
 */
export function WorkArchive({
  entries,
  years,
  types,
}: {
  entries: ArchiveItem[];
  years: number[];
  types: ArchiveItem["type"][];
}) {
  const filters = parseFilters(useSearchParams(), years, types);
  return <ArchiveView entries={entries} years={years} types={types} filters={filters} />;
}
