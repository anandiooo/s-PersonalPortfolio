"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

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
 * deliberate: R25.1 budgets client components on `/` (this and
 * `RevealObserver` are the two), and a separate ScrollSpy component would
 * spend one to do what is twenty lines here.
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
// v5 — the items are the story's chapters (`site.story.chapters`), passed in
// by `(site)/layout.tsx` so the order lives in one place and the whole site
// config is not shipped to the client.
type NavItem = { id: string; label: string };

/**
 * The bar's own height, `min-h-12` (48px). The spy band starts below it so a
 * section counts as active once it is actually clear of the bar rather than
 * when its first pixel reaches the top of the window.
 */
const HEADER_PX = 48;

export function Header({
  titles,
  nav: NAV,
}: {
  /** slug → title for every case study, from the server layout. */
  titles: Record<string, string>;
  /** The chapters, in reading order. */
  nav: NavItem[];
}) {
  const pathname = usePathname();
  const isHome = pathname === "/" || pathname.startsWith("/looks/");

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
   * R8.6 — the scroll-spy. On every scroll (throttled to one read per frame)
   * it picks the section whose top is closest to, but not past, the line just
   * under the bar. That is robust to sections of wildly different heights: the
   * tall hero no longer stays active once Work's heading scrolls under the bar,
   * which the previous IntersectionObserver band got wrong.
   */
  useEffect(() => {
    if (!isHome) return;

    const sections = NAV.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (sections.length === 0) return;

    let frame = 0;

    const read = () => {
      frame = 0;
      // The active line sits a third of the way down the window. It used to
      // sit just under the bar (52px), but a nav click lands a section at its
      // `scroll-margin-top` (64px), below that line, so the section before it
      // stayed lit. A third down also lights a section once it fills the view.
      const line = Math.max(HEADER_PX + 24, window.innerHeight / 3);

      // The last section whose top has reached the line. Default to the first,
      // so the top of the page lights Home.
      let current = sections[0].id;
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= line) current = section.id;
      }

      // At the end of the page the last section may be too short to ever
      // reach the line; scrolled to the bottom, it is the one being read.
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
      if (atBottom) current = sections[sections.length - 1].id;

      setTracked({ path: pathname, id: current });
    };

    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(read);
    };

    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isHome, pathname, NAV]);

  /**
   * On a case study the Work item gains the entry's title:
   * Hello · About · Approach · Work / Chiro · Contact. The title comes from `titles`, built on the server in
   * `(site)/layout.tsx`, so it is in the prerendered HTML and never flashes in
   * after hydration (and still shows with JavaScript disabled).
   */
  const caseSlug = !isHome ? pathname.slice(1) : null;
  const caseStudyTitle = caseSlug ? (titles[caseSlug] ?? null) : null;

  return (
    <nav
      aria-label="Main"
      // §27 page transition — the bar is named so it stays put while the page
      // under it fades (see `::view-transition-*(site-header)` in globals.css).
      style={{ viewTransitionName: "site-header" }}
      // R8.4 — sticky top bar; the site's single translucency. v4.0: 95% fill
      // keeps labels above 4.5:1 over dark content, and Reduce Transparency /
      // Increase Contrast get an opaque bar (liquid-glass.md, accessibility.md).
      className="bg-bg/95 border-border reduce-transparency:bg-bg reduce-transparency:backdrop-blur-none contrast-more:bg-bg contrast-more:backdrop-blur-none sticky top-0 z-50 border-b backdrop-blur"
    >
      {/* Six chapters do not fit a phone's width in one row, so the list
          scrolls sideways there instead of wrapping into a taller bar. */}
      <ul className="mx-auto flex w-full max-w-[var(--page)] items-stretch justify-start gap-s-1 overflow-x-auto px-s-6 whitespace-nowrap [scrollbar-width:none] sm:justify-center [&::-webkit-scrollbar]:hidden">
        {NAV.map((item) => {
          // On `/` an in-page anchor; off `/` the same anchor on the home
          // route. Work has no route of its own (v4.6), so it is always `#work`.
          const href = isHome ? `#${item.id}` : `/#${item.id}`;

          // R8.6 — on `/` the section in view; elsewhere the route being read.
          // On a case study the title carries `aria-current`, not Work.
          const active = isHome
            ? activeSection === item.id
            : !caseStudyTitle &&
              (pathname === `/${item.id}` ||
                pathname.startsWith(`/${item.id}/`));

          const className = [
            // Shorter bar, smaller labels — the original design restored.
            "flex min-h-12 items-center px-s-3",
            "text-step-n1 transition-colors duration-200 ease-out",
            // Weight and underline carry the active state, never colour alone
            // (R29.9). v4.7 — every item carries the underline and only its
            // colour changes, so the indicator fades between items as the
            // scroll-spy moves instead of jumping. Forced colours repaint a
            // transparent underline, so there the inactive items drop it.
            "underline decoration-2 underline-offset-4",
            active
              ? "text-text font-semibold decoration-current"
              : "text-text-muted hover:text-text decoration-transparent forced-colors:no-underline",
          ].join(" ");

          const link = isHome ? (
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
          );

          if (item.id === "work" && caseStudyTitle) {
            return (
              <li key={item.id} className="flex items-center gap-s-1">
                {link}
                <span
                  className="text-text-muted text-step-n1"
                  aria-hidden="true"
                >
                  /
                </span>
                <span
                  aria-current="page"
                  title={caseStudyTitle}
                  className="text-text flex min-h-12 max-w-[40vw] items-center px-s-3 text-step-n1 font-semibold"
                >
                  <span className="truncate">{caseStudyTitle}</span>
                </span>
              </li>
            );
          }

          return <li key={item.id}>{link}</li>;
        })}
      </ul>
    </nav>
  );
}
