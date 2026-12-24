/** What the links of a project are called. */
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

/** A link nobody has filled in yet. It is hidden instead of leading nowhere. */
export function isPlaceholderHref(href: string): boolean {
  return /^https?:\/\/(www\.)?github\.com\/placeholder(\/|$)/i.test(href);
}

/** The links that can be shown, in the order of the content file. */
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
