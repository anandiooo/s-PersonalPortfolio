import { AboutSection } from "@/components/home/AboutSection";
import { Hero } from "@/components/home/Hero";
import { Trajectory } from "@/components/home/Trajectory";
import { WorkSection } from "@/components/home/WorkSection";
import { ContactSection } from "@/components/layout/ContactSection";
import { buildMetadata, personJsonLd } from "@/lib/metadata";
import { site } from "@site";

/**
 * Home — the whole site, on one page. SRS §9.1 as amended v3.0, v3.4, v3.5.
 *
 * Section order is fixed:
 *
 *   HERO → 01 WORK → 02 TRAJECTORY → 03 ABOUT → 04 CONTACT
 *
 * v3.5 merged the two work sections. They were `01 LATEST WORK` (three pinned
 * entries) and `02 ALL OF MY WORK` (the same archive, all fifteen) — the same
 * body of work, drawn twice, with the second section's only job being to say
 * "and here is the rest of it". One section now: a six-entry preview, and the
 * complete filterable archive behind a disclosure inside it. Trajectory, About
 * and Contact each move down one ordinal, so the page has four numbered
 * sections rather than five. The count in the headings is the contents list for
 * this page, and a gap in it would be the one way a reader could tell a section
 * had been deleted rather than moved.
 *
 * v3.4 removed Photography as a section: it is a paragraph inside About now
 * (see `AboutPhotography`), so Contact moved up from 06 to 05.
 *
 * v3.8 takes the archive off the page. `/` ends on three tiles and one link;
 * everything else lives at `/work`, which is a real route again with a modal
 * shell over it. Nothing about the section order changes — the four numbered
 * sections are still four — but the page is now a pitch that hands off rather
 * than an index that contains everything.
 *
 * Until v3.0 this page held five blocks and the rest of the site lived at
 * `/work`, `/photography` and `/about`. v3.0–v3.7 made all three sections here,
 * with 301s to their anchors. v3.8 undoes that for `/work` alone: the archive
 * was the one of the three that could not shrink to a section, and the anchor
 * it was redirected to no longer holds it. `/about` and `/photography` stay
 * withdrawn. `/work/[slug]` survives because a case study needs a URL of its own
 * for link previews (§6.2, R31.1).
 *
 * The hero is unnumbered and outside the wrapper below, because it is the block
 * the rest of the page reports to rather than a peer of the four sections under
 * it. v3.4 makes it the full first screen; the break after it, `pb-s-24`, is
 * what separates the viewport-filling lead from the first numbered section.
 *
 * Server component, with one exception. R25.1 budgets three client components
 * on this route and one is spent: the Header, in the layout. v3.8 is the pass
 * that gave the second slot back — `WorkArchive` left with the archive, and
 * `WorkSection` is now inert markup. That is the whole section: three tiles,
 * three links, a hairline and a count, none of which needs state. The freed
 * slots are not spent here; anything that takes one still wants a milestone
 * note.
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
        {/* 01 — the work. Three recent entries and the way to the rest (v3.8).
            It reads the content layer itself: the page does not project the
            list for it, because the section owns its own selection. */}
        <WorkSection index="01" />

        {/* 02 — the trajectory strip, one screen or less (R9.9). Its year links
            now navigate to `/work?year=YYYY` rather than to an anchor on this
            page — a real `<a>`, for the reason `Trajectory.tsx` gives. */}
        <Trajectory />

        {/* 03 — who is behind it. §9.5's Short About, §13's body, and v3.4's
            photography subsection, all in one section. */}
        <AboutSection index="03" />

        {/* 04 — the conversion path the whole page exists for (§2.1). */}
        <ContactSection id="home-contact-heading" index="04" />
      </div>
    </main>
  );
}
