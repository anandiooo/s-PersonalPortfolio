import Image from "next/image";
import Link from "next/link";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { isPlaceholderSrc } from "@/lib/placeholder";
import { site } from "@site";

/**
 * Short About — SRS §9.5.
 *
 * One paragraph, a portrait, and a text-only link to /photography. The link is
 * deliberately text: an image preview here would turn the homepage into a
 * gallery and take the space the featured work needs.
 *
 * Server component — no client JS (§25).
 */
export function ShortAbout() {
  return (
    <section aria-labelledby="about-heading" className="flex flex-col gap-s-8">
      <SectionHeading id="about-heading" index="03">
        About
      </SectionHeading>

      <div className="flex flex-col gap-s-8 sm:flex-row sm:items-start sm:gap-s-12">
        <Image
          src="/about/placeholder-portrait.svg"
          alt={`Portrait of ${site.name}`}
          width={1200}
          height={1500}
          sizes="(max-width: 640px) 100vw, 240px"
          unoptimized={isPlaceholderSrc("/about/placeholder-portrait.svg")}
          className="bg-surface h-auto w-full max-w-[240px] rounded-[var(--radius)] object-cover"
        />

        <div className="flex flex-1 flex-col gap-s-4">
          <p className="max-w-[var(--measure)]">{site.shortAbout}</p>

          {/*
            R12.4 — text only, never an image preview. Not accent-coloured: the
            accent belongs to the conversion paths (email, CV, the flagship
            build), and photography is explicitly adjacent rather than equal
            (§4, principle 8). The underline still marks it as a link.
          */}
          <p>
            <Link
              href="/photography"
              className="hover:decoration-accent text-step-0 underline decoration-1 underline-offset-4"
            >
              I also shoot. →
            </Link>
          </p>

          <p>
            <Link
              href="/about"
              className="text-text-muted hover:text-text text-step-n1 underline decoration-1 underline-offset-4 transition-colors duration-200 ease-out"
            >
              More about me →
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
