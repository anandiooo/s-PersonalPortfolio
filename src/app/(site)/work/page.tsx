import { ContactSection } from "@/components/layout/ContactSection";
import { ArchivePrefilter } from "@/components/work/ArchivePrefilter";
import { WorkArchive } from "@/components/work/WorkArchive";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  getAllTypes,
  getAllWork,
  getAllYears,
  toArchiveItem,
} from "@/lib/content";
import { buildMetadata, SITE_SECTIONS } from "@/lib/metadata";
import { site } from "@site";

/**
 * Work archive — SRS §10, R7.1.
 *
 * This route reads no `searchParams`: doing so would make it dynamically
 * rendered and break R7.1. The query string is applied by `WorkArchive` in the
 * browser instead — see the note at the top of that file.
 *
 * Page frame, as on every content route: a lead outside the wrapper, then one
 * wrapper at one gap holding the page's sections. There is no `mt-*` at page
 * level — the wrapper's gap is the only thing separating blocks, so what the
 * reader sees is the gap plus the headings rather than a set of one-off margins
 * (R26.2).
 */

export const metadata = buildMetadata({
  ...SITE_SECTIONS.work,
  path: "/work",
});

export default function WorkPage() {
  // All of this is computed at build time (§24.1); the browser only filters.
  const entries = getAllWork().map(toArchiveItem);
  const types = getAllTypes();
  const years = getAllYears();

  return (
    <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-s-6">
      {/* R10.4 — parser-blocking, and rendered before the list it filters. */}
      <ArchivePrefilter />

      {/*
        The lead: the page's title and the sentence that says what is in here.
        Outside the wrapper because it reports to the sections below it rather
        than sitting among them, and its break below is the largest interval on
        the page for the same reason.
      */}
      <div className="pt-s-16 pb-s-48 sm:pt-s-24">
        <header className="flex flex-col gap-s-4">
          <h1 className="text-step-4 font-semibold tracking-[-0.02em]">
            Work
          </h1>
          <p className="text-step-1 max-w-[var(--measure)]">
            Everything I have built and can talk about — product work, AI
            systems, competition builds and client engagements.
          </p>
        </header>
      </div>

      <div className="flex flex-col gap-s-40 pb-s-24">
        {/*
          The list has a heading now that this page has a section frame. It is
          the only block whose place in the hierarchy you had to infer before:
          the h1 named the page and the entries followed it directly, so nothing
          said where the archive began (R29.2 — a section is named by its own
          heading).
        */}
        <section
          aria-labelledby="archive-heading"
          className="flex flex-col gap-s-8"
        >
          <SectionHeading id="archive-heading">Everything</SectionHeading>

          {/*
            Wrapped, and not because it wants a box: `WorkArchive` returns a
            fragment, so without this its count and its list would become
            siblings of the heading and the section's gap would stack on top of
            their own margins. One child, so the archive keeps its internal
            rhythm untouched.
          */}
          <div>
            <WorkArchive entries={entries} types={types} years={years} />
          </div>
        </section>

        {/*
          The archive was the one content route that did not end with a way to
          make contact — /photography, /about and the case study all did. Same
          component, same shape, so it is the same block here as everywhere.
        */}
        <ContactSection id="work-contact-heading" note={site.availability} />
      </div>
    </main>
  );
}
