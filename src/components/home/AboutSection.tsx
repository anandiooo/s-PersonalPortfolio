import { MDXRemote } from "next-mdx-remote/rsc";

import { AboutPhotography } from "@/components/home/AboutPhotography";
import { Bridge } from "@/components/home/Bridge";
import { mdxComponents } from "@/components/mdx/MDXComponents";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getAbout } from "@/lib/content";
import { chapter } from "@/lib/story";
import { site } from "@site";

/**
 * About — SRS §13, R13.1–R13.5, and §9.5's Short About, merged (amended v3.4).
 *
 * This was two sections on two routes: §9.5's one-paragraph Short About on `/`,
 * and §13's 200–350 word body on `/about`. v3.0 puts both on the same page, and
 * two adjacent About sections saying the same thing at different lengths is a
 * redundancy the merge created rather than a feature of it — so they are one
 * section here, rendered as a single container: the lead sentence and the body
 * are one prose block, one reading column.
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
export function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="flex flex-col gap-s-8"
    >
      <SectionHeading id="about-heading">
        {chapter("about").title}
      </SectionHeading>

      <div data-reveal className="prose">
        <MDXRemote source={getAbout().body} components={mdxComponents} />
      </div>

      <div className="flex flex-col gap-s-4">
        <SectionHeading id="education-heading" level={3} rule={false}>
          Education
        </SectionHeading>

        <p data-reveal>
          {site.education.institution} — {site.education.programme}. Expected
          graduation{" "}
          <span className="tabular-nums">{site.education.graduation}</span>.
        </p>
      </div>

      <div className="flex flex-col gap-s-4">
        <SectionHeading id="activities-heading" level={3} rule={false}>
          Activities
        </SectionHeading>
        <p data-reveal>{site.activities.join(" · ")}</p>
      </div>

      {/* v3.4 — §12's photography, as the personal note that closes this
          section. Placed after the professional detail and before the way to
          make contact, so the last thing read is the human one. */}
      <AboutPhotography />

      <Bridge>{chapter("about").bridge}</Bridge>
    </section>
  );
}
