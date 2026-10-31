import { AboutSection } from "@/components/home/AboutSection";
import { Hero } from "@/components/home/Hero";
import { Trajectory } from "@/components/home/Trajectory";
import { WorkSection } from "@/components/home/WorkSection";
import { ContactSection } from "@/components/layout/ContactSection";
import { buildMetadata, personJsonLd } from "@/lib/metadata";
import { site } from "@site";

/**
 * Home — the whole pitch, on one page. SRS §9.1 (v3.9).
 *
 * Section order is fixed:
 *
 *   HERO → 01 WORK → 02 TRAJECTORY → 03 ABOUT → 04 CONTACT
 *
 * 01 Work shows the three newest entries, the rest behind a native <details>,
 * and a link to `/work` — the filterable archive, a route of its own. Trajectory
 * deep-links into `/work?year=YYYY`. `/about` and `/photography` stay retired
 * and redirect to `/#about`; `/work/[slug]` is the case-study route.
 *
 * Server component throughout; the only client JS on `/` is the Header's
 * scroll-spy (R25.1).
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
    <main
      id="main"
      className="mx-auto w-full max-w-[var(--page)] flex-1 px-s-6"
    >
      {/*
        R31.4 — JSON-LD Person, so a search result can associate the name with
        BINUS and the GitHub/LinkedIn profiles instead of guessing. Rendered as a
        plain <script>, not next/script: structured data is not executable code.

        The `<` escaping is the XSS guard the framework docs recommend — every
        value here comes from site.config.ts, but the escape costs nothing and
        keeps the pattern correct if a field ever carries user-supplied text.
      */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(personJsonLd()).replace(/</g, "\\u003c"),
        }}
      />

      {/* The anchor the navbar's Home item targets. On a page this long, "go
          home" and "go to the top" are the same request. */}
      <div id="home" className="pb-s-24">
        <Hero />
      </div>

      {/*
        The four numbered sections, one container each.

        One wrapper and one gap (v2.2, unchanged by v3.0). These are peers a
        reader may take in any order, so the gap separates them and the 01–04
        ordinals say which is which (R26.2 — hierarchy carried by type scale and
        spacing). Each container is the `<section>` its component already
        renders, so there is no per-section wrapper div to keep in step with it.
      */}
      <div className="flex flex-col gap-s-40 pb-s-24">
        {/* 01 — three newest, the rest in a <details>, and a link to /work. */}
        <WorkSection index="01" />

        {/* 02 — the trajectory strip (R9.9); years link to /work?year=YYYY. */}
        <Trajectory index="02" />

        {/* 03 — who is behind it. §9.5's Short About, §13's body, and v3.4's
            photography subsection, all in one section. */}
        <AboutSection index="03" />

        {/* 04 — the conversion path the whole page exists for (§2.1). */}
        <ContactSection id="home-contact-heading" index="04" />
      </div>
    </main>
  );
}
