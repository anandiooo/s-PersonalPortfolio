import { ArchivePrefilter } from "@/components/work/ArchivePrefilter";
import { WorkArchive } from "@/components/work/WorkArchive";
import {
  getAllTypes,
  getAllWork,
  getAllYears,
  toArchiveItem,
} from "@/lib/content";
import { buildMetadata, SITE_SECTIONS } from "@/lib/metadata";

/**
 * Work archive — SRS §10, R7.1.
 *
 * This route reads no `searchParams`: doing so would make it dynamically
 * rendered and break R7.1. The query string is applied by `WorkArchive` in the
 * browser instead — see the note at the top of that file.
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
    <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-s-6 py-s-16">
      {/* R10.4 — parser-blocking, and rendered before the list it filters. */}
      <ArchivePrefilter />

      <header className="flex flex-col gap-s-4">
        <h1 className="text-step-4 font-semibold tracking-[-0.02em]">Work</h1>
        <p className="text-step-1 max-w-[var(--measure)]">
          Everything I have built and can talk about — product work, AI systems,
          competition builds and client engagements.
        </p>
      </header>

      <div className="mt-s-16">
        <WorkArchive entries={entries} types={types} years={years} />
      </div>
    </main>
  );
}
