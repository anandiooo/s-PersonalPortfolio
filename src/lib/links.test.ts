import { describe, expect, it } from "vitest";

import { getAllWork, toArchiveItem } from "./content.ts";
import { isPlaceholderHref, linkLabel, visibleLinks } from "./links.ts";

describe("isPlaceholderHref", () => {
  it("matches github.com/placeholder links", () => {
    expect(isPlaceholderHref("https://github.com/placeholder/chiro")).toBe(
      true,
    );
    expect(isPlaceholderHref("https://www.github.com/placeholder")).toBe(true);
  });
  it("leaves real links alone", () => {
    expect(isPlaceholderHref("https://github.com/anandiooo/chiro")).toBe(false);
    expect(isPlaceholderHref("https://example.org/placeholder/x")).toBe(false);
  });
});

describe("visibleLinks", () => {
  it("drops empty, missing and placeholder links", () => {
    expect(
      visibleLinks({
        live: "https://chiro.app",
        github: "https://github.com/placeholder/chiro",
        demo: "",
        paper: undefined,
      }),
    ).toEqual([["live", "https://chiro.app"]]);
  });
});

describe("linkLabel", () => {
  it("maps known keys and capitalises unknown ones", () => {
    expect(linkLabel("github")).toBe("See the code");
    expect(linkLabel("slides")).toBe("Slides");
  });
});

describe("toArchiveItem", () => {
  it("never carries placeholder links", () => {
    for (const entry of getAllWork()) {
      const hrefs = Object.values(toArchiveItem(entry).links) as string[];
      expect(hrefs.some((href) => isPlaceholderHref(href))).toBe(false);
    }
  });
});
