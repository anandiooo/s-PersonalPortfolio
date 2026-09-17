import type { ReactNode } from "react";

import { ContactActions } from "@/components/layout/ContactActions";
import { SectionHeading } from "@/components/ui/SectionHeading";

/**
 * Contact section — SRS §9.1 (CONTACT), R11.7, R12.11, R13.4.
 *
 * The last movement on every content route, and the reason it is a component:
 * it was hand-written four times — home, /photography, /about, the case study —
 * with the same heading, the same `gap-s-6` and `gap-s-3` internals and the same
 * hairline, differing only in the sentence above the buttons. Four copies of one
 * shape is four chances for the page's final section to stop being the same
 * thing on every page, which is what this prevents. /work took the component as
 * its fifth call site rather than becoming a fifth copy: it was the only content
 * route with no way to make contact from the page.
 *
 * `children` replaces the action row for `/about`, whose R13.4 block lists email,
 * LinkedIn and GitHub as text with the CV as a secondary button rather than
 * reusing `ContactActions`. Every other call site takes the default.
 *
 * The heading text is interface copy, not an identity string, so it is inlined
 * here rather than in site.config.ts — R8.4 governs personal strings, and "Get in
 * touch" is not one.
 *
 * Server component: no state, no client JS (§25).
 */
export function ContactSection({
  id,
  index,
  note,
  children,
}: {
  /** Referenced by the section's `aria-labelledby`. */
  id: string;
  /**
   * The mono ordinal beside the heading. Passed only by `/`, which is the one
   * page that numbers its sections — it is the contents page, and the count is
   * what makes it read as one. Every other route leaves this undefined and the
   * heading stands alone.
   */
  index?: string;
  /** The line above the actions. Omitted on a page that has nothing to add. */
  note?: ReactNode;
  /** The action row. Defaults to `ContactActions`. */
  children?: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-s-6">
      <div className="flex flex-col gap-s-3">
        <SectionHeading id={id} index={index}>
          Get in touch
        </SectionHeading>
        {note ? (
          <p className="text-text-muted max-w-[var(--measure)]">{note}</p>
        ) : null}
      </div>

      {children ?? <ContactActions />}
    </section>
  );
}
