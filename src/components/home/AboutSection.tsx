import { MDXRemote } from "next-mdx-remote/rsc";
import Image from "next/image";

import { mdxComponents } from "@/components/mdx/MDXComponents";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getAbout } from "@/lib/content";
import { isPlaceholderSrc } from "@/lib/placeholder";
import { site } from "@site";

/**
 * About — SRS §13, R13.1–R13.5, and §9.5's Short About, merged.
 *
 * This was two sections on two routes: §9.5's one-paragraph Short About on `/`,
 * and §13's 200–350 word body on `/about`. v3.0 puts both on the same page, and
 * two adjacent About sections saying the same thing at different lengths is a
 * redundancy the merge created rather than a feature of it — so they are one
 * section here: the scannable paragraph first (which is what audience 1 reads),
 * then the long body for anyone still reading.
 *
 * R13.5 — education is plain text. No logo, no card, no institution badge.
 * R13.3 — activities are one compact inline list. No cards, no links, no detail
 *          pages; they are context for the work, not entries.
 * R13.4 — email, LinkedIn, GitHub and availability, as a text line. Kept here
 *          rather than delegated to the page's contact section: that section is
 *          four screens below and carries Email and CV buttons but not the
 *          socials, so delegating would have dropped two of the four things the
 *          requirement names.
 * R13.2 — the portrait. R12.3 — with the photography teaser, one of only two
 *          places a photograph appears outside `/photography`.
 *
 * Education, Activities and Reach me are `h3` under this section's `h2`: they
 * are parts of the About section, not peers of it, and R29.2 forbids the skip
 * that promoting them to `h2` would create on a page that already has seven.
 *
 * Server component. R24.1 — the MDX body is read and compiled at build time.
 */
export function AboutSection({ index }: { index?: string }) {
  const { body } = getAbout();

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="flex flex-col gap-s-12"
    >
      <SectionHeading id="about-heading" index={index}>
        About
      </SectionHeading>

      <div className="flex flex-col gap-s-8">
        <div className="flex flex-col gap-s-8 sm:flex-row sm:items-start sm:gap-s-12">
          {/* Sized to match nothing else on the site, because it is the only
              portrait: 240px is where a face stops reading as an avatar and
              starts reading as a person. */}
          <Image
            src="/about/placeholder-portrait.svg"
            alt={`Portrait of ${site.name}`}
            width={1200}
            height={1500}
            sizes="(max-width: 640px) 100vw, 240px"
            unoptimized={isPlaceholderSrc("/about/placeholder-portrait.svg")}
            className="bg-surface h-auto w-full max-w-[240px] rounded-[var(--radius)] object-cover"
          />

          <div className="flex flex-1 flex-col gap-s-8">
            {/* §9.5 — the scannable version, from site.config.ts. */}
            <p className="max-w-[var(--measure)]">{site.shortAbout}</p>

            {/* R13.1 — 200–350 words, first person, specific. Held in
                content/about.mdx and length-gated at build time, so this page
                cannot quietly drift out of range. R11.4/R28.6 — `.prose` caps
                the reading column at 68ch. */}
            <div className="prose">
              <MDXRemote source={body} components={mdxComponents} />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-s-8">
        <div className="flex flex-col gap-s-4">
          <SectionHeading id="education-heading" level={3} rule={false}>
            Education
          </SectionHeading>
          <p className="text-step-1 max-w-[var(--measure)]">
            {site.education.institution} — {site.education.programme}. Expected
            graduation{" "}
            <span className="tabular-nums">{site.education.graduation}</span>.
          </p>
        </div>

        <div className="flex flex-col gap-s-4">
          <SectionHeading id="activities-heading" level={3} rule={false}>
            Activities
          </SectionHeading>
          <p className="text-text-muted max-w-[var(--measure)]">
            {site.activities.join(" · ")}
          </p>
        </div>

        {/*
          R13.4 — email, LinkedIn, GitHub and availability, as text.

          This is the one block §13 asked for that v3.0 could have quietly
          dropped: the page's own contact section is four screens below, and it
          carries Email and CV buttons but not the socials. R13.4 wants all four
          things next to the story that just earned them, so it stays here — and
          the availability line is R8.12's single source rather than a second
          copy of it.

          R32.3 — external links carry noopener noreferrer (they open in a new
          tab, which is the one place that matters).
        */}
        <div className="flex flex-col gap-s-4">
          <SectionHeading id="about-contact-heading" level={3} rule={false}>
            Reach me
          </SectionHeading>
          <p className="flex flex-wrap items-center gap-x-s-3 gap-y-s-1 text-step-1">
            <a
              href={`mailto:${site.email}`}
              className="hover:decoration-accent underline decoration-1 underline-offset-4"
            >
              {site.email}
            </a>
            <span aria-hidden="true" className="text-text-muted">
              ·
            </span>
            <a
              href={site.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:decoration-accent underline decoration-1 underline-offset-4"
            >
              GitHub
            </a>
            <span aria-hidden="true" className="text-text-muted">
              ·
            </span>
            <a
              href={site.socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:decoration-accent underline decoration-1 underline-offset-4"
            >
              LinkedIn
            </a>
          </p>
          <p className="text-text-muted max-w-[var(--measure)]">
            {site.availability}
          </p>
        </div>
      </div>
    </section>
  );
}
