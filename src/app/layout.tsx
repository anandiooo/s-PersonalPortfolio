import type { Metadata } from "next";

import { fontMono, fontSans } from "@/lib/fonts";
import { site } from "@site";

import "@/styles/globals.css";

/**
 * Root layout — SRS §8, §23.
 *
 * The document shell only: `<html>`, `<body>`, the fonts, the default metadata
 * and the skip link.
 *
 * R8.1 / R8.9 used to be satisfied here, on the reasoning that putting the
 * header and footer above every route meant every route got them — including
 * the 404 and anything added later. That is no longer true. The chrome now
 * lives in `(site)/layout.tsx` so the two status pages can render without it;
 * see that file, and docs/status.md for the recorded deviation.
 */
export const metadata: Metadata = {
  // R31.1 — makes every relative canonical and OG URL absolute.
  metadataBase: new URL(site.url),
  // R31.1 — the site title, from site.config.ts. A plain string rather than
  // `{ default, template }`: with no template, a page that sets a title of its
  // own replaces this one outright instead of being wrapped in it, so
  // `/photography` is titled "Photography" and not "Photography | Anandhio
  // Varistama". `/` sits in this layout's own segment, so it takes this value
  // directly.
  title: site.title,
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
          stays out of the way until it is focused. It is kept here rather than
          in `(site)/layout.tsx` so the requirement holds uniformly, though on
          the chrome-free status pages there is no navigation to skip.
        */}
        <a
          href="#main"
          className="bg-accent sr-only rounded-[var(--radius)] px-s-4 py-s-3 font-medium text-white focus:not-sr-only focus:absolute focus:top-s-3 focus:left-s-3 focus:z-100"
        >
          Skip to content
        </a>

        {children}
      </body>
    </html>
  );
}
