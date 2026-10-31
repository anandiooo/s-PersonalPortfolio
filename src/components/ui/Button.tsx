import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "primary" | "secondary";

const VARIANTS: Record<Variant, string> = {
  // R26.1 — the accent is used for CTAs and links only.
  // The transparent border is not decoration: without it the filled variant is
  // 2px shorter than the outlined one sitting next to it, so a row of Email/CV
  // buttons does not share a baseline box.
  primary: "bg-accent border border-transparent text-white hover:opacity-90",
  secondary: "border border-border text-text hover:border-text",
};

const BASE = [
  "inline-flex items-center justify-center gap-s-2",
  // Capsule, per the §26.1 amendment: only things a finger touches are rounded
  // this far. Surfaces keep --radius, which is what stops the page as a whole
  // from going soft. A capsule needs more horizontal room than a rounded
  // rectangle to look intentional, hence px-s-6.
  "rounded-[var(--radius-pill)] px-s-6 py-s-3",
  "text-step-0 font-medium no-underline",
  // R28.7 — touch target ≥ 44×44px. py-3 (12px) + 24px line box = 48px.
  "min-h-11",
  "transition-colors duration-200 ease-out",
].join(" ");

type ButtonProps = {
  children: ReactNode;
  href?: string;
  variant?: Variant;
  className?: string;
  /** R14.2 — used to control the downloaded filename of /cv.pdf. */
  download?: string;
  ariaLabel?: string;
};

/**
 * R8.2 — email and CV must read as actions, not as plain links, which is why
 * they get button treatment everywhere they appear.
 *
 * Server component: no state, no effects, no client JS (§25).
 */
export function Button({
  children,
  href,
  variant = "primary",
  className = "",
  download,
  ariaLabel,
}: ButtonProps) {
  const classes = `${BASE} ${VARIANTS[variant]} ${className}`.trim();

  if (!href) {
    return (
      <span className={classes} aria-label={ariaLabel}>
        {children}
      </span>
    );
  }

  // R32.3 — external links never leak the referrer or the opener.
  if (/^https?:\/\//.test(href)) {
    return (
      <a
        href={href}
        className={classes}
        aria-label={ariaLabel ? `${ariaLabel} (opens in a new tab)` : undefined}
        target="_blank"
        rel="noopener noreferrer"
      >
        {children}
      </a>
    );
  }

  return (
    <Link
      href={href}
      className={classes}
      aria-label={ariaLabel}
      download={download}
    >
      {children}
    </Link>
  );
}
