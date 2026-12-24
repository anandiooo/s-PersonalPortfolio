import { describe, expect, it } from "vitest";

import { formatDateRange, formatMonth } from "./dates.ts";

describe("formatMonth", () => {
  it("writes the month in full", () => {
    expect(formatMonth("2026-04")).toBe("April 2026");
  });
});

describe("formatDateRange", () => {
  it("names the year once when both months share it", () => {
    expect(formatDateRange("2025-09", "2025-12")).toBe(
      "September to December 2025",
    );
  });

  it("names both years when they differ", () => {
    expect(formatDateRange("2025-11", "2026-01")).toBe(
      "November 2025 to January 2026",
    );
  });

  it("shows a single month once", () => {
    expect(formatDateRange("2025-07", "2025-07")).toBe("July 2025");
  });

  it("says since when for work without an end", () => {
    expect(formatDateRange("2026-12", null)).toBe("Since December 2026");
  });
});
