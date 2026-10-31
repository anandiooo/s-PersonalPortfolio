import { Suspense } from "react";

import { ArchiveView } from "@/components/work/ArchiveView";
import { JsonLd } from "@/components/seo/JsonLd";
import { WorkArchive } from "@/components/work/WorkArchive";
import { getAllTypes, getAllWork, getAllYears, toArchiveItem } from "@/lib/content";
import { buildMetadata, workCollectionJsonLd } from "@/lib/metadata";
import { site } from "@site";

/**
 * All work — SRS §10, R10.1–R10.8 (v3.9).
 *
 * A static route. The archive is prerendered unfiltered as the Suspense
 * fallback; `WorkArchive` applies `?year=&type=` on the client. No modal and no
 * intercepting route.
 */
export const metadata = buildMetadata({
  title: site.workArchive.title,
  description: site.workArchive.description,
  path: "/work",
});

export default function WorkIndexPage() {
  const entries = getAllWork().map(toArchiveItem);
  const years = getAllYears();
  const types = getAllTypes();

  return (
    <main id="main" className="mx-auto w-full max-w-[var(--page)] flex-1 px-s-6 py-s-16">
      <JsonLd data={workCollectionJsonLd(entries)} />
      <div className="flex flex-col gap-s-12">
        <header className="flex flex-col gap-s-4">
          <h1 className="text-step-4 font-semibold tracking-tight">{site.workArchive.title}</h1>
          <p className="text-text-muted max-w-[var(--measure)]">{site.workArchive.description}</p>
        </header>

        <Suspense
          fallback={
            <ArchiveView
              entries={entries}
              years={years}
              types={types}
              filters={{ year: null, type: null }}
              pending
            />
          }
        >
          <WorkArchive entries={entries} years={years} types={types} />
        </Suspense>
      </div>
    </main>
  );
}
