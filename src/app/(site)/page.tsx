import { ViewTransition } from "react";

import { AboutSection } from "@/components/home/AboutSection";
import { Approach } from "@/components/home/Approach";
import { Hero } from "@/components/home/Hero";
import { WorkSection } from "@/components/home/WorkSection";
import { ContactSection } from "@/components/layout/ContactSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildMetadata, personJsonLd } from "@/lib/metadata";
import { site } from "@site";

/**
 * Home — the whole pitch, on one page, told as a story. SRS §9.1.
 *
 * Section order (the chapters in `site.story`):
 *
 *   HELLO → ABOUT → HOW I THINK → WORK → CONTACT
 *
 * Each chapter (except the last) ends with a bridge line that leads into the
 * next. The order, nav labels and bridges live in `site.story`.
 * Work shows the three newest entries and the rest behind a native <details>.
 * `/about` and `/photography` stay retired and redirect to `/#about`;
 * `/[slug]` is the case-study route.
 *
 * Server component throughout; the client JS on `/` is the Header's
 * scroll-spy and the layout's `RevealObserver` (R25.1).
 */

export const metadata = buildMetadata({
  // The same value the root layout sets, from the same source. Kept explicit
  // rather than dropped, because `buildMetadata` requires a title and because
  // this route's description deliberately differs from the layout's.
  title: site.title,
  // v3.4 — the availability line left this string with `site.availability`.
  // A description is for a search result, so it now leads with what the site is
  // rather than with a status that could go stale in it.
  description: `${site.role}, ${site.focus}.`,
  path: "/",
});

export default function Home() {
  return (
    /*
      §27 "Page transition: View Transitions API" — the page fades and rises
      between `/` and a case study, and a card's cover and title morph into
      the case study's. It fires only on a client navigation (a React
      transition), never on a hard load. `default="none"` keeps in-page anchor
      jumps and re-renders from animating. Timing and reduced-motion handling
      live in globals.css.
    */
    <ViewTransition enter="page" exit="page" default="none">
      {/* v4.9 — one stack and one gap for every section, and the same gap
          again before the footer (`pb-section`), so the rhythm is the same
          from the hero to the end of the page and on every other route. */}
      <main
        id="main"
        className="mx-auto flex w-full max-w-[var(--page)] flex-1 flex-col gap-section px-s-6 pb-section"
      >
        {/*
        R31.4 — JSON-LD Person, so a search result can associate the name with
        BINUS and the GitHub/LinkedIn profiles instead of guessing. Rendered as a
        plain <script>, not next/script: structured data is not executable code.

        The `<` escaping is the XSS guard the framework docs recommend — every
        value here comes from site.config.ts, but the escape costs nothing and
        keeps the pattern correct if a field ever carries user-supplied text.
      */}
        <JsonLd data={personJsonLd()} />

        {/* Hello. The anchor the navbar's first item targets. */}
        <div id="home">
          <Hero />
        </div>

        {/* Where I'm coming from. */}
        <AboutSection />

        {/* How I think. */}
        <Approach />

        {/* What I've built. */}
        <WorkSection />

        {/* What's next. The conversion path (§2.1). */}
        <ContactSection id="home-contact-heading" sectionId="contact" />
      </main>
    </ViewTransition>
  );
}
