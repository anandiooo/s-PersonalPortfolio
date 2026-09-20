"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, type MouseEvent, type ReactNode } from "react";

/**
 * Modal — the dialog shell for a case study opened over `/`.
 *
 * The focus trap, the Escape handler, the backdrop-click close and the body
 * scroll lock are the ones from `Lightbox.tsx`, deliberately copied rather than
 * reinvented. That component is the only proven instance of this pattern in the
 * codebase, and a second hand-written trap is how the two drift apart — one of
 * them gets the `tabindex="-1"` fix and the other does not.
 *
 * What differs from the lightbox is *how it closes*. The lightbox is local
 * state in `PhotoGrid`; this is a route. `router.back()` is what unwinds the
 * interception and puts the URL back to `/`, so Esc, the close button and the
 * backdrop all take the same path — and the browser's own Back button keeps
 * working, because it is the same navigation.
 *
 * R29.4 (applied to this dialog by R11.9): `aria-modal`, focus moved into the
 * dialog on open, Tab cycling inside it, Escape to close. Focus restoration on
 * close is the router's job here rather than ours — an intercepted route is
 * unwound by a real navigation, and Next restores focus across it. That is the
 * one part of this component to check by hand; see the verification steps.
 *
 * ---------------------------------------------------------------------------
 * v3.1 — the frame. This used to be a full-bleed sheet with a bar across the
 * top; it is now a centred panel floating over the blurred page (R11.14), which
 * is the shape the design reference specifies. Two consequences worth knowing
 * before editing the markup below:
 *
 *   - The OVERLAY is the scroll container, not an inner element. The panel grows
 *     to its content's height, so a long case study scrolls the whole overlay.
 *   - The close control is `sticky` inside a zero-height row (`h-0`), which is
 *     what pins it to the panel's corner while the content scrolls under it with
 *     no header bar. `pt-s-16` on the panel is what reserves its resting space;
 *     the two numbers are a pair and must move together.
 * ---------------------------------------------------------------------------
 *
 * A client component, but it does NOT count against R25.1's budget on `/`: it
 * lives in the `@modal` slot, whose `default.tsx` is a server component
 * returning null, so nothing here is mounted on a hard load of `/`. It ships in
 * the case-study chunk, the way the lightbox ships off `/photography`.
 */
/**
 * v3.8 — the stage width became a prop when the archive moved into a dialog of
 * its own. Two dialogs, two widths: the case study reads as an article and keeps
 * the reference's 900px card, the archive is a grid and takes 1200px.
 *
 * Both literals are written out in full because Tailwind scans source text for
 * class names — a computed `max-w-[${n}px]` would produce no CSS at all.
 */
const STAGE = {
  /** 948px stage = a 900px card. */
  narrow: "max-w-[948px]",
  /** 1248px stage = a 1200px card. */
  wide: "max-w-[1248px]",
} as const;

export function Modal({
  children,
  label,
  width = "narrow",
}: {
  children: ReactNode;
  /** Names the dialog for assistive tech, e.g. "Chiro — case study". */
  label: string;
  width?: keyof typeof STAGE;
}) {
  const router = useRouter();
  const panelRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => router.back(), [router]);

  /**
   * R29.4 — the focus trap. Focus moves in on open, Tab cycles within the
   * panel, Escape closes.
   */
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    panel.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== "Tab") return;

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
  }, [close]);

  // The page behind the overlay must not scroll while it is open.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  /**
   * R11.14 — clicking anywhere outside the panel closes; clicking the panel does
   * not. Applied to the stage as well as the overlay because the overlay is now
   * the scroll container: a click on the margin beside the panel lands on the
   * stage, and would otherwise do nothing at all. Same shape as the lightbox,
   * which applies its handler to both its overlay and its stage.
   */
  const closeOnBackdrop = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) close();
  };

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      tabIndex={-1}
      onClick={closeOnBackdrop}
      className="bg-bg/80 fixed inset-0 z-100 overflow-y-auto backdrop-blur-xl"
    >
      {/*
        The stage's width is the panel's plus its own `px-s-6` either side, so
        `948px` here is a `900px` card and `1248px` is a `1200px` one. The two
        numbers are a pair: change the padding and these must move with it.
        Deliberately not `max-w-5xl` — the modal answers to the design reference,
        not to the page column behind it.
      */}
      <div
        onClick={closeOnBackdrop}
        className={`mx-auto w-full ${STAGE[width]} px-s-6 py-s-8`}
      >
        <div className="bg-surface border-border relative rounded-[var(--radius)] border pt-s-16 px-s-6 pb-s-6 sm:px-s-8 sm:pb-s-8">
          {/*
            `h-0` is what keeps this row out of the layout: it contributes no
            height, so the panel's own `pt-s-16` is what reserves the corner, and
            `sticky` pins the button there once the content starts moving under
            it. The button carries its own background so it stays legible over
            whatever it is passing.
          */}
          <div className="sticky top-s-4 z-10 h-0 px-s-2">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="bg-bg border-border hover:border-text flex min-h-11 min-w-11 items-center justify-center rounded-[var(--radius-pill)] border"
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

          {children}
        </div>
      </div>
    </div>
  );
}
