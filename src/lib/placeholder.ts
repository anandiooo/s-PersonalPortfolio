/**
 * A mockup picture has "placeholder-" in its file name. Previews show it, a live
 * build leaves it out, and it skips the image optimiser, which refuses SVG.
 */
export function isPlaceholderSrc(src: string): boolean {
  return src.includes("placeholder-");
}
