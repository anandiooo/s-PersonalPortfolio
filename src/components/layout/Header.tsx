"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useState } from "react";

type NavItem = { id: string; label: string };

/** The height of the bar, `min-h-12`. */
const HEADER_PX = 48;

const LINK =
  "flex min-h-12 items-center px-s-3 text-step-n1 underline decoration-2 underline-offset-4 transition-colors duration-200 ease-out";
// Weight and underline mark the part you are reading, never colour alone. Only
// the colour of the underline changes, so it fades from one item to the next.
const ON = "text-text font-semibold decoration-current";
const OFF =
  "text-text-muted hover:text-text decoration-transparent forced-colors:no-underline";

/**
 * The bar on top: the parts of the home page and, on a project's page, its name
 * after "Projects".
 *
 * It is a client component because it marks the part you are reading. The links
 * are plain anchors, so they work without JavaScript.
 */
export function Header({
  titles,
  nav,
}: {
  /** slug → title of every project. */
  titles: Record<string, string>;
  /** The parts of the home page, in order. */
  nav: NavItem[];
}) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const project = titles[pathname.slice(1)];

  /** The part under the bar. */
  const [current, setCurrent] = useState<string | null>(null);

  // `useEffect` would wait until the page transition is over.
  useLayoutEffect(() => {
    if (!isHome) return;
    const parts = nav.flatMap(({ id }) => document.getElementById(id) ?? []);
    if (parts.length === 0) return;

    let frame = 0;
    const look = () => {
      frame = 0;
      // The next page can be there before this has stopped looking.
      if (!parts[0].isConnected) return;
      // The last part whose top is above a line a third down the window. A part
      // counts once it fills most of the view, and a click on its link lands it
      // above the line.
      const line = Math.max(HEADER_PX + 24, window.innerHeight / 3);
      let { id } = parts[0];
      for (const part of parts)
        if (part.getBoundingClientRect().top <= line) id = part.id;
      // The last part may be too short to ever reach the line.
      const end = document.documentElement.scrollHeight - 2;
      if (window.innerHeight + window.scrollY >= end)
        id = parts[parts.length - 1].id;
      setCurrent(id);
    };
    const lookSoon = () => {
      frame ||= requestAnimationFrame(look);
    };

    // Not at once: a new page still has to scroll to its place.
    lookSoon();
    window.addEventListener("scroll", lookSoon, { passive: true });
    window.addEventListener("resize", lookSoon, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", lookSoon);
      window.removeEventListener("resize", lookSoon);
      // The bar stays when the page changes, but the visitor comes back to
      // another place. Nothing is marked until the next look.
      setCurrent(null);
    };
  }, [isHome, nav]);

  return (
    <nav
      aria-label="Main"
      // Named, so the bar stays put while the page under it changes (see
      // `::view-transition-*(site-header)` in globals.css).
      style={{ viewTransitionName: "site-header" }}
      className="bg-bg/95 border-border reduce-transparency:bg-bg reduce-transparency:backdrop-blur-none contrast-more:bg-bg contrast-more:backdrop-blur-none sticky top-0 z-50 border-b backdrop-blur"
    >
      {/* Scrolls sideways only when text is zoomed far beyond its normal size. */}
      <ul className="mx-auto flex max-w-[var(--page)] gap-s-1 overflow-x-auto px-s-3 whitespace-nowrap [scrollbar-width:none] sm:justify-center sm:px-s-6 [&::-webkit-scrollbar]:hidden">
        {nav.map(({ id, label }) => {
          if (isHome)
            return (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={current === id ? "location" : undefined}
                  className={`${LINK} ${current === id ? ON : OFF}`}
                >
                  {label}
                </a>
              </li>
            );
          if (id !== "work" || !project)
            return (
              <li key={id}>
                <Link href={`/#${id}`} className={`${LINK} ${OFF}`}>
                  {label}
                </Link>
              </li>
            );
          // A phone has no room for the name here. It is the title of the page,
          // so there "Projects" is marked instead.
          return (
            <li key={id} className="flex items-center gap-s-1">
              <Link
                href={`/#${id}`}
                className={`${LINK} ${OFF} max-sm:text-text max-sm:font-semibold max-sm:decoration-current`}
              >
                {label}
              </Link>
              <span
                aria-hidden="true"
                className="text-text-muted text-step-n1 max-sm:hidden"
              >
                /
              </span>
              <span
                aria-current="page"
                translate="no"
                className={`${LINK} text-text font-semibold no-underline max-sm:hidden`}
              >
                {project}
              </span>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
