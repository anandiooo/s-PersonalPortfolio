import { MDXRemote } from "next-mdx-remote/rsc";
import Image from "next/image";

import { mdxComponents } from "@/components/mdx/MDXComponents";
import { Button } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getAbout } from "@/lib/content";
import { isPlaceholderSrc } from "@/lib/placeholder";
import { buildMetadata, SITE_SECTIONS } from "@/lib/metadata";
import { site } from "@site";

/**
 * About — SRS §13, R13.1–R13.5.
 *
 * R13.1 — 200–350 words, first person, specific. The body lives in
 *          content/about.mdx and its length is gated at build time, so this
 *          page cannot quietly drift out of range.
 * R13.5 — education is plain text. No logo, no card, no institution badge.
 */

export const metadata = buildMetadata({
  ...SITE_SECTIONS.about,
  path: "/about",
});

export default function AboutPage() {
  const { body } = getAbout();

  const profiles = [
    { href: `mailto:${site.email}`, label: site.email, external: false },
    { href: site.socials.linkedin, label: "LinkedIn", external: true },
    { href: site.socials.github, label: "GitHub", external: true },
  ];

  return (
    <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-s-6 py-s-16">
      <h1 className="text-step-4 font-semibold tracking-[-0.02em]">About</h1>

      <div className="mt-s-16 flex flex-col gap-s-8 sm:flex-row sm:items-start sm:gap-s-12">
        {/* R13.2 — portrait. R12.3 — the only photograph outside /photography.
            Sized to match the homepage portrait so the two read as one person's
            site rather than two treatments. */}
        <Image
          src="/about/placeholder-portrait.svg"
          alt={`Portrait of ${site.name}`}
          width={1200}
          height={1500}
          priority
          sizes="(max-width: 640px) 100vw, 240px"
          unoptimized={isPlaceholderSrc("/about/placeholder-portrait.svg")}
          className="bg-surface h-auto w-full max-w-[240px] rounded-[var(--radius)] object-cover"
        />

        <div className="prose flex-1">
          <MDXRemote source={body} components={mdxComponents} />
        </div>
      </div>

      {/* R13.5 — plain text, and it says what the degree is and when it ends. */}
      <section
        aria-labelledby="education-heading"
        className="mt-s-24 flex flex-col gap-s-4"
      >
        <SectionHeading id="education-heading">Education</SectionHeading>
        <p className="text-step-1 max-w-[var(--measure)]">
          {site.education.institution} — {site.education.programme}. Expected
          graduation{" "}
          <span className="tabular-nums">{site.education.graduation}</span>.
        </p>
      </section>

      {/*
        R13.3 — activities are one compact inline list. No cards, no links, no
        detail pages, and no year of their own beyond the parenthetical: they
        are context for the work, not entries.
      */}
      <section
        aria-labelledby="activities-heading"
        className="mt-s-16 flex flex-col gap-s-4"
      >
        <SectionHeading id="activities-heading">Activities</SectionHeading>
        <p className="text-text-muted max-w-[var(--measure)]">
          {site.activities.join(" · ")}
        </p>
      </section>

      {/* R13.4 — email, LinkedIn, GitHub, availability. */}
      <section
        aria-labelledby="about-contact-heading"
        className="mt-s-24 flex flex-col gap-s-6"
      >
        <div className="flex flex-col gap-s-3">
          <SectionHeading id="about-contact-heading">
            Get in touch
          </SectionHeading>
          {/* R8.12 — the same availability string as the hero, from one source. */}
          <p className="text-text-muted max-w-[var(--measure)]">
            {site.availability}
          </p>
        </div>

        <ul className="flex flex-wrap items-center gap-s-6">
          {profiles.map((profile) => (
            <li key={profile.label}>
              <a
                href={profile.href}
                {...(profile.external
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className="hover:decoration-accent inline-flex min-h-11 items-center text-step-0 underline decoration-1 underline-offset-4"
              >
                {profile.label}
              </a>
            </li>
          ))}
        </ul>

        <div>
          <Button
            href={site.cv}
            variant="secondary"
            download={`${site.name}-CV.pdf`}
          >
            Download CV (PDF)
          </Button>
        </div>
      </section>
    </main>
  );
}
