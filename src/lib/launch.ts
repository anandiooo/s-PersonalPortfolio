import { isPlaceholderSrc } from "./placeholder.ts";

/** A preview text carries this in a comment, however finished it looks. */
export const MOCK_MARKER = "MOCK DATA";

export type LaunchInput = {
  entries: readonly {
    slug: string;
    cover?: string;
    body: string;
    checked: boolean;
    models?: {
      samples: boolean;
      options: readonly { mock: boolean; sample?: string }[];
    };
  }[];
  aboutBody: string;
  portrait: string;
  siteUrl: string;
};

/**
 * Everything that has to be replaced or checked before the site goes live.
 * `scripts/validate-content.ts` stops a live build on it and warns on a preview.
 */
export function findLaunchBlockers({
  entries,
  aboutBody,
  siteUrl,
}: LaunchInput): string[] {
  const blockers: string[] = [];
  const block = (what: string, found: typeof entries) => {
    if (found.length > 0)
      blockers.push(`${what}: ${found.map(({ slug }) => slug).join(", ")}`);
  };

  block(
    "read every claim in these projects, then set checked: true",
    entries.filter(({ checked }) => !checked),
  );
  block(
    "these projects still have invented preview text",
    entries.filter(({ body }) => body.includes(MOCK_MARKER)),
  );
  block(
    "these projects still have a mockup as their cover",
    entries.filter(({ cover }) => cover && isPlaceholderSrc(cover)),
  );
  if (aboutBody.includes(MOCK_MARKER))
    blockers.push("content/about.mdx still has preview text");
  if (/(^|\.)example\.com$/.test(new URL(siteUrl).hostname))
    blockers.push(`put the real address in site.config.ts, not ${siteUrl}`);

  return blockers;
}

/** "1 photo", "4 photos". */
const count = (n: number, thing: string) =>
  `${n} ${thing}${n === 1 ? "" : "s"}`;

/** What a live build leaves out, so a missing picture is never a surprise. */
export function findHiddenMocks({
  entries,
  portrait,
  photos,
}: Pick<LaunchInput, "entries" | "portrait"> & {
  photos: readonly { src?: string }[];
}): string[] {
  const hidden: string[] = [];
  for (const e of entries) {
    const models = (e.models?.options ?? []).filter((o) => o.mock).length;
    if (models > 0)
      hidden.push(`${count(models, "unmeasured model")} of ${e.slug}`);
    const samples = e.models?.samples
      ? e.models.options.filter((o) => !o.mock && !o.sample).length
      : 0;
    if (samples > 0)
      hidden.push(`${count(samples, "voice sample")} of ${e.slug}`);
  }
  if (isPlaceholderSrc(portrait)) hidden.push("the portrait");
  const spaces = photos.filter((photo) => !photo.src).length;
  if (spaces > 0) hidden.push(count(spaces, "story photo"));
  return hidden;
}
