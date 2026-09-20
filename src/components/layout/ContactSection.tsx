import type { ReactNode } from "react";

import { ContactActions } from "@/components/layout/ContactActions";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { site } from "@site";

/**
 * Contact section — SRS §9.1 (CONTACT), R11.7, R12.11, R13.4 (amended v3.4).
 *
 * The last movement on every content route. It was hand-written four times —
 * home, /photography, /about, the case study — with the same heading, the same
 * `gap-s-6` and `gap-s-3` internals and the same hairline, differing only in the
 * sentence above the buttons. Four copies of one shape is four chances for the
 * page's final section to stop being the same thing on every page, which is what
 * this prevents.
 *
 * v3.4 — the heading is a statement from site.config.ts rather than the label
 * "Get in touch". The label was accurate and did nothing: the reader already
 * knew a section at the foot of a portfolio would offer a way to make contact,
 * so the heading spent the page's largest remaining type restating the obvious.
 * §9.2's prohibition applies here as much as to the hero — "Get in touch" is a
 * sentence any site could carry — and `site.contact.headline` is the one claim
 * this site has spent the whole page earning.
 *
 * The `note` prop survives for the case study, which has something specific to
 * say where `/` does not: it replaces the generic body line rather than stacking
 * under it, so the block stays two short paragraphs and one action group
 * whatever route it lands on.
 *
 * Server component: no state, no client JS (§25).
 */
export function ContactSection({
  id,
  index,
  note,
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
  /**
   * The line under the heading. Defaults to `site.contact.body`; the case study
   * passes its own, because it is the one caller with a specific next step to
   * offer.
   */
  note?: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-s-8">
      <div className="flex flex-col gap-s-6">
        <SectionHeading id={id} index={index} size="large">
          {site.contact.headline}
        </SectionHeading>
        <p className="text-text-muted text-step-1 max-w-[var(--measure)]">
          {note ?? site.contact.body}
        </p>
      </div>

      <ContactActions />
    </section>
  );
}
