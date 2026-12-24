/**
 * Launch blockers — everything that must be replaced before the site goes
 * live (§39.1: the highest-rated risk is shipping with stubs).
 *
 * One pure function, so `scripts/validate-content.ts` and the tests share it.
 * The script runs directly in Node (native type stripping), so this module
 * uses relative `.ts` imports only — no `@/` or `@site` aliases.
 *
 * The signals are deliberate markers, not visible wording: the preview
 * content is written to look finished, so a check that read the rendered
 * text would go quiet exactly when it matters.
 *   - `MOCK DATA` — the marker each preview file carries in an MDX comment.
 *   - `placeholder-*.svg` — the generated covers and portrait.
 *   - `example.com` — the RFC 2606 domain `site.url` starts on.
 *
 * Whether a blocker fails the build or only warns is the caller's decision
 * (production deploys fail; see validate-content.ts).
 */
import { isPlaceholderSrc } from "./placeholder.ts";

export const MOCK_MARKER = "MOCK DATA";

export type LaunchInput = {
  entries: readonly { slug: string; cover: string; body: string }[];
  aboutBody: string;
  portrait: string;
  siteUrl: string;
};

export function findLaunchBlockers({
  entries,
  aboutBody,
  portrait,
  siteUrl,
}: LaunchInput): string[] {
  const blockers: string[] = [];

  const mock = entries.filter((e) => e.body.includes(MOCK_MARKER));
  if (mock.length > 0) {
    blockers.push(
      `${mock.length} of ${entries.length} case studies still contain preview copy (${mock.map((e) => e.slug).join(", ")}) — every claim and number in them is invented`,
    );
  }

  const covers = entries.filter((e) => e.cover.includes("placeholder-"));
  if (covers.length > 0) {
    blockers.push(
      `${covers.length} of ${entries.length} case studies still use a placeholder cover (${covers.map((e) => e.slug).join(", ")})`,
    );
  }

  if (aboutBody.includes(MOCK_MARKER)) {
    blockers.push("content/about.mdx still contains preview copy (R13.1)");
  }

  if (isPlaceholderSrc(portrait)) {
    blockers.push(
      `site.portrait is still the placeholder portrait (${portrait}); point it at a real photograph in site.config.ts`,
    );
  }

  const host = new URL(siteUrl).hostname;
  if (host === "example.com" || host.endsWith(".example.com")) {
    blockers.push(
      `site.url is still "${siteUrl}" — every canonical, OG, sitemap and JSON-LD URL points at it; set the production origin in site.config.ts`,
    );
  }

  return blockers;
}
