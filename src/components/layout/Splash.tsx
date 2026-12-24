import type { CSSProperties } from "react";

const TEXT = "hi there";

/**
 * Says "hi there" once per visit, then slides up like a curtain.
 *
 * It is CSS only (`.splash` in globals.css), so it can't get stuck in front of
 * the page. Screen readers and clicks go straight through it, and with reduced
 * motion it doesn't show at all.
 */
export function Splash() {
  return (
    <div
      aria-hidden="true"
      className="splash bg-bg pointer-events-none fixed inset-0 z-[200] flex items-center justify-center"
    >
      <p className="flex items-baseline font-semibold tracking-[-0.02em]">
        {[...TEXT].map((letter, i) => (
          <span
            key={i}
            className="splash-letter inline-block"
            style={{ "--i": i } as CSSProperties}
          >
            {letter === " " ? "\u00a0" : letter}
          </span>
        ))}
      </p>
    </div>
  );
}
