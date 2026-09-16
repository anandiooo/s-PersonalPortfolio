import { ContactActions } from "@/components/layout/ContactActions";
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
    <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-s-6 py-s-16">
      <header className="flex flex-col gap-s-4">
        <h1 className="text-step-4 font-semibold tracking-[-0.02em]">
          Photography
        </h1>
        <p className="text-step-1 max-w-[var(--measure)]">
          Photographs, mostly taken while walking somewhere else. Location and
          year only — no gear lists, no captions.
        </p>
      </header>

      <div className="mt-s-16">
        <PhotoGrid photos={photos} blur={blur} />
      </div>

      {/*
        R12.11 — one line of context and an email link. The footer's CV and
        social links sit below this in the site footer; this is the section
        footer, and it stays to the point.
      */}
      <section
        aria-labelledby="photography-contact-heading"
        className="mt-s-24 flex flex-col gap-s-6"
      >
        <div className="flex flex-col gap-s-3">
          <SectionHeading id="photography-contact-heading">
            Get in touch
          </SectionHeading>
          <p className="text-text-muted max-w-[var(--measure)]">
            If a photograph is somewhere you recognise, or somewhere you want to
            go, I am happy to say where it was taken.
          </p>
        </div>
        <ContactActions />
      </section>
    </main>
  );
}
