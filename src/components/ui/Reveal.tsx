"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Scroll reveal — SRS §27, R27.3, R27.6.
 *
 * CSS does the animating (`.reveal` in globals.css); this component only flips
 * `data-revealed` once, when the element first enters the viewport.
 *
 * R27.6 — above-the-fold content must not animate in, so the Hero and every
 * other first-paint element deliberately does not use this component.
 */
export function Reveal({
  children,
  /** Stagger in ms. R27.3 caps the whole sequence at 400ms. */
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    // The revealed flag is a DOM attribute rather than React state on purpose.
    // CSS owns the animation, so React has nothing to re-render when it flips —
    // writing the attribute directly is the "sync an external system" case
    // effects are for, and it keeps every reveal on the page from costing a
    // render pass (§30, R25.1).
    const reveal = () => node.setAttribute("data-revealed", "true");

    // R27.4 — never animate when the visitor has asked for reduced motion.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      reveal();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            reveal();
            // Once only — never re-animate on scroll back up.
            observer.disconnect();
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-revealed="false"
      className={`reveal ${className}`.trim()}
      style={
        delay ? { transitionDelay: `${Math.min(delay, 200)}ms` } : undefined
      }
    >
      {children}
    </div>
  );
}
