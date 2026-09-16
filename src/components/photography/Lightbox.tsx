"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, type MouseEvent } from "react";

import type { Photo } from "@/lib/content";

/**
 * Lightbox — SRS R12.8, R12.12.
 *
 * R12.12 — this module is imported through `next/dynamic` in PhotoGrid, so it
 *          is its own chunk and is only fetched when a photograph is opened.
 *          Nothing here runs, loads or costs anything on first paint.
 *
 * R12.8 — keyboard navigation (← / → / Esc), a focus trap, focus restored to
 *         the thumbnail on close, and swipe on touch.
 *
 * It is a default export because `next/dynamic` expects one.
 */

/** R12.8 — how far a touch must travel before it counts as a swipe. */
const SWIPE_THRESHOLD = 50;

export default function Lightbox({
  photos,
  index,
  onClose,
  onNavigate,
}: {
  photos: Photo[];
  index: number;
  onClose: () => void;
  onNavigate: (index: number) => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);

  const photo = photos[index];
  const count = photos.length;

  // Wrapping navigation: the last photograph leads back to the first, so a
  // reader never hits a dead end at either edge.
  const go = useCallback(
    (delta: number) => onNavigate((index + delta + count) % count),
    [index, count, onNavigate],
  );

  /**
   * R12.8 — the focus trap.
   *
   * Focus moves into the dialog on open, Tab cycles within it, and Escape
   * closes. Focus restoration lives in PhotoGrid, which owns the thumbnails.
   */
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    panel.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        go(1);
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        go(-1);
        return;
      }
      if (event.key !== "Tab") return;

      // Cycle focus among the elements inside the dialog.
      const focusable = panel.querySelectorAll<HTMLElement>(
        'button, [href], [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && (active === first || active === panel)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [go, onClose]);

  // The page behind the overlay must not scroll while it is open.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  if (!photo) return null;

  /**
   * Clicking the backdrop closes; clicking the photograph or a control does
   * not. Applied to both the overlay and the stage inside it, because the stage
   * is what fills most of the viewport.
   */
  const closeOnBackdrop = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) onClose();
  };

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Photograph ${index + 1} of ${count}`}
      tabIndex={-1}
      onClick={closeOnBackdrop}
      onTouchStart={(event) => {
        touchStartX.current = event.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(event) => {
        const start = touchStartX.current;
        const end = event.changedTouches[0]?.clientX;
        touchStartX.current = null;
        if (start === null || end === undefined) return;
        const delta = end - start;
        // R12.8 — swipe. Horizontal only, and far enough not to be a tap.
        if (Math.abs(delta) < SWIPE_THRESHOLD) return;
        go(delta < 0 ? 1 : -1);
      }}
      className="bg-bg/95 fixed inset-0 z-100 flex flex-col backdrop-blur"
    >
      <div className="flex items-center justify-between gap-s-4 px-s-6 py-s-4">
        {/* R12.9 — location and year are the only metadata shown. */}
        <p className="text-text-muted font-mono text-step-n1">
          {photo.location} · {photo.year}
        </p>

        <div className="flex items-center gap-s-4">
          <p
            aria-live="polite"
            className="text-text-muted font-mono text-step-n1"
          >
            {index + 1} / {count}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="border-border hover:border-text flex min-h-11 min-w-11 items-center justify-center rounded-[var(--radius)] border"
            aria-label="Close"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="h-5 w-5"
            >
              <path d="m5 5 10 10M15 5 5 15" />
            </svg>
          </button>
        </div>
      </div>

      <div
        onClick={closeOnBackdrop}
        className="flex min-h-0 flex-1 items-center justify-center gap-s-2 px-s-2 pb-s-6"
      >
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous photograph"
          className="text-text-muted hover:text-text flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-[var(--radius)]"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="h-6 w-6"
          >
            <path d="M12 4 6 10l6 6" />
          </svg>
        </button>

        <Image
          key={photo.src}
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          unoptimized
          sizes="100vw"
          // R15.2
          className="bg-surface max-h-full w-auto max-w-full rounded-[var(--radius)] object-contain"
        />

        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next photograph"
          className="text-text-muted hover:text-text flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-[var(--radius)]"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="h-6 w-6"
          >
            <path d="m8 4 6 6-6 6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
