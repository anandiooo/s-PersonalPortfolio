import { ContactSection } from "@/components/layout/ContactSection";
import { PhotoGrid } from "@/components/photography/PhotoGrid";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getBlurPlaceholders, getPhotos } from "@/lib/content";
import { buildMetadata, SITE_SECTIONS } from "@/lib/metadata";

/**
 * Photography — SRS §12, R12.1–R12.12.
 *
 * The containment rules in §12.1 are enforced elsewhere, not here: R12.2 and
 * R12.3 are properties of the other pages, and R12.4 is the text-only link in
 * the homepage Short About.
 *
 * Page frame, as on every content route: a lead outside the wrapper, then one
 * wrapper at one gap holding the page's sections, with no `mt-*` at page level.
 */

export const metadata = buildMetadata({
  ...SITE_SECTIONS.photography,
  path: "/photography",
});

export default function PhotographyPage() {
  // R12.6 — the count thresholds are enforced in getPhotos(), so a gallery that
  // has grown past the cap fails the build rather than slowing the page down.
  const photos = getPhotos();
  const blur = getBlurPlaceholders();

  return (
    <main id="main" className="mx-auto w-full max-w-[var(--page)] flex-1 px-s-6">
      <div className="pt-s-16 pb-s-48 sm:pt-s-24">
        <header className="flex flex-col gap-s-4">
          <h1 className="text-step-4 font-semibold tracking-[-0.02em]">
            Photography
          </h1>
          <p className="text-step-1 max-w-[var(--measure)]">
            Photographs, mostly taken while walking somewhere else. Location and
            year only — no gear lists, no captions.
          </p>
        </header>
      </div>

      <div className="flex flex-col gap-s-40 pb-s-24">
        {/*
          The gallery needs a heading for the same reason the archive's list
          did: now that the page is framed as sections, a grid floating under
          the title is the one block whose place in the hierarchy is unstated
          (R29.2 — a section is named by its own heading).

          No wrapper around the grid, unlike the archive: `PhotoGrid` returns
          `[grid, lightbox?]` and the lightbox is `fixed`, so it is out of flow
          and the section's gap never applies to it.
        */}
        <section
          aria-labelledby="gallery-heading"
          className="flex flex-col gap-s-8"
        >
          <SectionHeading id="gallery-heading">Gallery</SectionHeading>

          <PhotoGrid photos={photos} blur={blur} />
        </section>

        {/* R12.11 — one line of context and an email link. The footer's CV and
            social links sit below this in the site footer; this is the section
            footer, and it stays to the point. */}
        <ContactSection
          id="photography-contact-heading"
          note="If a photograph is somewhere you recognise, or somewhere you want to go, I am happy to say where it was taken."
        />
      </div>
    </main>
  );
}
