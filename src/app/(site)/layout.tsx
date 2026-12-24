import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { RevealObserver } from "@/components/ui/RevealObserver";
import { getAllWork } from "@/lib/content";
import { site } from "@site";

/**
 * Site chrome — SRS §8, R8.1, R8.9.
 *
 * Header and footer live here rather than in the root layout so the two status
 * pages can render without them. The rule is: **content routes carry chrome,
 * status pages do not.**
 *
 *   - `/maintenance` — while the site is paused every nav link on it redirects
 *     straight back to it, so a bar there is a loop, not a way out.
 *   - the 404 — a navigation failure that already offers its own route list and
 *     contact actions, so it is a working navigation aid on its own.
 *
 * That is a deliberate departure from R8.1/R8.9 as written; it is recorded in
 * `docs/status.md`, not hidden.
 *
 * A server component (§25): only `Header` and `RevealObserver` are client. The
 * case-study titles are read here and handed to the header, so the breadcrumb
 * is in the prerendered HTML.
 *
 * This returns a FRAGMENT, deliberately. `<body>` is `flex min-h-dvh flex-col`
 * and `Header` is `sticky top-0`; a wrapper element would become body's only
 * flex child and break both.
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
      {/* Renders nothing; drives every `data-reveal` on the route (§27). */}
      <RevealObserver />
    </>
  );
}
