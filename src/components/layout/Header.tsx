"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { useBreadcrumb } from "@/components/layout/BreadcrumbContext";

/**
 * Site navigation — SRS §8.1, R8.4, R8.5, R8.6, R8.7, R28.7, and R8.13 (v3.0).
 *
 * Until v3.0 these were route links. They are now anchors: the site is one page
 * (§9.1), so the bar scrolls between its sections rather than navigating
 * between routes.
 *
 * A deliberate departure from §8 as written, unchanged from before and recorded
 * in the README: the name/brand is not in the bar, and Email/CV are not either.
 * `Home` is the first tab because the name used to be the only link back to `/`.
 *
 * R8.4 — a sticky bar that carries a background. It keeps the background at all
 * times rather than gaining one after 64px of scroll, so there is no listener
 * for that.
 *
 * Still a client component. It was one for R8.6 (marking the active route), and
 * it still is — the active state is now a *section* rather than a route, so the
 * scroll-spy lives here rather than in a component of its own. That is
 * deliberate: R25.1 budgets three client components on `/` and the archive
 * section spends the last of them, so a separate ScrollSpy component would
 * break the budget to do what is twenty lines here.
 *
 * R29.8 — the links are anchors. With JavaScript disabled they still jump; only
 * the active-state highlight is lost, which is the correct thing to degrade.
 */

/**
 * R8.5 — the bar's items in reading order. Home leads because the bar no longer
 * carries the name. This array is the only place the order is expressed.
 *
 * v3.4 — Photography is gone with its section. R8.5 ("Photography after Work")
 * and R12.5 ("nav label MUST be the plain word Photography") were both about
 * giving the gallery a place in this bar; with photography folded into About as
 * a paragraph (§12.1, v3.4) there is no section left for an item to point at,
 * and a link to `#about` labelled "Photography" would name a destination
 * something it is not.
 *
 * `id` is the section on `/`. The bar is shared by every route (it lives in
 * `(site)/layout.tsx`), so off `/` these become cross-route hashes: `/#work`.
 * That is the one nav list doing two jobs, rather than a second list that has
 * to be kept in step with this one.
 */
const NAV = [
  { id: "home", label: "Home" },
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
] as const;

/**
 * R8.4 — the bar's own height, `min-h-14`. The spy band starts below it so a
 * section counts as active once it is actually clear of the bar rather than
 * when its first pixel reaches the top of the window.
 */
const HEADER_PX = 56;

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { items: breadcrumb } = useBreadcrumb();

  const [tracked, setTracked] = useState<{
    path: string;
    id: string | null;
  } | null>(null);

  /**
   * R8.6 — the section under the bar, read only on the route it was measured on.
   *
   * The tag is not decoration. `Header` lives in `(site)/layout.tsx`, so it
   * survives a route change and so does this state: off `/` the last home
   * reading is stale, and on a return to `/` it would light the wrong item for
   * the frame before the observer's first callback lands. Tagging the reading
   * with its own route makes a stale value unrepresentable rather than merely
   * corrected — which is also why there is no `setActiveSection(null)` on the
   * not-home branch. Resetting state inside an effect to compensate for state
   * that outlives its context is the shape `react-hooks/set-state-in-effect`
   * exists to catch, and deriving the answer is the smaller fix.
   */
  const activeSection =
    tracked && tracked.path === pathname ? tracked.id : null;

  /**
   * R8.6 — the scroll-spy. An IntersectionObserver rather than a scroll
   * listener: it fires only when a boundary is crossed, and R27.2 forbids the
   * kind of scroll handling that would justify the cost of one.
   *
   * The band is a thin strip just under the bar (`rootMargin` top `-56px`,
   * bottom `-70%`), so "active" means "the section currently under the bar"
   * rather than "a section that is on screen somewhere". Intersecting ids are
   * tracked in a Set because the callback only reports entries that *changed* —
   * filtering the callback's own entries would lose a section that is still in
   * the band but did not move this frame.
   */
  useEffect(() => {
    if (!isHome) return;

    const sections = NAV.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (sections.length === 0) return;

    const inBand = new Set<string>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) inBand.add(entry.target.id);
          else inBand.delete(entry.target.id);
        }

        // Two sections can share the band on a short viewport. The topmost wins,
        // read off the DOM rather than from this array, so the answer does not
        // depend on NAV being in document order — it is in R8.5's order, which
        // is a different thing.
        const topmost = [...inBand]
          .map((id) => document.getElementById(id))
          .filter((el): el is HTMLElement => el !== null)
          .sort(
            (a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top,
          )[0];

        setTracked({ path: pathname, id: topmost?.id ?? null });
      },
      { rootMargin: `-${HEADER_PX}px 0px -70% 0px` },
    );

    for (const section of sections) observer.observe(section);
    return () => observer.disconnect();
  }, [isHome, pathname]);

  // On a case study the bar becomes: Home — Work / {Chiro} — About
  // Work and title read as one unit (no slash before Work unless it IS the breadcrumb).
  const isCaseStudy = pathname.startsWith("/work/") && pathname !== "/work";
  const caseStudyTitle = isCaseStudy && breadcrumb.length > 0 ? breadcrumb[0]?.label ?? null : null;

  if (caseStudyTitle) {
    return (
      <nav
        aria-label="Main"
        className="sticky top-0 z-50 bg-bg/85 border-border border-b backdrop-blur"
      >
        <ol className="mx-auto justify-center flex w-full max-w-[var(--page)] flex-wrap items-stretch gap-s-1 px-s-6">
          {/* Home */}
          <li className="flex min-h-14 items-center">
            <Link
              href="/"
              className="text-text-muted hover:text-text flex min-h-14 items-center px-s-3 text-step-n1 no-underline transition-colors duration-200 ease-out"
            >
              Home
            </Link>
          </li>
          {/* Work / Chiro — one unit, slash between */}
          <li className="flex min-h-14 items-center gap-s-1 text-step-n1">
            <Link
              href="/#work"
              className="text-text-muted hover:text-text flex min-h-14 items-center px-s-3 no-underline transition-colors duration-200 ease-out"
            >
              Work
            </Link>
            <span className="text-text-muted" aria-hidden="true">/</span>
            <span
              aria-current="page"
              className="text-text flex min-h-14 items-center px-s-3 font-semibold"
            >
              {caseStudyTitle}
            </span>
          </li>
          {/* About */}
          <li className="flex min-h-14 items-center">
            <Link
              href="/#about"
              className="text-text-muted hover:text-text flex min-h-14 items-center px-s-3 text-step-n1 no-underline transition-colors duration-200 ease-out"
            >
              About
            </Link>
          </li>
        </ol>
      </nav>
    );
  }

  return (
    <nav
      aria-label="Main"
      className={[
        // R8.4 — sticky top bar. Carries its background at all times; it is the
        // site's single translucency.
        "sticky top-0 z-50",
        "bg-bg/85 border-border border-b backdrop-blur",
      ].join(" ")}
    >
      <ul className="mx-auto justify-center flex w-full max-w-[var(--page)] flex-wrap items-stretch gap-s-1 px-s-6">
        {NAV.map((item) => {
          /**
           * On `/` an in-page anchor, anywhere else the same anchor reached
           * through the home route. Rendered as a plain `<a>` on `/` so the jump
           * is the browser's own — smooth via `scroll-behavior`, and working
           * with JavaScript disabled (R29.8). Off `/` it is a `Link`, so
           * returning to the page is a soft navigation.
           */
          const href = isHome ? `#${item.id}` : `/#${item.id}`;

          /**
           * R8.6 — on `/` the active item is the section in view; elsewhere it
           * is the route being read. `/work/[slug]` counts as Work: a case study
           * is what the Work section links to.
           */
          const active = isHome
            ? activeSection === item.id
            : pathname === `/${item.id}` ||
              pathname.startsWith(`/${item.id}/`);

          const className = [
            // R28.7 — a full-height tap target, never below 44px.
            "flex min-h-14 items-center px-s-3",
            "text-step-n1 no-underline transition-colors duration-200 ease-out",
            // R8.6 / R29.9 — weight and an underline carry the active state, so
            // it never rests on colour alone.
            active
              ? "text-text font-semibold underline decoration-2 underline-offset-4"
              : "text-text-muted hover:text-text",
          ].join(" ");

          return (
            <li key={item.id}>
              {isHome ? (
                // `aria-current="location"` rather than `"page"`: the link names
                // a place within this page, which is exactly what that token is
                // for. Off `/` the same item leads to a different route, so
                // `"page"` is the honest one there.
                <a
                  href={href}
                  aria-current={active ? "location" : undefined}
                  className={className}
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={className}
                >
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
