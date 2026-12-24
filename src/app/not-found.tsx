import Link from "next/link";

import { ContactActions } from "@/components/layout/ContactActions";
import { Lineup } from "@/components/work/Lineup";
import { site } from "@site";

export const metadata = {
  title: "Page not found",
  description: site.notFound.headline,
  // Not a page to index.
  robots: { index: false, follow: true },
};

/**
 * A dead link ends here, so this page is all about finding the way back: every
 * project, the home page, and a way to say that the link is broken. It has no
 * header and no footer, like `/maintenance`.
 */
export default function NotFound() {
  return (
    <main
      id="main"
      className="mx-auto flex w-full max-w-[var(--page)] flex-1 flex-col gap-s-12 px-s-6 pt-page pb-section"
    >
      <div className="section-intro enter">
        <h1 className="display section-title">{site.notFound.headline}</h1>
        <p>{site.notFound.message}</p>
        <p>
          <Link href="/" className="more">
            {site.notFound.home}
          </Link>
        </p>
      </div>
      <Lineup to="/" />
      <div className="section-intro">
        <p>{site.notFound.tellMe}</p>
        <ContactActions />
      </div>
    </main>
  );
}
