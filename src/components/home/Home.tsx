import { AboutSection } from "@/components/home/AboutSection";
import { Hero } from "@/components/home/Hero";
import { WorkSection } from "@/components/home/WorkSection";
import { ContactSection } from "@/components/layout/ContactSection";

export type Look = "detector" | "read-along";

/** The home page. `look` only switches design tokens; the content is shared. */
export function Home({ look }: { look: Look }) {
  return (
    <main
      id="main"
      data-look={look}
      className="mx-auto flex w-full max-w-[var(--page)] flex-1 flex-col gap-section px-s-6 pb-section"
    >
      <div id="home">
        <Hero />
      </div>
      <WorkSection />
      <AboutSection />
      <ContactSection id="home-contact-heading" sectionId="contact" />
    </main>
  );
}
