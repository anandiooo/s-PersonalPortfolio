import { ContactSection } from "@/components/layout/ContactSection";
import { AboutSection } from "@/components/home/AboutSection";
import { FeaturedWork } from "@/components/home/FeaturedWork";
import { Hero } from "@/components/home/Hero";
import { Trajectory } from "@/components/home/Trajectory";
import { ArchivePrefilter } from "@/components/work/ArchivePrefilter";
import { WorkArchive } from "@/components/work/WorkArchive";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  getAllTypes,
  getAllWork,
  getAllYears,
  toArchiveItem,
} from "@/lib/content";
import { buildMetadata, personJsonLd } from "@/lib/metadata";
import { site } from "@site";

/**
 * Home — the whole site, on one page. SRS §9.1 as amended v3.0, v3.4.
 *
 * Section order is fixed:
 *
 *   HERO → 01 LATEST WORK → 02 ALL OF MY WORK → 03 TRAJECTORY →
 *   04 ABOUT → 05 CONTACT
 *
 * v3.4 removed Photography as a section: it is a paragraph inside About now
 * (see `AboutPhotography`), so Contact moves up from 06 to 05 and the page has
 * five numbered sections rather than six. The count in the headings is the
 * contents list for this page, and a gap in it would be the one way a reader
 * could tell a section had been deleted rather than moved.
 *
 * Until v3.0 this page held five blocks and the rest of the site lived at
 * `/work`, `/photography` and `/about`. Those three are now sections here, and
 * the navbar scrolls to them instead of navigating. `/work` and `/about` are
 * gone, with 301s to their anchors; v3.4 retires `/photography` the same way.
 * `/work/[slug]` survives because a case study needs a URL of its own for link
 * previews (§6.2, R31.1).
 *
 * The hero is unnumbered and outside the wrapper below, because it is the block
 * the rest of the page reports to rather than a peer of the five sections under
 * it. v3.4 makes it the full first screen; the break after it, `pb-s-24`, is
 * what separates the viewport-filling lead from the first numbered section.
 *
 * Server component, with one exception. R25.1 budgets three client components
 * on this route and two are spent: the Header (in the layout) and `WorkArchive`,
 * which arrived with the archive section. v3.4 frees nothing and spends
 * nothing — the photography subsection is inert markup, and the retired
 * `/photography` route took `PhotoGrid` and `Lightbox` out of the build with it.
 * Anything that takes the third slot still wants a milestone note.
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
  // All of this is computed at build time (§24.1); the browser only filters.
  const entries = getAllWork().map(toArchiveItem);
  const types = getAllTypes();
  const years = getAllYears();

  return (
    <main id="main" className="mx-auto w-full max-w-[var(--page)] flex-1 px-s-6">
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
        The five numbered sections, one container each.

        One wrapper and one gap (v2.2, unchanged by v3.0). These are peers a
        reader may take in any order, so the gap separates them and the 01–05
        ordinals say which is which (R26.2 — hierarchy carried by type scale and
        spacing). Each container is the `<section>` its component already
        renders, so there is no per-section wrapper div to keep in step with it.
      */}
      <div className="flex flex-col gap-s-40 pb-s-24">
        {/* 01 — the work, closing with the exit to the archive below. */}
        <FeaturedWork />

        {/* 02 — everything else. Same archive the old `/work` route rendered:
            `ArchivePrefilter` still comes first so R10.4's deep link paints
            correctly, and the list is still fully present without JavaScript
            (R29.8). */}
        <section
          id="archive"
          aria-labelledby="archive-heading"
          className="flex flex-col gap-s-8"
        >
          <SectionHeading id="archive-heading" index="02">
            All of My Work
          </SectionHeading>

          <div>
            <ArchivePrefilter />
            <WorkArchive entries={entries} types={types} years={years} />
          </div>
        </section>

        {/* 03 — the trajectory strip, one screen or less (R9.9). */}
        <Trajectory />

        {/* 04 — who is behind it. §9.5's Short About, §13's body, and v3.4's
            photography subsection, all in one section. */}
        <AboutSection index="04" />

        {/* 05 — the conversion path the whole page exists for (§2.1). */}
        <ContactSection id="home-contact-heading" index="05" />
      </div>
    </main>
  );
}
