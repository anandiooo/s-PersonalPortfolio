import { describe, expect, it } from "vitest";

import { site } from "@site";

import manifest from "../app/manifest.ts";
import {
  breadcrumbJsonLd,
  buildMetadata,
  caseStudyJsonLd,
  ogImagePath,
  personJsonLd,
  serializeJsonLd,
  workCollectionJsonLd,
} from "./metadata.ts";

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



const isAbsolute = (u: string) => u.startsWith(`${site.url}/`);

describe("structured data", () => {
  const entry = {
    slug: "chiro",
    title: "Chiro",
    shortDescription: "Posture coach",
    startDate: "2026-01",
    endDate: null,
    cover: "/work/chiro/cover.webp",
    technologies: ["Python", "ONNX"],
  };

  it("Person lists every social profile", () => {
    expect(personJsonLd().sameAs).toEqual(Object.values(site.socials));
  });

  it("CreativeWork uses absolute URLs and the author", () => {
    const ld = caseStudyJsonLd(entry);
    expect(ld["@type"]).toBe("CreativeWork");
    expect(isAbsolute(ld.url)).toBe(true);
    expect(isAbsolute(ld.image)).toBe(true);
    expect(ld.keywords).toBe("Python, ONNX");
    expect(ld.author.name).toBe(site.name);
    expect(ld).not.toHaveProperty("dateModified");
  });

  it("BreadcrumbList numbers items from 1 with absolute URLs", () => {
    const ld = breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Work", path: "/work" },
    ]);
    expect(ld.itemListElement.map((i) => i.position)).toEqual([1, 2]);
    expect(ld.itemListElement.every((i) => isAbsolute(i.item))).toBe(true);
  });

  it("CollectionPage lists every entry", () => {
    const ld = workCollectionJsonLd([entry]);
    expect(ld.mainEntity.numberOfItems).toBe(1);
    expect(isAbsolute(ld.mainEntity.itemListElement[0].url)).toBe(true);
  });

  it("serialisation escapes <", () => {
    expect(serializeJsonLd({ a: "</script>" })).not.toContain("<");
  });
});

describe("manifest", () => {
  it("carries the site identity and icons", () => {
    const m = manifest();
    expect(m.name).toBe(site.title);
    expect(m.short_name).toBe(site.name);
    expect(m.start_url).toBe("/");
    expect(m.icons?.map((i) => i.src)).toEqual(["/icon.svg", "/apple-icon"]);
  });
});
