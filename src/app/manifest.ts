import type { MetadataRoute } from "next";

import { site } from "@site";

/**
 * Web app manifest (v3.9). Identity from site.config.ts; colours duplicate
 * `--bg` / `--accent` in globals.css, as icon.svg and the OG route already do.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.title,
    short_name: site.name,
    description: `${site.role}, ${site.focus}.`,
    start_url: "/",
    display: "browser",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
