/**
 * Placeholder detection — the one thing about image sources that both the
 * server and the client bundle need to know.
 *
 * It lives in its own module, with no imports at all, for a specific reason:
 * `WorkCard` is a server component that `WorkArchive` (a client component)
 * renders, so `WorkCard` is compiled into the browser bundle. Reaching into
 * `@/lib/content` from there would pull `node:fs`, `node:path` and
 * `gray-matter` across the boundary and fail the build. A type-only import from
 * `@/lib/content` is erased at compile time and stays safe; a value import is
 * not, so the value lives here instead.
 *
 * R20.3 / §20 — `next/image` will not optimize an SVG unless the server opts in
 * with `dangerouslyAllowSVG`, which is a global flag and a real security
 * trade-off. It would also be pointless here: the placeholder covers, the
 * placeholder portrait and the placeholder gallery are flat vector rectangles
 * that are already smaller unoptimized than any re-encode of them would be.
 *
 * So the opt-out is per-image, driven by the path itself. A placeholder skips
 * the optimizer; the moment a real `.webp`/`.png`/`.jpg` is dropped in and the
 * `cover:` field is repointed, optimization resumes with no code change.
 *
 * This only ever sees a path from `content/`. Nothing user-authored reaches it.
 */
export function isPlaceholderSrc(src: string): boolean {
  return src.includes("placeholder-") && src.endsWith(".svg");
}
