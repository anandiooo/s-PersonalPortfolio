import { BackLink } from "@/components/ui/BackLink";
import { ArchiveBody } from "@/components/work/ArchiveBody";
import { buildMetadata } from "@/lib/metadata";

/**
 * All work — SRS §10, R10.1–R10.8.
 *
 * The archive as a page. This route was retired in v3.0 (`/work` 308'd to
 * `/#work`) because the archive had become a section of `/`; v3.8 brings it back
 * for the opposite reason. The archive is no longer on `/` at all — `/` ends on
 * three tiles and a link — so it needs somewhere to be.
 *
 * It has two jobs, and both are load-bearing rather than incidental:
 *
 *   - **It is what a reader without JavaScript gets.** "View all work" is a
 *     `<Link>`; a browser that cannot run the interception performs a full
 *     navigation and lands here, where the archive is ordinary prerendered HTML
 *     with working filters. That is R9.12 and R29.8 satisfied by a route rather
 *     than by a fallback.
 *   - **It is what a shared link gets.** `@modal/(.)work/page.tsx` renders the
 *     same body inside a dialog when the navigation is soft. A hard load, a
 *     refresh or a pasted URL renders this instead — so `/work?year=2025` is a
 *     URL a reader can send, which is what R10.2 is for.
 *
 * Nothing here reads `searchParams`: the prefilter decides the first frame and
 * `WorkArchive` owns the filter after hydration, neither of which needs the
 * server to know the query (§24.1, R7.1 — the route stays static).
 */

export const metadata = buildMetadata({
  title: "All work",
  description:
    "Every project, newest first — filterable by type and year. The complete engineering archive.",
  path: "/work",
});

export default function WorkIndexPage() {
  return (
    <main id="main" className="mx-auto w-full max-w-[var(--page)] flex-1 px-s-6">
      {/*
        `pt-s-16` matches the case-study page's own top padding, so the two
        content routes open with the same amount of air above the first element.
        The back link is a plain `<Link>` to `/#work` rather than to `/`: a
        reader who followed "View all work" wants the work section they left,
        not the top of the page.
      */}
      <div className="flex flex-col gap-s-8 pt-s-16 pb-s-24 sm:pt-s-24">
        <BackLink href="/#work">← Work</BackLink>

        <h1 className="text-step-4 font-semibold tracking-tight">All work</h1>
      </div>

      <ArchiveBody />
    </main>
  );
}
