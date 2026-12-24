import { AppIcon } from "@/components/work/AppIcon";
import { site } from "@site";

export const metadata = {
  title: "Back soon",
  description: "This site is being worked on.",
  // Not a page to index.
  robots: { index: false, follow: true },
};

/**
 * What visitors see while the site is paused with `SITE_MODE=maintenance` (see
 * `src/proxy.ts`). Every other address leads here then, so it has no header, no
 * footer and no links. The wording is in `site.config.ts`.
 */
export default function Maintenance() {
  return (
    <main
      id="main"
      className="mx-auto flex w-full max-w-[var(--page)] flex-1 flex-col justify-center px-s-6 py-page"
    >
      <div className="section-intro enter">
        <AppIcon title={site.name} toy="laptop" />
        <h1 className="display section-title">{site.maintenance.headline}</h1>
        <p>{site.maintenance.message}</p>
      </div>
    </main>
  );
}
