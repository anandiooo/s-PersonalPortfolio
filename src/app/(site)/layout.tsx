import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { PageEffects } from "@/components/ui/PageEffects";
import { getAllWork } from "@/lib/content";
import { site } from "@site";

/**
 * Header and footer for the real pages. The 404 and the paused page live outside
 * this folder, because they do without.
 *
 * It returns a fragment on purpose: a wrapper would break the sticky header.
 */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  const titles = Object.fromEntries(
    getAllWork().map((entry) => [entry.slug, entry.title]),
  );

  return (
    <>
      <Header
        titles={titles}
        nav={site.story.chapters.map(({ id, nav }) => ({ id, label: nav }))}
      />
      {children}
      <Footer />
      <PageEffects />
    </>
  );
}
