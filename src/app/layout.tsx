import type { Metadata } from "next";

import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { fontMono, fontSans } from "@/lib/fonts";
import { site } from "@site";

import "@/styles/globals.css";

/**
 * Root layout — SRS §8, §23.
 *
 * R8.1 / R8.9 — header and footer are here rather than in each page, so every
 * route gets them, including the 404 and any route added later.
 */
export const metadata: Metadata = {
  // R31.1 — makes every relative canonical and OG URL absolute.
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — ${site.role}`,
    template: `%s — ${site.name}`,
  },
  description: `${site.role}, ${site.focus}.`,
  // R32.x — no tracking, no third-party embeds, so no referrer or permission
  // leaks are possible from this site.
  referrer: "strict-origin-when-cross-origin",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${fontSans.variable} ${fontMono.variable} h-full antialiased`}
    >
      <body className="bg-bg text-text flex min-h-dvh flex-col">
        {/*
          R29.7 — the skip link is the first focusable element on every page and
          stays out of the way until it is focused.
        */}
        <a
          href="#main"
          className="bg-accent sr-only rounded-[var(--radius)] px-s-4 py-s-3 font-medium text-white focus:not-sr-only focus:absolute focus:top-s-3 focus:left-s-3 focus:z-100"
        >
          Skip to content
        </a>

        {/* R8.1 — persistent navigation, a sticky top bar (see Header). */}
        <Header />

        {children}

        <Footer />
      </body>
    </html>
  );
}
