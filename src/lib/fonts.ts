import { Inter } from "next/font/google";

/**
 * Self-hosted font — SRS R26.4.
 *
 * next/font downloads and self-hosts Inter at build time, so there is no
 * runtime request to fonts.googleapis.com and no layout shift on swap.
 * Exposed as a CSS variable consumed by globals.css (§26.1).
 *
 * R26.3 — a single font family across the whole site.
 */
export const fontSans = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});
