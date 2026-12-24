import { describe, expect, it } from "vitest";

import { getAbout, getAllWork, getWorkBySlug } from "./content.ts";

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

describe("steps", () => {
  it("shows a project's steps in its text, and never asks for missing ones", () => {
    for (const { slug, steps, body } of getAllWork())
      expect([slug, body.includes("<Steps />")]).toEqual([
        slug,
        Boolean(steps),
      ]);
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
