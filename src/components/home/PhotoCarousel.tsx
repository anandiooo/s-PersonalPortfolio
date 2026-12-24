"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Photo carousel — the scrolling strip and its previous/next buttons (v5).
 *
 * The strip itself is CSS: a horizontal scroll container with scroll-snap, so
 * it swipes on a phone, scrolls on a trackpad, and works with JavaScript off.
 * This component only adds the two buttons (for a mouse with no horizontal
 * scroll) and keeps them disabled at either end.
 *
 * The slides are server-rendered and passed in as children, so the images
 * never hydrate. R25.1: Header, RevealObserver and this are the three client
 * components on `/`.
 */
export function PhotoCarousel({
  children,
  label,
}: {
  children: ReactNode;
  /** Accessible name for the region, e.g. "Photographs". */
  label: string;
}) {
  const track = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => {
      setAtStart(el.scrollLeft <= 1);
      setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 1);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const step = (direction: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    // One view's width, less a slide's worth so the next one is still in
    // sight; snapping settles it on a slide edge.
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    el.scrollBy({
      left: direction * el.clientWidth * 0.8,
      behavior: reduce.matches ? "auto" : "smooth",
    });
  };

  const button =
    "border-border text-text hover:border-text hover:bg-surface inline-flex h-11 w-11 items-center justify-center rounded-full border transition-[color,background-color,border-color,opacity] duration-150 ease-out disabled:pointer-events-none disabled:opacity-40";

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      className="flex flex-col gap-s-4"
    >
      <ul
        ref={track}
        // Focusable so the arrow keys scroll it from the keyboard.
        tabIndex={0}
        className="flex snap-x snap-mandatory gap-s-3 overflow-x-auto scroll-smooth pb-s-2 [scrollbar-width:none] motion-reduce:scroll-auto [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </ul>

      <div className="flex gap-s-2">
        <button
          type="button"
          onClick={() => step(-1)}
          disabled={atStart}
          aria-label="Previous photographs"
          className={button}
        >
          <Chevron direction="left" />
        </button>
        <button
          type="button"
          onClick={() => step(1)}
          disabled={atEnd}
          aria-label="Next photographs"
          className={button}
        >
          <Chevron direction="right" />
        </button>
      </div>
    </div>
  );
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <path d={direction === "left" ? "M13 5l-5 5 5 5" : "M7 5l5 5-5 5"} />
    </svg>
  );
}
