import { describe, expect, it } from "vitest";

import { buildMetadata, ogImagePath } from "./metadata.ts";

describe("ogImagePath", () => {
  it("maps / to /og/home", () => {
    expect(ogImagePath("/")).toBe("/og/home");
  });
  it("mirrors other paths under /og", () => {
    expect(ogImagePath("/work/chiro")).toBe("/og/work/chiro");
  });
});

describe("buildMetadata", () => {
  const meta = buildMetadata({
    title: "T",
    description: "D",
    path: "/work/chiro",
    type: "article",
  });

  it("sets canonical to the path", () => {
    expect(meta.alternates?.canonical).toBe("/work/chiro");
  });

  it("builds Open Graph with the generated image", () => {
    const og = meta.openGraph as Record<string, unknown>;
    expect(og.url).toBe("/work/chiro");
    expect(og.type).toBe("article");
    expect(og.images).toEqual([
      { url: "/og/work/chiro", width: 1200, height: 630 },
    ]);
  });

  it("builds a large-image Twitter card", () => {
    const tw = meta.twitter as Record<string, unknown>;
    expect(tw.card).toBe("summary_large_image");
    expect(tw.images).toEqual(["/og/work/chiro"]);
  });
});
