import Image from "next/image";

import { PhotoCarousel } from "@/components/home/PhotoCarousel";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getBlurPlaceholders, getPhotos } from "@/lib/content";
import { site } from "@site";

/**
 * Photography, as a personal detail inside About — SRS §12, R12.1–R12.4
 * (amended v3.4), and §13.
 *
 * This was `PhotoTeaser`: three stills and a text link to `/photography`. v3.4
 * removes that route, so the link had nowhere to go and the section stopped
 * being a doorway. What is left is the part that was doing the work — three
 * photographs and a sentence — folded into About, where the rest of the
 * non-professional detail already lives.
 *
 * R12.1/R12.2 still hold and are still the reason this is shaped the way it is.
 * §4 keeps photography "adjacent, not equal", so:
 *
 *   - it is an `h3` under About's `h2`, not a numbered section of its own. It
 *     was section 05 of six with a rule and an ordinal, which gave it the same
 *     visual rank as the work; a heading two levels down cannot make that claim.
 *   - the strip is capped to a third of the column and three images. No
 *     lightbox, no click target, no gallery.
 *   - the images stay inert. That is also what keeps R25.1 (≤3 client
 *     components on `/`) intact: `PhotoGrid` and `Lightbox` are gone with the
 *     route, so nothing here hydrates. R12.12's code-split guarantee is trivially
 *     kept — there is no lightbox left on the site to load.
 *
 * v5 — the three stills became a carousel of every photograph, at the owner's
 * request. The images are still server-rendered and inert (no lightbox);
 * only the previous/next buttons hydrate (PhotoCarousel).
 */
export function AboutPhotography() {
  const photos = getPhotos();
  const blur = getBlurPlaceholders();

  if (photos.length === 0) return null;

  return (
    <div className="flex flex-col gap-s-4">
      <SectionHeading id="photography-heading" level={3} rule={false}>
        {site.photography.heading}
      </SectionHeading>

      {/*
        R12.4 — the link is text. It no longer points at a gallery, so it is not
        a link at all: the sentence is the whole statement, and inventing a
        destination for it would be the second route this pass removed.
      */}
      <p data-reveal>{site.photography.note}</p>

      {/*
        v5 — a carousel of every photograph, at the owner's request. The strip
        scrolls and snaps in CSS; `PhotoCarousel` adds previous/next buttons.
        Each slide is a fixed width so a few show at once on any screen.
      */}
      <PhotoCarousel label="Photographs">
        {photos.map((photo) => (
          <li
            key={photo.src}
            className="w-[42%] shrink-0 snap-start sm:w-[30%] lg:w-[22%]"
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              // R20.6 — no runtime optimization for the gallery. R20.8 — these
              // are far below the fold, so none of them is eager.
              unoptimized
              loading="lazy"
              sizes="(max-width: 640px) 42vw, (max-width: 1024px) 30vw, 13rem"
              {...(blur[photo.src]
                ? { placeholder: "blur" as const, blurDataURL: blur[photo.src] }
                : {})}
              // R15.2 — a broken image degrades to the surface colour. A fixed
              // ratio keeps every photograph on one baseline and stops the
              // strip reflowing as they load (CLS, §30.1).
              className="bg-surface aspect-4/5 w-full rounded-[var(--radius)] object-cover"
            />
            <p className="text-text-muted mt-s-2 font-mono text-step-n1">
              {photo.location}, {photo.year}
            </p>
          </li>
        ))}
      </PhotoCarousel>
    </div>
  );
}
