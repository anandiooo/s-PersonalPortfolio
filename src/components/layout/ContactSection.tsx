import type { ReactNode } from "react";

import { ContactActions } from "@/components/layout/ContactActions";
import { SayHi } from "@/components/ui/SayHi";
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
  note,
  sectionId,
}: {
  /** Referenced by the section's `aria-labelledby`. */
  id: string;
  /**
   * The line under the heading. Defaults to `site.contact.body`; the case study
   * passes its own, because it is the one caller with a specific next step to
   * offer.
   */
  note?: ReactNode;
  /** The anchor id, on `/` where this is the story's last chapter. */
  sectionId?: string;
}) {
  return (
    // v4.9 — one gap, s-8, from the heading down: the same step every section
    // on the site uses between its heading and its blocks.
    <section
      id={sectionId}
      aria-labelledby={id}
      className="flex flex-col gap-s-8"
    >
      <SectionHeading id={id}>
        <SayHi text={site.contact.headline} />
      </SectionHeading>
      <p data-reveal className="text-text-muted max-w-[var(--measure)]">
        {note ?? site.contact.body}
      </p>

      <div data-reveal>
        <ContactActions />
      </div>
    </section>
  );
}
