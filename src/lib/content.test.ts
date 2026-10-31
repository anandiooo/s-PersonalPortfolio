import { describe, expect, it } from "vitest";

import {
  getAllTypes,
  getAllWork,
  getAllYears,
  getWorkBySlug,
  toArchiveItem,
} from "./content.ts";
import { monthIndex, startYear } from "./dates.ts";

describe("getAllWork", () => {
  it("returns entries newest first, ties broken by slug", () => {
    const all = getAllWork();
    expect(all.length).toBeGreaterThan(0);
    for (let i = 1; i < all.length; i++) {
      const prev = all[i - 1];
      const curr = all[i];
      const diff = monthIndex(prev.startDate) - monthIndex(curr.startDate);
      expect(diff).toBeGreaterThanOrEqual(0);
      if (diff === 0) expect(prev.slug.localeCompare(curr.slug)).toBeLessThan(0);
    }
  });
});

describe("getWorkBySlug", () => {
  it("returns null for an unknown slug", () => {
    expect(getWorkBySlug("does-not-exist")).toBeNull();
  });

  it("finds a known slug", () => {
    const first = getAllWork()[0];
    expect(getWorkBySlug(first.slug)?.slug).toBe(first.slug);
  });
});

describe("getAllYears", () => {
  it("is unique and descending", () => {
    const years = getAllYears();
    expect(new Set(years).size).toBe(years.length);
    expect([...years].sort((a, b) => b - a)).toEqual(years);
    const expected = new Set(getAllWork().map((e) => startYear(e.startDate)));
    expect(new Set(years)).toEqual(expected);
  });
});

describe("getAllTypes", () => {
  it("only lists present types, in canonical order", () => {
    const types = getAllTypes();
    const order = ["project", "competition", "activity"];
    expect(types.map((t) => order.indexOf(t))).toEqual(
      [...types.map((t) => order.indexOf(t))].sort((a, b) => a - b),
    );
    const present = new Set(getAllWork().map((e) => e.type));
    expect(new Set(types)).toEqual(present);
  });
});

describe("toArchiveItem", () => {
  it("projects without the MDX body", () => {
    const item = toArchiveItem(getAllWork()[0]);
    expect(item).not.toHaveProperty("body");
    expect(typeof item.year).toBe("number");
    expect(item.coverAlt.length).toBeGreaterThan(0);
  });
});
