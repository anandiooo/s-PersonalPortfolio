import { describe, expect, it } from "vitest";

import { findLaunchBlockers } from "./launch.ts";

const clean = {
  entries: [
    { slug: "chiro", cover: "/work/chiro/cover.webp", body: "Real story." },
  ],
  aboutBody: "Real about text.",
  portrait: "/about/portrait.webp",
  siteUrl: "https://anandhio.dev",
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

  it("flags the placeholder portrait", () => {
    const blockers = findLaunchBlockers({
      ...clean,
      portrait: "/about/placeholder-portrait.svg",
    });
    expect(blockers).toHaveLength(1);
    expect(blockers[0]).toContain("portrait");
  });

  it("flags example.com and its subdomains", () => {
    for (const siteUrl of ["https://example.com", "https://www.example.com"]) {
      const blockers = findLaunchBlockers({ ...clean, siteUrl });
      expect(blockers).toHaveLength(1);
      expect(blockers[0]).toContain("site.url");
    }
  });
});
