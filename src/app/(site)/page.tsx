import Link from "next/link";

import { ContactActions } from "@/components/layout/ContactActions";
import { FeaturedWork } from "@/components/home/FeaturedWork";
import { Hero } from "@/components/home/Hero";
import { ShortAbout } from "@/components/home/ShortAbout";
import { Trajectory } from "@/components/home/Trajectory";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { buildMetadata, personJsonLd } from "@/lib/metadata";
import { site } from "@site";

/**
 * Home — SRS §9.1. Section order is fixed:
 *
 *   HERO → FEATURED WORK → TRAJECTORY → ARCHIVE LINK → SHORT ABOUT → CONTACT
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
        Movement 1 — identity and contact. R9.1: the hero carries its own top
        padding so the fold at 375×667 is spent on content rather than on a
        uniform page margin, and a larger break below it than between anything
        else, because it is the one element the rest of the page reports to.
      */}
      <div className="pt-s-16 pb-s-32 sm:pt-s-24">
        <Hero />
      </div>

      {/*
        The remaining movements. Spacing is deliberately uneven: `gap-s-40`
        between movements, `gap-s-24` inside one. A single uniform gap — which is
        what this was — reads as a list of blocks rather than a composition, and
        gives the eye nothing to group by (R26.2, and Deference: the structure
        should be legible without any ornament announcing it).
      */}
      <div className="flex flex-col gap-s-40 pb-s-24">
        {/*
          Movement 2 — the work, and the argument about it. Featured entries, the
          trajectory strip and the archive exit are one claim in three parts, so
          they sit closer to each other than to anything that follows.
        */}
        <div className="flex flex-col gap-s-24">
          <FeaturedWork />

          <Trajectory />

          {/*
            §9.1 — the archive link is its own block, not a line inside the
            featured work heading. It is the exit for anyone who has scrolled
            past three entries and wants the rest.
          */}
          <section aria-label="Work archive">
            {/*
              One hairline, not two. `border-y` boxed this row in while the
              spacing either side already separated it — the second rule was
              doing nothing the gap was not (R26.2).
            */}
            <Link
              href="/work"
              className="border-border hover:border-accent group flex flex-wrap items-baseline justify-between gap-s-2 border-t py-s-6 no-underline transition-colors duration-200 ease-out"
            >
              <span className="text-step-2 font-semibold">All work</span>
              <span className="text-text-muted text-step-n1 group-hover:text-text transition-colors duration-200 ease-out">
                Every project, newest first →
              </span>
            </Link>
          </section>
        </div>

        {/* Movement 3 — who is behind it. */}
        <ShortAbout />

        {/* Movement 4 — the conversion path the whole page exists for (§2.1). */}
        <section
          aria-labelledby="home-contact-heading"
          className="flex flex-col gap-s-6"
        >
          <div className="flex flex-col gap-s-3">
            <SectionHeading id="home-contact-heading" index="04">
              Get in touch
            </SectionHeading>
            <p className="text-text-muted max-w-[var(--measure)]">
              {site.availability}
            </p>
          </div>
          <ContactActions />
        </section>
      </div>
    </main>
  );
}
