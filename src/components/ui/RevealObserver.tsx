"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";

/**
 * Scroll reveal — SRS §27, R27.1, R27.3, R27.4 (v4.7, docs/status.md).
 *
 * One observer per route, mounted once in `(site)/layout.tsx`. Server
 * components opt in with a bare `data-reveal` attribute; this component only
 * flips `data-reveal-state`, and CSS (globals.css › Motion) does the animating.
 *
 * It only ever hides what the reader cannot see yet. Anything already on
 * screen when this runs (the hero, the section a `/#about` link landed on,
 * whatever a fast scroller reached before hydration) is left alone, and so is
 * anything too close to the end of the page to ever cross the trigger line. So
 * the server HTML is never blanked out (R15.3, R29.8), and nothing waits for a
 * scroll that cannot happen.
 *
 * A fast jump (End, a scrollbar drag) can pass elements without ever showing
 * them. When something arrives, everything before it is shown too, so no gap is
 * left behind.
 *
 * Elements that arrive together (a row of cards, a row of figures) are
 * staggered in document order, so the cascade follows the layout at every
 * breakpoint without a per-breakpoint delay table. `data-reveal` may carry a
 * variant (`card`, `image`); the CSS picks the keyframes, this only times them.
 *
 * Client component, so R25.1 counts it: Header + this is two of three on `/`.
 * It replaces `Reveal`, which needed one client boundary and one observer per
 * wrapped block, and which hid its block before hydration.
 */

/** Gap between elements that arrive in the same frame (v4.9: 90ms). */
const STEP_MS = 90;
/** The last element of a cascade starts at most this late. */
const MAX_DELAY_MS = 360;
/** Reveal once an element is this share of the viewport above the bottom edge. */
const TRIGGER = 0.1;

/** Saved scroll offsets per URL, for back/forward (see below). */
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
    // Storage blocked: back/forward lands at the top, which is harmless.
  }
}

function restoreScroll() {
  const y = readPositions()[location.href];
  // `instant`, because <html> scrolls smoothly for in-page anchors.
  window.scrollTo({ top: y ?? 0, behavior: "instant" });
}

export function RevealObserver() {
  const pathname = usePathname();

  /**
   * v4.9 — hand client navigations over to the page transition. The CSS-only
   * first-paint cascade (`.enter`) would otherwise play a second entrance
   * inside the view transition. The flag has to land before the router swaps
   * the page, so it is set on the click (capture phase, ahead of `<Link>`'s
   * own handler) and on `popstate`, not after the new route renders.
   */
  /*
   * Back/forward scroll. The browser's own restoration moves the scroll
   * before `popstate` fires, so the case study jumps to the home page's old
   * offset while it is still on screen, and React snapshots that jumped page
   * as the "old" state of the transition. The home page then renders at
   * whatever offset the shorter case study clamped to, with the card that
   * was opened off screen, so the cover and title have nowhere to land.
   *
   * With `manual`, the old page stays put for its snapshot, and the saved
   * offset is applied in a layout effect in the same commit as the new route,
   * before React measures the morph targets.
   */
  const pendingRestore = useRef(false);
  const lastPath = useRef<string | null>(null);
  /** The router's history state for the page on screen. */
  const routeState = useRef<unknown>(null);

  useLayoutEffect(() => {
    history.scrollRestoration = "manual";
    if (lastPath.current !== null && pendingRestore.current) {
      restoreScroll();
    }
    pendingRestore.current = false;
    lastPath.current = pathname;
    routeState.current = history.state;
  }, [pathname]);

  /*
   * Copy and download deterrent (owner request, v5). Blocks the right-click
   * menu on images ("Save image as…"), image drag-out, and copy / cut
   * events. Links keep their right-click menu, so "Open in new tab" still
   * works. Lives here rather than in a new client component because R25.1
   * budgets client components on `/`.
   */
  useEffect(() => {
    const onContextMenu = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (target?.closest?.("img, picture, svg, figure")) {
        event.preventDefault();
      }
    };
    const onDragStart = (event: DragEvent) => {
      const target = event.target as Element | null;
      if (target?.closest?.("img")) event.preventDefault();
    };
    const onCopy = (event: ClipboardEvent) => event.preventDefault();

    document.addEventListener("contextmenu", onContextMenu);
    document.addEventListener("dragstart", onDragStart);
    document.addEventListener("copy", onCopy);
    document.addEventListener("cut", onCopy);
    return () => {
      document.removeEventListener("contextmenu", onContextMenu);
      document.removeEventListener("dragstart", onDragStart);
      document.removeEventListener("copy", onCopy);
      document.removeEventListener("cut", onCopy);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const mark = () => {
      root.dataset.nav = "client";
    };

    // A reload or a non-bfcache return lands here with nothing restored.
    const navType = (
      performance.getEntriesByType("navigation")[0] as
        PerformanceNavigationTiming | undefined
    )?.type;
    if (navType === "reload" || navType === "back_forward") restoreScroll();

    let saveTimer: number | undefined;
    const onScroll = () => {
      window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(saveScroll, 120);
    };

    const onPopState = (event: PopStateEvent) => {
      const samePage = location.pathname === lastPath.current;
      // An in-page link was clicked. The browser makes its history entry
      // without the router's state, so going back to it from a project would
      // change the address and leave the project on screen. Give it this
      // page's state, and leave the scrolling to the browser.
      if (samePage && !event.state) {
        history.replaceState(routeState.current, "");
        return;
      }
      mark();
      // Back or forward between two places on this page keeps the route, so no
      // layout effect will run for it: restore now.
      if (samePage) restoreScroll();
      else pendingRestore.current = true;
    };

    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey) return;
      if (event.shiftKey || event.altKey) return;
      const target = event.target as Element | null;
      const link = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target === "_blank") return;
      saveScroll();
      const url = new URL(link.href, location.href);
      // Same site, different page. In-page anchors stay on the first paint.
      if (
        url.origin === location.origin &&
        url.pathname !== location.pathname
      ) {
        mark();
      }
    };

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", saveScroll);
    return () => {
      window.clearTimeout(saveTimer);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", saveScroll);
    };
  }, []);

  useEffect(() => {
    // R27.4 — with reduced motion nothing is hidden, so nothing has to arrive.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const show = (el: HTMLElement, delay: number) => {
      el.style.setProperty("--reveal-delay", `${delay}ms`);
      el.dataset.revealState = "shown";
    };

    /** Still hidden, in document order. */
    const waiting: HTMLElement[] = [];

    const observer = new IntersectionObserver(
      (entries) => {
        let order = 0;
        let last = -1;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          show(el, Math.min(order * STEP_MS, MAX_DELAY_MS));
          observer.unobserve(el);
          order += 1;
          last = Math.max(last, waiting.indexOf(el));
        }
        for (const el of waiting.splice(0, last + 1)) {
          if (el.dataset.revealState === "shown") continue;
          show(el, 0);
          observer.unobserve(el);
        }
      },
      { rootMargin: `0px 0px -${TRIGGER * 100}% 0px` },
    );

    // One frame late, so the router has finished restoring scroll or jumping
    // to a hash before anything is measured.
    const frame = requestAnimationFrame(() => {
      const viewport = window.innerHeight;
      // An element whose top sits below this line never reaches the trigger
      // line, even with the page scrolled to the end.
      const reachable =
        document.documentElement.scrollHeight - viewport * TRIGGER;

      for (const el of document.querySelectorAll<HTMLElement>(
        "[data-reveal]",
      )) {
        const state = el.dataset.revealState;
        if (state === "shown") continue;

        const top = el.getBoundingClientRect().top;
        // Already painted on screen (or not rendered at all): leave it be.
        if (state !== "pending" && top < viewport) continue;

        if (top + window.scrollY >= reachable) {
          // Only the persistent footer can be pending here, carried over from
          // the previous route. It must not stay hidden.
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

  // A toy moves by itself only while it is on screen (toys.css, `--play`).
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries)
          target.toggleAttribute("data-awake", isIntersecting);
      },
      { rootMargin: "-20% 0px" },
    );
    for (const toy of document.querySelectorAll(".stage, .laptop"))
      observer.observe(toy);
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
