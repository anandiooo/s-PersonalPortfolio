import { Inter, JetBrains_Mono } from "next/font/google";

/**
 * Self-hosted fonts — SRS R26.4.
 *
 * next/font downloads and self-hosts these at build time, so there is no
 * runtime request to fonts.googleapis.com and no layout shift on swap.
 * Both are exposed as CSS variables consumed by globals.css (§26.1).
 *
 * R26.3 — maximum two font families.
 */
export const fontSans = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const fontMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jetbrains-mono",
});
