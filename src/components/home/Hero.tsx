import Link from "next/link";

import { Button } from "@/components/ui/Button";
import { site } from "@site";

/**
 * Hero — SRS §9.2, R9.1–R9.4.
 *
 * R9.1 — everything below must be above the fold at 375×667: name; role,
 * institution and focus; current build with a link; availability; email button;
 * CV button; GitHub link.
 *
 * The name uses the fluid display step (§26.1). Its floor, 2.125rem, is within
 * 1px of the old fixed size, so the mobile fold is unchanged by construction —
 * the step only grows once there is width to spend, reaching ~54px at 1280px.
 * That is what makes it safe to have an apex element at all under R9.1.
 *
 * Three movements, in the order a recruiter reads them (§3, audience 1):
 * identity → what I am doing now → how to reach me. Hierarchy inside each is
 * carried by weight, colour and size rather than by rules or boxes (R26.2).
 *
 * R9.3 — no photograph, video, canvas or animated background.
 * R9.4 — nothing animates in on first paint. This is the LCP element, so it is
 *        deliberately a server component with no `Reveal` and no transition on
 *        the text itself.
 */
export function Hero() {
  return (
    <section aria-labelledby="hero-name" className="flex flex-col gap-s-8">
      <div className="flex flex-col gap-s-3">
        <h1
          id="hero-name"
          // Tight tracking is what keeps a display size from looking loose;
          // Inter needs about -2% at this scale to hold together.
          className="text-step-6 font-semibold tracking-[-0.02em]"
        >
          {site.name}
        </h1>

        {/*
          R9.2 — copy comes from site.config.ts, never from this file.

          Full text colour, not muted: this line carries role, institution and
          focus, which is the densest information on the site for audience 1.
          It steps down from the name by weight and size, so it does not need to
          give up contrast as well (16.96:1 rather than 4.63:1).
        */}
        <p className="text-step-1 max-w-[var(--measure)]">
          {site.role}, {site.focus}.
        </p>
      </div>

      <div className="flex flex-col gap-s-2">
        <p className="max-w-[var(--measure)]">
          <Link
            href={site.currentBuild.href}
            className="text-accent underline underline-offset-2"
          >
            {site.currentBuild.text}
          </Link>
        </p>

        {/*
          R8.12 — availability has one source, so it cannot contradict the CV.
          Set in mono: it is a status field rather than prose, and the mono face
          is how this site marks metadata throughout. Sentence case, not upper —
          uppercasing a full sentence costs legibility for no gain.
        */}
        <p className="text-text-muted font-mono text-step-n1">
          {site.availability}
        </p>
      </div>

      {/*
        R8.2 — email and CV read as actions, not links. Both come from the shared
        Button so the hero cannot drift from the header and the contact blocks;
        this markup used to hand-roll the same class strings a third time.
        GitHub stays a plain text link: it is corroboration, not a conversion
        path, and giving it equal weight would flatten the three back together.
      */}
      <ul className="flex flex-wrap items-center gap-s-3">
        <li>
          <Button href={`mailto:${site.email}`} variant="primary">
            Email
          </Button>
        </li>
        <li>
          <Button
            href={site.cv}
            variant="secondary"
            // R14.2 — a sensible filename on the downloaded file.
            download={`${site.name}-CV.pdf`}
          >
            CV
          </Button>
        </li>
        <li>
          <a
            href={site.socials.github}
            target="_blank"
            rel="noopener noreferrer"
            className="text-text-muted hover:text-text inline-flex min-h-11 items-center px-s-3 text-step-0 no-underline transition-colors duration-200 ease-out"
          >
            GitHub
          </a>
        </li>
      </ul>
    </section>
  );
}
