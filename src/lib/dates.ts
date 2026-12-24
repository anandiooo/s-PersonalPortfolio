/** Work dates are stored as `YYYY-MM`. These turn them into words. */

/** "2026-04" → "April 2026" */
export function formatMonth(value: string): string {
  const [year, month] = value.split("-");
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}

/** "May to June 2026", "July 2025", or "Since September 2026" without an end. */
export function formatDateRange(
  startDate: string,
  endDate: string | null,
): string {
  if (!endDate) return `Since ${formatMonth(startDate)}`;
  if (startDate === endDate) return formatMonth(startDate);
  const sameYear = startDate.slice(0, 4) === endDate.slice(0, 4);
  const start = formatMonth(startDate);
  return `${sameYear ? start.replace(/ \d+$/, "") : start} to ${formatMonth(endDate)}`;
}
