/**
 * Splash screen — "hi there", shown once per full page load.
 *
 * The letters rise in one after another, then the whole
 * layer slides up off the page like a curtain.
 *
 * CSS only (`.splash` in globals.css): no client component, no JS timer, so
 * it can never get stuck covering the page, with or without JavaScript
 * (R15.3, R29.8). A client navigation keeps the root layout mounted, so it
 * never replays between pages. `aria-hidden` and `pointer-events: none`
 * keep it out of the way of screen readers and clicks. With reduced motion
 * it does not show at all (R27.4).
 */
const TEXT = "hi there";

export function Splash() {
  return (
    <div
      aria-hidden="true"
      className="splash bg-bg pointer-events-none fixed inset-0 z-[200] flex items-center justify-center"
    >
      <p className="text-step-6 flex items-baseline font-semibold tracking-[-0.02em]">
        {[...TEXT].map((char, i) => (
          <span
            key={i}
            className="splash-letter inline-block"
            style={{ "--i": i } as React.CSSProperties}
          >
            {char === " " ? "\u00a0" : char}
          </span>
        ))}
      </p>
    </div>
  );
}
