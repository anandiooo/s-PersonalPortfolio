import { ContactSection } from "@/components/layout/ContactSection";
import { FeaturedWork } from "@/components/home/FeaturedWork";
import { Hero } from "@/components/home/Hero";
import { ShortAbout } from "@/components/home/ShortAbout";
import { Trajectory } from "@/components/home/Trajectory";
import { buildMetadata, personJsonLd } from "@/lib/metadata";
import { site } from "@site";

/**
 * Home — SRS §9.1, amended v2.2. Section order is fixed:
 *
 *   HERO → FEATURED WORK (closing with the ARCHIVE LINK) → TRAJECTORY →
 *   SHORT ABOUT → CONTACT
 *
 * The archive link is no longer a block of its own between TRAJECTORY and
 * SHORT ABOUT: it is the last row of FEATURED WORK, in that component. See the
 * note there for why.
 *
 * Server component. R25.1 budgets three client components on this route: the
 * Header (in the layout), `Reveal`, and one contingency — currently unused.
 */

export const metadata = buildMetadata({
  // The same value the root layout sets, from the same source. Kept explicit
  // rather than dropped, because `buildMetadata` requires a title and because
  // this route's description deliberately differs from the layout's.
  title: site.title,
  description: `${site.role}, ${site.focus}. ${site.availability}`,
  path: "/",
});

export default function Home() {
  return (
    <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-s-6">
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

      {/*
        The identity block — unnumbered, and outside the wrapper below, because
        it is the block the rest of the page reports to rather than a peer of
        the four sections under it.

        R9.1 — it carries its own top padding, so the fold at 375×667 is spent
        on content rather than on a uniform page margin.

        Its break below, `pb-s-48`, is the largest interval on the page and the
        only place `--s-48` is spent. The lead has to outrank the sections it
        introduces, and at the sections' own `--s-40` it would merely match
        them; the same pair of values is used on every route, so the relationship
        between lead and sections is the same wherever you land.
      */}
      <div className="pt-s-16 pb-s-48 sm:pt-s-24">
        <Hero />
      </div>

      {/*
        The four numbered sections, in the order §9.1 fixes, one container each.

        One wrapper and one gap (amended v2.2). These used to be grouped — 01,
        02 and the archive link held closer to one another than to 03 and 04 —
        which made the page a composition of movements, but it also said that 02
        was a subdivision of 01 rather than a section in its own right, and the
        headings' own 01–04 ordinals were already saying otherwise. The gap is
        now the only thing this wrapper says, and the ordinals say the rest
        (R26.2 — hierarchy carried by type scale and spacing).

        Each container is the `<section>` its component already renders, so
        there is no per-section wrapper div to keep in step with it.
      */}
      <div className="flex flex-col gap-s-40 pb-s-24">
        {/* 01 — the work, closing with the archive exit. */}
        <FeaturedWork />

        {/* 02 — the trajectory strip, one screen or less (R9.9). */}
        <Trajectory />

        {/* 03 — who is behind it. */}
        <ShortAbout />

        {/* 04 — the conversion path the whole page exists for (§2.1). */}
        <ContactSection
          id="home-contact-heading"
          index="04"
          note={site.availability}
        />
      </div>
    </main>
  );
}
