/**
 * `/work` filters — SRS §10, R10.2.
 *
 * Pure and import-free, so the client archive, the server fallback and the
 * tests share one definition of what a filter URL means.
 */

export type WorkFilters<T extends string = string> = {
  year: number | null;
  type: T | null;
};

type ParamReader = { get(name: string): string | null };

/**
 * Reads `?year=&type=`. Anything that is not a year or type that actually
 * occurs is ignored rather than producing an empty list.
 */
export function parseFilters<T extends string>(
  params: ParamReader | null | undefined,
  years: readonly number[],
  types: readonly T[],
): WorkFilters<T> {
  const rawYear = params?.get("year") ?? null;
  const rawType = params?.get("type") ?? null;

  const year =
    rawYear !== null && /^\d{4}$/.test(rawYear) && years.includes(Number(rawYear))
      ? Number(rawYear)
      : null;
  const type =
    rawType !== null && (types as readonly string[]).includes(rawType)
      ? (rawType as T)
      : null;

  return { year, type };
}

export function filterWork<I extends { year: number; type: string }>(
  items: readonly I[],
  filters: WorkFilters,
): I[] {
  return items.filter(
    (item) =>
      (filters.year === null || item.year === filters.year) &&
      (filters.type === null || item.type === filters.type),
  );
}

/** `/work` URL for a filter state; empty filters give the bare route. */
export function filterHref(filters: WorkFilters): string {
  const query = new URLSearchParams();
  if (filters.year !== null) query.set("year", String(filters.year));
  if (filters.type !== null) query.set("type", filters.type);
  const qs = query.toString();
  return qs ? `/work?${qs}` : "/work";
}
