import Image from "next/image";
import { ContactActions } from "@/components/layout/ContactActions";
import { isPlaceholderSrc } from "@/lib/placeholder";
import { site } from "@site";

/**
 * Hero — SRS §9.2, R9.1–R9.4 (amended v3.4).
 *
 * v3.4 turns this into the first full screen of the site: the section fills the
 * viewport under the bar, the portrait sits beside the text on a wide screen,
 * and the three contact actions close it. §9.1's order is unchanged — identity,
 * then what I am doing now, then how to reach me.
 *
 * R9.1 is the requirement this has to keep meeting, and it is the reason the
 * portrait comes *after* the text in the source. At 375×667 the two stack, and
 * the name, role, current build and the three actions are all still above the
 * fold exactly as before; the portrait is what falls below it. Putting the
 * image first would have pushed the CV button off a small screen to buy a
 * picture.
 *
 * ---------------------------------------------------------------------------
 * R9.3 ("Hero MUST NOT contain a photograph, video, canvas, or animated
 * background") and §12.1's containment rule are both amended by v3.4, not
 * quietly broken, and the distinction they turn on is worth stating:
 *
 *   §12 exists so the photography does not become a second professional
 *   identity competing with the work (§4: "adjacent, not equal"). A *portrait*
 *   is not that. It is the person the page is about, and §13 has always
 *   permitted one — R12.3 carves the About portrait out of the containment rule
 *   by name. v3.4 moves that one portrait from About to the hero rather than
 *   adding a second, so the site still has exactly one photograph of its
 *   subject and §12's actual subject — the gallery — stays contained.
 *
 * The gallery images are still governed by §12.1 unchanged, and the photography
 * subsection inside About (v3.4) is that rule's new home on `/`.
 * ---------------------------------------------------------------------------
 *
 * R9.4 / R27.6 — v4.7 departs from both at the owner's request (recorded in
 * docs/status.md). The hero rises in on first paint, and the reason R9.4 gave
 * (the LCP element) is what shapes how. It is CSS-only (`.enter`), so it needs
 * no JavaScript and never waits for hydration. The name and the portrait, the
 * two LCP candidates, start at 0ms. v4.9 makes it slower and more visible: the
 * lines rise 24px out of a soft blur 90ms apart, and the portrait comes into
 * focus. With reduced motion none of it runs (R27.4). The portrait stays
 * `priority`.
 *
 * R9.2 — copy comes from site.config.ts, never from this file. The one literal
 * string here is "Scroll", which is interface copy rather than an identity
 * string (R8.4 governs the latter).
 */
export function Hero() {
  return (
    <section
      aria-labelledby="hero-name"
      /*
        `100dvh` rather than `100vh`: on a mobile browser whose toolbar hides on
        scroll, `vh` is the *larger* viewport and a 100vh hero is taller than
        the screen it is on. `dvh` tracks the real one.
        The subtraction is the sticky bar's own height (R8.4's `min-h-14`), so
        the hero fills the space *under* the bar rather than the whole window.
        v4.9 — the top is `pt-page`, the same top every route starts at; the
        gap below it belongs to the page's section stack.
      */
      className="flex min-h-[calc(100dvh-3rem)] flex-col gap-s-12 pt-page pb-s-8"
    >
      {/*
        Two columns from `lg`: the text takes the room it needs, the portrait
        takes a fixed slice. Below `lg` this is one column and the portrait
        falls to the bottom of the hero, which is what keeps R9.1's above-the-
        fold list intact on a phone.
      */}
      <div className="grid flex-1 items-center gap-s-12 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="flex flex-col gap-s-8">
          <div className="flex flex-col gap-s-4">
            <h1
              id="hero-name"
              // Tight tracking is what keeps a display size from looking loose;
              // Inter needs about -2% at this scale to hold together.
              className="enter text-step-6 font-semibold tracking-[-0.02em]"
            >
              {site.name}
            </h1>

            {/*
              §9.2 — carries role, institution and focus, which is the densest
              information on the site for audience 1. A full step larger than it
              was in v3.3: on a screen this empty it is the second voice in the
              room rather than a caption under the name, and it is still well
              inside the display step the h1 owns (§26.1).

              Full text colour, not muted — it steps down by size and weight, so
              it does not need to give up contrast as well.
            */}
            <p className="enter text-step-2 max-w-[var(--measure)] [--enter-delay:90ms]">
              {site.headline}
            </p>

            {/* v4.5 — the thesis line. Lead with insight, not topic
                (visual-storytelling). Muted and body-size so the role stays the
                louder line and this reads as the sentence under it. */}
            <p className="enter text-text-muted text-step-0 max-w-[var(--measure)] [--enter-delay:180ms]">
              {site.thesis}
            </p>
          </div>

          {/* R8.2 - the shared contact actions (v4.2: name, role, contact). */}
          <div className="enter [--enter-delay:270ms]">
            <ContactActions emphasis />
          </div>
        </div>
        {/*
          The portrait. Sized to match the About section's old rule — 240px is
          where a face stops reading as an avatar and starts reading as a
          person — and allowed to grow to 340px once there is a column to spend,
          because at this scale it is the page's one piece of visual identity.

          `priority` because it is the LCP element on a wide screen; R20.8's
          lazy-loading rule is about images below the fold, and this one is not.
        */}
        <Image
          src={site.portrait}
          alt={`Portrait of ${site.name}`}
          width={1200}
          height={1500}
          priority
          sizes="(max-width: 1024px) 240px, 340px"
          unoptimized={isPlaceholderSrc(site.portrait)}
          className="enter-image bg-surface h-auto w-full max-w-[240px] rounded-[var(--radius)] object-cover lg:max-w-[340px]"
        />
      </div>

      {/*
        The scroll cue. Decorative and `aria-hidden` on purpose: it is a visual
        hint that the page continues, and the navigation directly above already
        offers every one of these destinations as a real control. Making it a
        second link to #work would add a duplicate target for a screen reader to
        step through to say the same thing.

        It arrives last in the hero's entrance and then stays still. A bouncing
        or pulsing arrow would be motion that never ends, which is the one kind
        v4.7 still leaves out.
      */}
      <p
        aria-hidden="true"
        className="enter text-text-muted flex items-center gap-s-2 font-mono text-step-n1 [--enter-delay:360ms]"
      >
        Scroll
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4"
        >
          <path d="M10 4v12m0 0 4-4m-4 4-4-4" />
        </svg>
      </p>
    </section>
  );
}
