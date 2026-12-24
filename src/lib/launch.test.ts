import { describe, expect, it } from "vitest";

import { findHiddenMocks, findLaunchBlockers } from "./launch.ts";

const clean = {
  entries: [
    {
      slug: "chiro",
      cover: "/work/chiro/cover.webp",
      body: "Real story.",
      checked: true,
    },
  ],
  aboutBody: "Real about text.",
  portrait: "/about/portrait.webp",
  siteUrl: "https://anandhio.dev",
  photos: [{ src: "/about/garuda-hacks.webp" }],
};

describe("findLaunchBlockers", () => {
  it("returns nothing when the content is real", () => {
    expect(findLaunchBlockers(clean)).toEqual([]);
  });

  it("flags case studies that still carry the MOCK DATA marker", () => {
    const blockers = findLaunchBlockers({
      ...clean,
      entries: [{ ...clean.entries[0], body: "{/* MOCK DATA */}" }],
    });
    expect(blockers).toHaveLength(1);
    expect(blockers[0]).toContain("chiro");
  });

  it("flags placeholder covers", () => {
    const blockers = findLaunchBlockers({
      ...clean,
      entries: [
        { ...clean.entries[0], cover: "/work/chiro/placeholder-cover.svg" },
      ],
    });
    expect(blockers).toHaveLength(1);
    expect(blockers[0]).toContain("cover");
  });

  it("flags preview About text", () => {
    const blockers = findLaunchBlockers({
      ...clean,
      aboutBody: "MOCK DATA",
    });
    expect(blockers).toHaveLength(1);
    expect(blockers[0]).toContain("about.mdx");
  });

  it("flags case studies the owner has not checked", () => {
    const blockers = findLaunchBlockers({
      ...clean,
      entries: [{ ...clean.entries[0], checked: false }],
    });
    expect(blockers).toHaveLength(1);
    expect(blockers[0]).toContain("checked");
  });

  it("flags example.com and its subdomains", () => {
    for (const siteUrl of ["https://example.com", "https://www.example.com"]) {
      const blockers = findLaunchBlockers({ ...clean, siteUrl });
      expect(blockers).toHaveLength(1);
      expect(blockers[0]).toContain("site.config.ts");
    }
  });
});

describe("findHiddenMocks", () => {
  it("finds nothing when every asset is real", () => {
    expect(findHiddenMocks(clean)).toEqual([]);
  });

  it("lists unmeasured models, samples, the portrait and missing story photos", () => {
    const hidden = findHiddenMocks({
      portrait: "/about/placeholder-portrait.svg",
      photos: [{}, { src: "/about/team.webp" }],
      entries: [
        {
          ...clean.entries[0],
          models: { samples: true, options: [{ mock: true }, { mock: false }] },
        },
      ],
    });
    expect(hidden).toEqual([
      "1 unmeasured model of chiro",
      "1 voice sample of chiro",
      "the portrait",
      "1 story photo",
    ]);
  });
});
