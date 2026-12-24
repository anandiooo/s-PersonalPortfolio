/**
 * Retrospective — SRS §11.1, E2, E5.
 *
 * Optional, and deliberately distinct so it reads as a change of voice: this is
 * the only place on the page where the author criticises their own work.
 *
 * E2 — reflections only where something failed or surprised. "I learned about
 * teamwork" is prohibited, which is why this block is styled as a first-person
 * aside and not as another content section.
 */
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Retrospective({ children }: { children: string }) {
  return (
    <section
      aria-labelledby="retrospective-heading"
      className="flex flex-col gap-s-8"
    >
      <SectionHeading id="retrospective-heading">Retrospective</SectionHeading>
      {/* Italic is the change of voice, not decoration: this is the only place
          on the page where the author argues against their own work (E5). */}
      <p data-reveal className="text-step-1 max-w-[var(--measure)] italic">
        {children}
      </p>
    </section>
  );
}
