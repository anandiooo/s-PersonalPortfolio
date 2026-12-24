import { describe, expect, it } from "vitest";

import {
  getAbout,
  getAllTypes,
  getAllWork,
  getAllYears,
  getWorkBySlug,
  toArchiveItem,
} from "./content.ts";
import { monthIndex, startYear } from "./dates.ts";

describe("getAllWork", () => {
  it("returns entries in their `order`, starting at 1 with no gaps", () => {
    const order = getAllWork().map((entry) => entry.order);
    expect(order).toEqual(order.map((_, i) => i + 1));
  });

  it("never gives a mock model a score, and marks exactly one pick", () => {
    for (const { models } of getAllWork()) {
      if (!models) continue;
      expect(models.options.filter((o) => o.picked)).toHaveLength(1);
      for (const option of models.options.filter((o) => o.mock))
        expect(option.values.every((value) => value === null)).toBe(true);
    }
  });
});

describe("getAbout", () => {
  it("gives every part of the story a title, text and a photo space", () => {
    const { parts } = getAbout();
    expect(parts.length).toBeGreaterThan(1);
    for (const part of parts) {
      expect(part.title.length).toBeGreaterThan(0);
      expect(part.text.length).toBeGreaterThan(0);
      expect(part.photo?.idea).toBeTruthy();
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
  });
});

describe("getRelatedWork", () => {
  it("prefers the same type, then nearest date, then slug", async () => {
    const { getRelatedWork } = await import("./content.ts");
    const all = getAllWork();
    for (const current of all) {
      const related = getRelatedWork(current.slug, 3);
      expect(related.map((e) => e.slug)).not.toContain(current.slug);
      const score = (e: (typeof all)[number]) => [
        e.type === current.type ? 0 : 1,
        Math.abs(monthIndex(e.startDate) - monthIndex(current.startDate)),
      ];
      for (let i = 1; i < related.length; i++) {
        const [ta, da] = score(related[i - 1]);
        const [tb, db] = score(related[i]);
        const ok =
          ta < tb ||
          (ta === tb && da < db) ||
          (ta === tb && da === db && related[i - 1].slug < related[i].slug);
        expect(ok).toBe(true);
      }
    }
  });

  it("returns [] for an unknown slug", async () => {
    const { getRelatedWork } = await import("./content.ts");
    expect(getRelatedWork("nope")).toEqual([]);
  });
});

describe("getNextWork", () => {
  it("returns the next entry in archive order, wrapping at the end", async () => {
    const { getNextWork } = await import("./content.ts");
    const all = getAllWork();
    expect(getNextWork(all[0].slug)?.slug).toBe(all[1].slug);
    expect(getNextWork(all[all.length - 1].slug)?.slug).toBe(all[0].slug);
    expect(getNextWork("nope")).toBeNull();
  });
});

describe("toArchiveItem outcome", () => {
  it("carries the outcome when the entry states one", () => {
    for (const entry of getAllWork()) {
      expect(toArchiveItem(entry).outcome).toBe(entry.outcome);
    }
  });
});
