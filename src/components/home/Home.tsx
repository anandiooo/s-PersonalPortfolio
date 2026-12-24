import { AboutSection } from "@/components/home/AboutSection";
import { Hero } from "@/components/home/Hero";
import { WorkSection } from "@/components/home/WorkSection";
import { ContactSection } from "@/components/layout/ContactSection";

/** The home page is about the owner. Models and scores live on project pages. */
export function Home() {
  return (
    <main
      id="main"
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
