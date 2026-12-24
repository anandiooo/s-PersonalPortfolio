import { ContactActions } from "@/components/layout/ContactActions";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { site } from "@site";

/** The end of the home page and of every project's page. */
export function ContactSection({
  id,
  note = site.contact.body,
  sectionId,
}: {
  /** The id of the heading. */
  id: string;
  /** The line under the heading. */
  note?: string;
  /** The anchor on the home page. */
  sectionId?: string;
}) {
  return (
    <section id={sectionId} aria-labelledby={id} className="contact">
      <SectionHeading id={id}>{site.contact.headline}</SectionHeading>
      <p data-reveal>{note}</p>
      <div data-reveal>
        <ContactActions address />
      </div>
    </section>
  );
}
