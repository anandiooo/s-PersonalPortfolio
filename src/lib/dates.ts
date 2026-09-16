/**
 * Date helpers — SRS §23.
 *
 * Work dates are stored as `YYYY-MM` (R17.1), never as full dates. These helpers
 * are pure and dependency-free so they can be shared by the bundled app and by
 * `scripts/validate-content.ts`.
 */

/** "2026-04" → "Apr 2026" */
export function formatMonth(value: string): string {
  const [year, month] = value.split("-");
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString("en-GB", { month: "short", year: "numeric" });
}

/**
 * §11.1 — the case-study hero shows dates. An entry still in progress reads as
 * "Apr 2026 — Present" rather than showing an empty end date.
 */
export function formatDateRange(
  startDate: string,
  endDate: string | null,
): string {
  if (!endDate) return `${formatMonth(startDate)} — Present`;
  if (startDate === endDate) return formatMonth(startDate);
  return `${formatMonth(startDate)} — ${formatMonth(endDate)}`;
}

/** The year an entry belongs to, used by the archive filter (R10.2). */
export function startYear(startDate: string): number {
  return Number(startDate.slice(0, 4));
}

/**
 * Comparable integer for "nearest date" ordering (R11.8).
 * 2026-04 → 2026 * 12 + 3
 */
export function monthIndex(startDate: string): number {
  const [year, month] = startDate.split("-");
  return Number(year) * 12 + (Number(month) - 1);
}
