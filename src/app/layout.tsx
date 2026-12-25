import type { Metadata, Viewport } from "next";

import { Splash } from "@/components/layout/Splash";
import { fontSans } from "@/lib/fonts";
import { site } from "@site";

import "@/styles/globals.css";

/** The document itself: language, font, title, skip link and splash. */
export const metadata: Metadata = {
  // Turns every relative address below into a full one.
  metadataBase: new URL(site.url),
  // Every other page puts its own name in front: "echo | Anandhio Varistama".
  title: { default: site.title, template: `%s | ${site.name}` },
  description: `${site.role}, ${site.focus}.`,
  referrer: "strict-origin-when-cross-origin",
};

/** A phone paints the bar around the address white, like the page under it. */
export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // Links on a page scroll smoothly, but opening another page must not:
      // Next.js reads this and jumps to the top at once.
      data-scroll-behavior="smooth"
      // The splash script sets `data-splash` before hydration.
      suppressHydrationWarning
      className={`${fontSans.variable} h-full antialiased`}
    >
      <body className="bg-bg text-text flex min-h-dvh flex-col">
        {/* First in line for the keyboard, invisible until it has focus. */}
        <a
          href="#main"
          className="bg-text text-bg sr-only rounded-full px-s-4 py-s-3 font-medium focus:not-sr-only focus:absolute focus:top-s-3 focus:left-s-3 focus:z-100"
        >
          Skip to content
        </a>

        <script
          // Runs before the splash is painted, so it plays once per visit. If the
          // browser blocks storage, it just plays again.
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem("splash-seen"))document.documentElement.dataset.splash="seen";else sessionStorage.setItem("splash-seen","1")}catch(e){}`,
          }}
        />
        <Splash />

        {children}
      </body>
    </html>
  );
}
