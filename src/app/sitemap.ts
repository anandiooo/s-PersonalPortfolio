import type { MetadataRoute } from "next";

import { getAllWork } from "@/lib/content";
import { site } from "@site";

/** The home page and every project. A new project appears by itself. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${site.url}/`, changeFrequency: "monthly", priority: 1 },
    ...getAllWork().map((entry) => ({
      url: `${site.url}/${entry.slug}`,
      lastModified: `${entry.endDate ?? entry.startDate}-01`,
      changeFrequency: "yearly" as const,
      priority: 0.8,
    })),
  ];
}
