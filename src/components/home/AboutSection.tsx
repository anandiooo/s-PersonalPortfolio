import { MDXRemote } from "next-mdx-remote/rsc";

import { AboutPhotography } from "@/components/home/AboutPhotography";
import { mdxComponents } from "@/components/mdx/MDXComponents";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getAbout } from "@/lib/content";
import { site } from "@site";

/**
 * About — SRS §13, R13.1–R13.5, and §9.5's Short About, merged (amended v3.4).
 *
 * This was two sections on two routes: §9.5's one-paragraph Short About on `/`,
 * and §13's 200–350 word body on `/about`. v3.0 puts both on the same page, and
 * two adjacent About sections saying the same thing at different lengths is a
 * redundancy the merge created rather than a feature of it — so they are one
 * section here: the scannable paragraph first (which is what audience 1 reads),
 * then the long body for anyone still reading.
 *
 * v3.4 — three changes, all recorded in §13:
 *
 *   - **The portrait moved to the hero.** R13.2 asked for one, and v3.4's hero
 *     is where it now lives. Rendering it here as well would have put the same
 *     photograph of the same person on the same page twice, a screen apart.
 *     R13.2 is amended rather than dropped: the page still carries a portrait,
 *     it is simply the hero's.
 *   - **The availability line is gone.** R13.4 named four things for this
 *     block; the fourth had no source left once `site.availability` was
 *     removed, so R13.4 names three.
 *   - **Photography folded in** as the subsection below. It used to be section
 *     05 of six; §4's "adjacent, not equal" reads better as a paragraph in
 *     About than as a peer of the work.
 *
 * R13.5 — education is plain text. No logo, no card, no institution badge.
 * R13.3 — activities are one compact inline list. No cards, no links, no detail
 *          pages; they are context for the work, not entries.
 * R13.4 — email, LinkedIn and GitHub, as a text line. Kept here rather than
 *          delegated to the page's contact section: that section is four
 *          screens below and carries the action group, which does not include
 *          LinkedIn at all, so delegating would have dropped one of the three
 *          things the requirement names.
 *
 * Education, Activities, Photography and Reach me are `h3` under this section's
 * `h2`: they are parts of the About section, not peers of it, and R29.2 forbids
 * the skip that promoting them to `h2` would create on a page that already has
 * seven.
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

        {/* v3.4 — §12's photography, as the personal note that closes this
            section. Placed after the professional detail and before the way to
            make contact, so the last thing read is the human one. */}
        <AboutPhotography />

        {/*
          R13.4 — email, LinkedIn and GitHub, as text.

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
        </div>
      </div>
    </section>
  );
}
