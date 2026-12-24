import type { ReactNode } from "react";

/** Every section heading. `id` is what the section's `aria-labelledby` names. */
export function SectionHeading({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  return (
    <h2 id={id} data-reveal className="display section-title">
      {children}
    </h2>
  );
}
