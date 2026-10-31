import { describe, expect, it } from "vitest";

import { filterHref, filterWork, parseFilters } from "./workFilter.ts";

const years = [2026, 2025, 2024];
const types = ["project", "competition"] as const;
const q = (s: string) => new URLSearchParams(s);

describe("parseFilters", () => {
  it("reads valid values", () => {
    expect(parseFilters(q("year=2025&type=project"), years, types)).toEqual({
      year: 2025,
      type: "project",
    });
  });
  it("ignores invalid or unknown values", () => {
    expect(parseFilters(q("year=1999&type=nope"), years, types)).toEqual({
      year: null,
      type: null,
    });
    expect(parseFilters(q("year=20x5"), years, types).year).toBeNull();
  });
  it("handles missing params", () => {
    expect(parseFilters(q(""), years, types)).toEqual({ year: null, type: null });
    expect(parseFilters(null, years, types)).toEqual({ year: null, type: null });
  });
});

describe("filterWork", () => {
  const items = [
    { slug: "a", year: 2026, type: "project" },
    { slug: "b", year: 2025, type: "competition" },
    { slug: "c", year: 2025, type: "project" },
  ];
  const slugs = (r: { slug: string }[]) => r.map((i) => i.slug);

  it("filters by year", () => {
    expect(slugs(filterWork(items, { year: 2025, type: null }))).toEqual(["b", "c"]);
  });
  it("filters by type", () => {
    expect(slugs(filterWork(items, { year: null, type: "project" }))).toEqual(["a", "c"]);
  });
  it("filters by both", () => {
    expect(slugs(filterWork(items, { year: 2025, type: "project" }))).toEqual(["c"]);
  });
  it("returns empty when nothing matches", () => {
    expect(filterWork(items, { year: 2026, type: "competition" })).toEqual([]);
  });
  it("returns all with no filters", () => {
    expect(filterWork(items, { year: null, type: null })).toHaveLength(3);
  });
});

describe("filterHref", () => {
  it("builds the bare route and query routes", () => {
    expect(filterHref({ year: null, type: null })).toBe("/work");
    expect(filterHref({ year: 2025, type: "project" })).toBe("/work?year=2025&type=project");
  });
});
