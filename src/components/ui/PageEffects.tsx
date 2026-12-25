"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";

/** Everything the pages do by themselves. It draws nothing. */
export function PageEffects() {
  const pathname = usePathname();
  useScrollMemory(pathname);
  useReveal(pathname);
  useRestingToys(pathname);
  useCopyGuard();
  return null;
}

/* --- Back and forward --------------------------------------------------- */

const SCROLL_KEY = "scroll-positions";

function readPositions(): Record<string, number> {
  try {
    return JSON.parse(sessionStorage.getItem(SCROLL_KEY) ?? "{}");
  } catch {
    return {};
  }
}

function saveScroll() {
  try {
    const positions = readPositions();
    positions[location.href] = window.scrollY;
    sessionStorage.setItem(SCROLL_KEY, JSON.stringify(positions));
  } catch {
    // Storage blocked: back and forward land at the top, which is harmless.
  }
}

function restoreScroll() {
  const y = readPositions()[location.href];
  window.scrollTo({ top: y ?? 0, behavior: "instant" });
}

/**
 * Back and forward return to where the visitor was.
 *
 * Browsers do this themselves, but too early: the old page jumps while it is
 * still on screen, and the picture of it that the page transition takes is
 * wrong. So the place is saved here, and put back together with the new page.
 *
 * `data-nav` tells the CSS that the page came from a link on this site. The
 * page transition brings it in then, and not the entrance of a first visit.
 */
function useScrollMemory(pathname: string) {
  const restoreNext = useRef(false);
  const lastPath = useRef<string | null>(null);
  /** What the router stored in the browser's history for this page. */
  const routeState = useRef<unknown>(null);

  // Before the browser paints the new page.
  useLayoutEffect(() => {
    history.scrollRestoration = "manual";
    if (lastPath.current !== null && restoreNext.current) restoreScroll();
    restoreNext.current = false;
    lastPath.current = pathname;
    routeState.current = history.state;
  }, [pathname]);

  useEffect(() => {
    const markNavigation = () => {
      document.documentElement.dataset.nav = "client";
    };

    const [entry] = performance.getEntriesByType(
      "navigation",
    ) as PerformanceNavigationTiming[];
    if (entry?.type === "reload" || entry?.type === "back_forward")
      restoreScroll();

    let timer: number | undefined;
    const onScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(saveScroll, 120);
    };

    const onPopState = (event: PopStateEvent) => {
      const samePage = location.pathname === lastPath.current;
      // A link within the page was clicked. The browser adds it to the history
      // without the router's state, and going back to it later would change the
      // address but not the page. So it gets this page's state. The browser does
      // the scrolling.
      if (samePage && !event.state) {
        history.replaceState(routeState.current, "");
        return;
      }
      markNavigation();
      // Between two places on one page, no new page will come to restore for.
      if (samePage) restoreScroll();
      else restoreNext.current = true;
    };

    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey) return;
      if (event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href]") as
        HTMLAnchorElement | null | undefined;
      if (!link || link.target === "_blank") return;
      saveScroll();
      const url = new URL(link.href, location.href);
      if (url.origin === location.origin && url.pathname !== location.pathname)
        markNavigation();
    };

    // `true`: before the link itself reacts.
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", saveScroll);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", saveScroll);
    };
  }, []);
}

/* --- Scroll reveal ------------------------------------------------------- */

/** Things that arrive together come in one after another, this far apart. */
const STEP_MS = 90;
const MAX_DELAY_MS = 360;
/** They arrive once they are this share of the window above its lower edge. */
const TRIGGER = 0.1;

/**
 * Lets anything with `data-reveal` fade in when it is scrolled into view. This
 * only sets `data-reveal-state`, the movement is in globals.css.
 *
 * It hides only what the visitor can't see yet, and nothing so close to the end
 * of the page that it could never arrive. Without JavaScript, or with reduced
 * motion, nothing is ever hidden.
 */
function useReveal(pathname: string) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const show = (el: HTMLElement, delay: number) => {
      el.style.setProperty("--reveal-delay", `${delay}ms`);
      el.dataset.revealState = "shown";
    };

    /** Still hidden, from top to bottom. */
    const waiting: HTMLElement[] = [];

    const observer = new IntersectionObserver(
      (entries) => {
        let order = 0;
        let last = -1;
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          const el = target as HTMLElement;
          show(el, Math.min(order * STEP_MS, MAX_DELAY_MS));
          observer.unobserve(el);
          order += 1;
          last = Math.max(last, waiting.indexOf(el));
        }
        // A fast jump can skip things. Whatever is further up is shown as well.
        for (const el of waiting.splice(0, last + 1)) {
          if (el.dataset.revealState === "shown") continue;
          show(el, 0);
          observer.unobserve(el);
        }
      },
      { rootMargin: `0px 0px -${TRIGGER * 100}% 0px` },
    );

    // One frame later, when the page has reached its scroll position.
    const frame = requestAnimationFrame(() => {
      const view = window.innerHeight;
      const reachable = document.documentElement.scrollHeight - view * TRIGGER;

      for (const el of document.querySelectorAll<HTMLElement>(
        "[data-reveal]",
      )) {
        const state = el.dataset.revealState;
        if (state === "shown") continue;

        const top = el.getBoundingClientRect().top;
        if (state !== "pending" && top < view) continue;

        if (top + window.scrollY >= reachable) {
          // The footer stays between pages, and may still wait from the last one.
          if (state === "pending") show(el, 0);
          continue;
        }

        el.dataset.revealState = "pending";
        waiting.push(el);
        observer.observe(el);
      }
    });

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [pathname]);
}

/* --- Toys ---------------------------------------------------------------- */

/**
 * A toy moves by itself only while it is on screen (`--play` in toys.css). This
 * watches the box around it, which stays when a broken toy starts again.
 */
function useRestingToys(pathname: string) {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries)
          target.toggleAttribute("data-awake", isIntersecting);
      },
      { rootMargin: "-20% 0px" },
    );
    for (const stage of document.querySelectorAll(".project-stage"))
      observer.observe(stage);
    return () => observer.disconnect();
  }, [pathname]);
}

/* --- Copying ------------------------------------------------------------- */

/**
 * The owner doesn't want the site copied: no copying, no dragging pictures out,
 * no "Save image as". Links keep their right-click menu, and what a visitor
 * typed is theirs to take.
 */
function useCopyGuard() {
  useEffect(() => {
    const onPhoto = (event: Event) => {
      if (event.target instanceof HTMLImageElement) event.preventDefault();
    };
    const onText = (event: Event) => {
      if (!(event.target instanceof HTMLTextAreaElement))
        event.preventDefault();
    };

    document.addEventListener("contextmenu", onPhoto);
    document.addEventListener("dragstart", onPhoto);
    document.addEventListener("copy", onText);
    document.addEventListener("cut", onText);
    return () => {
      document.removeEventListener("contextmenu", onPhoto);
      document.removeEventListener("dragstart", onPhoto);
      document.removeEventListener("copy", onText);
      document.removeEventListener("cut", onText);
    };
  }, []);
}
