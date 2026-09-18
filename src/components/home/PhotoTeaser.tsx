import Image from "next/image";
import Link from "next/link";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { getBlurPlaceholders, getPhotos } from "@/lib/content";

/**
 * Photography teaser — SRS §12.1, R12.4.
 *
 * Three photographs and a text link to the gallery. The gallery itself stays at
 * `/photography`, and that is the containment rule working rather than a
 * compromise: §4 keeps photography "adjacent, not equal", and a 20-image mason
 * grid with a lightbox on `/` would make it a peer of the work instead.
 *
 * R12.1 — far below the fold, so no photograph is above it.
 * R12.2 — not a hero, not a background, not a section divider.
 *
 * Deliberately NOT `PhotoGrid`. That component is a client component (it owns
 * the lightbox state), and using it here would put a fourth client component on
 * `/` and break R25.1. These three images are inert: nothing to click, nothing
 * to hydrate, no lightbox chunk in `/`'s bundle. R12.12 stays satisfied because
 * the lightbox is still only ever fetched on `/photography`.
 *
 * The first three of `getPhotos()` are the gallery's own lead images — the ones
 * §17.3 marks `priority: 1` and R20.8 eager-loads on the gallery page. They are
 * reused here rather than a second selection being maintained.
 */
const TEASER_COUNT = 3;

export function PhotoTeaser({ index }: { index?: string }) {
  const photos = getPhotos().slice(0, TEASER_COUNT);
  const blur = getBlurPlaceholders();

  if (photos.length === 0) return null;

  return (
    <section
      id="photography"
      aria-labelledby="photography-heading"
      className="flex flex-col gap-s-8"
    >
      <SectionHeading id="photography-heading" index={index}>
        Photography
      </SectionHeading>

      <ul className="grid grid-cols-3 gap-s-3">
        {photos.map((photo) => (
          <li key={photo.src}>
            <Image
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              // R20.6 — no runtime optimization for the gallery. R20.8 — these
              // are below the fold, so none of them is eager.
              unoptimized
              loading="lazy"
              sizes="(max-width: 640px) 33vw, 320px"
              {...(blur[photo.src]
                ? { placeholder: "blur" as const, blurDataURL: blur[photo.src] }
                : {})}
              // R15.2 — a broken image degrades to the surface colour.
              // A fixed ratio keeps three different photographs on one baseline
              // and stops the row reflowing as they load (CLS, §30.1).
              className="bg-surface aspect-4/5 w-full rounded-[var(--radius)] object-cover"
            />
          </li>
        ))}
      </ul>

      {/*
        R12.4 — the link is text, and R26.1 keeps it out of the accent: the
        accent belongs to the conversion paths, and photography is explicitly
        adjacent rather than equal (§4).
      */}
      <p>
        <Link
          href="/photography"
          className="hover:decoration-accent text-step-0 underline decoration-1 underline-offset-4"
        >
          I also shoot. →
        </Link>
      </p>
    </section>
  );
}
