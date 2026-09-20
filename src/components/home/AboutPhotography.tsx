import Image from "next/image";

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
 * Server component: no state, no client JS (§25).
 */
const PHOTO_COUNT = 3;

export function AboutPhotography() {
  const photos = getPhotos().slice(0, PHOTO_COUNT);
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
      <p className="text-text-muted max-w-[var(--measure)]">
        {site.photography.note}
      </p>

      {/*
        Capped in width rather than allowed to fill the column. Three
        photographs at full column width read as a gallery teaser — the thing
        §4 spends R12.1 keeping out of the work's way — and at this size they
        read as a footnote beside the prose, which is the register this needs.
      */}
      <ul className="grid max-w-[26rem] grid-cols-3 gap-s-3">
        {photos.map((photo) => (
          <li key={photo.src}>
            <Image
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              // R20.6 — no runtime optimization for the gallery. R20.8 — these
              // are far below the fold, so none of them is eager.
              unoptimized
              loading="lazy"
              sizes="(max-width: 640px) 33vw, 140px"
              {...(blur[photo.src]
                ? { placeholder: "blur" as const, blurDataURL: blur[photo.src] }
                : {})}
              // R15.2 — a broken image degrades to the surface colour. A fixed
              // ratio keeps three different photographs on one baseline and
              // stops the row reflowing as they load (CLS, §30.1).
              className="bg-surface aspect-4/5 w-full rounded-[var(--radius)] object-cover"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
