import { Bridge } from "@/components/home/Bridge";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { chapter } from "@/lib/story";
import { site } from "@site";

/**
 * How I work — v4.9 (docs/status.md).
 *
 * Four short principles, each restating a point from the owner's About text,
 * so the section is a summary of who is behind the work rather than a second
 * voice. Copy lives in `site.approach` (R23.1).
 *
 * The items are not a sequence, so they carry no numbers (SectionHeading's
 * v4.0 note), and they are not controls, so they have no hover state: a block
 * that reacts to the pointer reads as something to press.
 *
 * Server component, no client JS (§25). Each item reveals on its own; two that
 * arrive in the same row cascade (RevealObserver).
 */
export function Approach() {
  const copy = site.approach;

  return (
    <section
      id="approach"
      aria-labelledby="approach-heading"
      className="flex flex-col gap-s-8"
    >
      <SectionHeading id="approach-heading">
        {chapter("approach").title}
      </SectionHeading>

      <ul className="grid gap-s-8 sm:grid-cols-2">
        {copy.items.map((item) => (
          <li
            key={item.title}
            data-reveal
            className="border-border flex flex-col gap-s-4 border-t pt-s-6"
          >
            <h3 className="text-step-1 font-semibold tracking-[-0.01em]">
              {item.title}
            </h3>
            <p className="text-text-muted max-w-[var(--measure)]">
              {item.body}
            </p>
          </li>
        ))}
      </ul>

      <Bridge>{chapter("approach").bridge}</Bridge>
    </section>
  );
}
