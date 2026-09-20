import Link from "next/link";
import type { ReactNode } from "react";

/**
 * The `← Label` lead that opens the three content routes — the case study page,
 * the case study modal, and `/work`.
 *
 * Extracted in v3.8, when the third copy of this class string appeared. Three
 * copies is where a shared component stops being premature: the three have to
 * look identical, and the only thing that ever differs between them is where
 * they point. `self-start` is a no-op outside a flex column, so the same element
 * works in `CaseStudyContent`'s stack and in `/work`'s column.
 *
 * Server component — a `<Link>` and a class string.
 */
export function BackLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="text-text-muted hover:text-text inline-flex min-h-11 items-center self-start text-step-n1 no-underline transition-colors duration-200 ease-out"
    >
      {children}
    </Link>
  );
}
