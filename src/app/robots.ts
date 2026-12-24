import type { MetadataRoute } from "next";

import { site } from "@site";

/** Everything may be read. `/maintenance` says `noindex` itself. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
