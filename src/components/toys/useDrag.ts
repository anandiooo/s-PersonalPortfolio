"use client";

import { useRef, type MouseEvent, type PointerEvent } from "react";

type Drag = {
  onStart?: () => void;
  onMove: (dx: number, dy: number) => void;
  onEnd?: (event: PointerEvent<HTMLElement>) => void;
  /** A tap, a click, or Enter and Space on the keyboard. */
  onTap?: () => void;
};

/** Moves below this many pixels still count as a tap. */
const SLACK = 5;

/** Drag with mouse, pen or finger. A tap or a key press still works as a click. */
export function useDrag({ onStart, onMove, onEnd, onTap }: Drag) {
  const from = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const dragged = useRef(false);

  const end = (event: PointerEvent<HTMLElement>) => {
    const moved = from.current?.moved ?? false;
    from.current = null;
    dragged.current = moved;
    if (moved) onEnd?.(event);
  };

  return {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (event.button !== 0) return;
      dragged.current = false;
      from.current = { x: event.clientX, y: event.clientY, moved: false };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const start = from.current;
      if (!start) return;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      if (!start.moved) {
        if (Math.hypot(dx, dy) < SLACK) return;
        start.moved = true;
        onStart?.();
      }
      onMove(dx, dy);
    },
    onPointerUp: end,
    onPointerCancel: end,
    onClick(event: MouseEvent<HTMLElement>) {
      // The click that ends a drag is not a tap.
      if (dragged.current && event.detail !== 0) {
        dragged.current = false;
        return;
      }
      onTap?.();
    },
  };
}
