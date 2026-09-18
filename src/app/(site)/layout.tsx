import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";

/**
 * Site chrome — SRS §8, R8.1, R8.9.
 *
 * Header and footer live here rather than in the root layout so the two status
 * pages can render without them. The rule is: **content routes carry chrome,
 * status pages do not.**
 *
 *   - `/maintenance` — while the site is paused every nav link on it redirects
 *     straight back to it, so a bar there is a loop, not a way out.
 *   - the 404 — a navigation failure that already offers its own route list and
 *     contact actions, so it is a working navigation aid on its own.
 *
 * That is a deliberate departure from R8.1/R8.9 as written; it is recorded in
 * `docs/status.md`, not hidden.
 *
 * ---------------------------------------------------------------------------
 * This returns a FRAGMENT, deliberately, and must keep doing so.
 *
 * `<body>` is `flex min-h-dvh flex-col` and `Header` is `sticky top-0`. A
 * wrapper element would become body's only flex child: `flex-1` would then
 * resolve inside that wrapper instead of against the viewport, and `sticky`
 * would resolve against a new containing block. A fragment keeps body's
 * children as `Header`, `main`, `footer` — the same DOM as before this layout
 * existed.
 *
 * `modal` is the `@modal` slot (SRS §11, R11.9). It renders as a fourth sibling
 * INSIDE the fragment, never as a wrapper around `children`. It is `fixed
 * inset-0`, so it takes no space in the flex column whether it is open or null
 * — but wrapping the page in it would break the two rules above just the same.
 * ---------------------------------------------------------------------------
 */
export default function SiteLayout({ children, modal }: LayoutProps<"/">) {
  return (
    <>
      <Header />
      {children}
      <Footer />
      {modal}
    </>
  );
}
