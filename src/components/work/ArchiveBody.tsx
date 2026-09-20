import { ArchivePrefilter } from "@/components/work/ArchivePrefilter";
import { WorkArchive } from "@/components/work/WorkArchive";
import { getAllTypes, getAllWork, getAllYears, toArchiveItem } from "@/lib/content";

/**
 * The archive's body — SRS §10, R10.1–R10.7.
 *
 * One implementation with two shells, for the same reason `CaseStudyContent` has
 * two (R11.9):
 *
 *   `(site)/work/page.tsx`        the full page, reached by a direct link, a
 *                                 refresh, a crawler, or any browser without
 *                                 JavaScript.
 *   `@modal/(.)work/page.tsx`     the modal, opened by "View all work" on `/`.
 *
 * Keeping the content layer read and the two children in one place is what makes
 * "both shells show the same archive" true by construction. A second copy would
 * drift the first time the projection changed — and the failure would be quiet,
 * because each shell looks right on its own.
 *
 * Server component: the content read is build-time (§24.1), and only
 * `WorkArchive` hydrates.
 *
 * `ArchivePrefilter` must be the first thing here — R10.4's first-paint
 * guarantee is that it precedes the list it hides. See that file.
 */
export function ArchiveBody() {
  return (
    <>
      <ArchivePrefilter />
      <WorkArchive
        entries={getAllWork().map(toArchiveItem)}
        types={getAllTypes()}
        years={getAllYears()}
      />
    </>
  );
}
