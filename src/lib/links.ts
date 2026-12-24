/**
 * External evidence links on work entries (§17.1 `links`).
 *
 * No imports, so client components (WorkArchive → WorkCard) can use it without
 * pulling the content layer across the server/client boundary.
 */

/** Human labels for frontmatter link keys. Unknown keys fall back to the key. */
export const LINK_LABELS: Record<string, string> = {
  live: "Live",
  github: "See the code",
  demo: "Demo",
  figma: "Design",
  paper: "Paper",
};

export function linkLabel(key: string): string {
  return LINK_LABELS[key] ?? key.charAt(0).toUpperCase() + key.slice(1);
}

/**
 * A link still pointing at a mock target. These are hidden rather than rendered
 * as dead links; repointing the frontmatter at the real URL brings them back
 * with no code change.
 */
export function isPlaceholderHref(href: string): boolean {
  return /^https?:\/\/(www\.)?github\.com\/placeholder(\/|$)/i.test(href);
}

/** Non-empty, non-placeholder links as `[key, href]` pairs, in frontmatter order. */
export function visibleLinks(
  links: Record<string, string | null | undefined>,
): [string, string][] {
  return Object.entries(links).filter(
    (pair): pair is [string, string] =>
      typeof pair[1] === "string" &&
      pair[1].length > 0 &&
      !isPlaceholderHref(pair[1]),
  );
}
