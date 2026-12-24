import { site } from "@site";

/**
 * The copyright line. The year is the one the site was built in. On paper it also
 * says where the site is.
 */
export function Footer() {
  return (
    <footer className="border-border border-t">
      <div className="mx-auto w-full max-w-[var(--page)] px-s-6 py-s-12">
        <p data-reveal className="text-text-muted text-step-n1 text-center">
          © {new Date().getFullYear()} {site.name}
          <span className="hidden print:inline">
            , {new URL(site.url).host}
          </span>
        </p>
      </div>
    </footer>
  );
}
