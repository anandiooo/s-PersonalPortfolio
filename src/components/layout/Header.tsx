"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * Site navigation — SRS §8.1, R8.4, R8.5, R8.6, R8.7, R28.7.
 *
 * A sticky top bar. Two deliberate departures from §8 as written, both
 * requested by the author and recorded in the README:
 *
 *   - The name/brand is gone from the bar. `Home` is the first tab because the
 *     name used to be the only link back to `/` — the footer has no Home — so
 *     without this a visitor on an interior route could not get back.
 *   - Email and CV are NOT in the bar. R8.2/R8.3 want them visible as distinct
 *     actions at every width; that is not met here. They remain in the hero and
 *     the footer, so contact still exists on every route, just not pinned.
 *
 * R8.4 — a sticky bar that carries a background. It keeps the background at all
 * times rather than gaining one after 64px of scroll, so there is no scroll
 * listener; the bar is the site's single translucency.
 *
 * Still a client component, only for R8.6 (marking the active route), so it uses
 * `usePathname`. It remains one of the three client components R25.1 budgets
 * on `/`.
 */

/**
 * R8.5 — Photography after Work. Home leads because the bar no longer carries
 * the name. This array is the only place the order is expressed.
 */
const NAV = [
  { href: "/", label: "Home" },
  { href: "/work", label: "Work" },
  { href: "/photography", label: "Photography" },
  { href: "/about", label: "About" },
] as const;

export function Header() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className={[
        // R8.4 — sticky top bar. Carries its background at all times; it is the
        // site's single translucency.
        "sticky top-0 z-50",
        "bg-bg/85 border-border border-b backdrop-blur",
      ].join(" ")}
    >
      <ul className="mx-auto justify-center flex w-full max-w-5xl flex-wrap items-stretch gap-s-1 px-s-6">
        {NAV.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={[
                  // R28.7 — a full-height tap target, never below 44px.
                  "flex min-h-14 items-center px-s-3",
                  "text-step-n1 no-underline transition-colors duration-200 ease-out",
                  // R8.6 / R29.9 — weight and an underline carry the active
                  // state, so it never rests on colour alone.
                  active
                    ? "text-text font-semibold underline decoration-2 underline-offset-4"
                    : "text-text-muted hover:text-text",
                ].join(" ")}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
