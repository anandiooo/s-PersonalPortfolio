/**
 * Checks everything in `content/`, and lists what is still missing before the site
 * can go live. `pnpm build` runs it first, so a mistake never becomes a page.
 *
 * What a file must contain is in `src/lib/schema.ts`, and what blocks a live build
 * is in `src/lib/launch.ts`. The rules here are about the text itself.
 */
import {
  ContentValidationError,
  getAbout,
  getAllWork,
} from "../src/lib/content.ts";
import { findHiddenMocks, findLaunchBlockers } from "../src/lib/launch.ts";
import { pictureProblem } from "../src/lib/pictures.ts";
import { site } from "../site.config.ts";

/** The story is read in half a minute, or it isn't read. */
const STORY_WORDS = { least: 60, most: 140 };
/** The same for a project's page, counted in headings. */
const MOST_SECTIONS = 6;
/** The section that keeps a project honest. */
const LIMITS_HEADING = /^## What it (gets wrong|can’t do yet)$/m;

/** MDX has one kind of comment, and a formatter can damage it. */
function commentProblem(text: string): string | null {
  if (text.includes("<!--"))
    return "a comment is written {/* like this */} here, not <!-- like this -->";
  if (/\{\/_|\{\/\\\*|_\/\}|\\\*\/\}/.test(text))
    return "a formatter changed a comment, write it {/* like this */} again";
  return null;
}

const problems: string[] = [];
const warnings: string[] = [];

/** Vercel sets the first one. The second is for trying it here. */
const goesLive =
  process.env.VERCEL_ENV === "production" || process.env.LAUNCH_CHECK === "1";

try {
  const entries = getAllWork();
  const about = getAbout();

  for (const { slug, links, steps, body } of entries) {
    const file = `content/work/${slug}.mdx`;
    const comment = commentProblem(body);
    if (comment) problems.push(`${file}: ${comment}`);
    if (!LIMITS_HEADING.test(body))
      problems.push(
        `${file}: add a part called "## What it gets wrong" or "## What it can’t do yet"`,
      );
    if (Boolean(steps) !== body.includes("<Steps />"))
      problems.push(
        steps
          ? `${file}: write <Steps /> in the text, where the steps should be`
          : `${file}: the text has <Steps />, but there are no steps above it`,
      );
    const sections = body.match(/^## /gm)?.length ?? 0;
    if (sections > MOST_SECTIONS)
      problems.push(
        `${file}: ${sections} parts are too many, ${MOST_SECTIONS} is the most`,
      );
    if (!Object.values(links).some(Boolean))
      warnings.push(`${file}: there is no link, not even to the code`);
  }

  const comment = commentProblem(about.body);
  if (comment) problems.push(`content/about.mdx: ${comment}`);
  if (about.wordCount < STORY_WORDS.least || about.wordCount > STORY_WORDS.most)
    problems.push(
      `content/about.mdx: ${about.wordCount} words, but ${STORY_WORDS.least} to ${STORY_WORDS.most} read best`,
    );

  // It is in the share picture too, and next/og only draws these two kinds.
  const portrait = /\.(jpe?g|png)$/i.test(site.portrait)
    ? pictureProblem(site.portrait)
    : `use a .jpg or a .png. "pnpm photo" makes a .jpg`;
  if (portrait) problems.push(`site.config.ts → portrait: ${portrait}`);

  const blockers = findLaunchBlockers({
    entries,
    aboutBody: about.body,
    portrait: site.portrait,
    siteUrl: site.url,
  });
  (goesLive ? problems : warnings).push(...blockers);

  const missing = findHiddenMocks({
    entries,
    portrait: site.portrait,
    photos: about.parts.flatMap(({ photo }) => (photo ? [photo] : [])),
  });

  console.log(`\n${entries.length} projects, in this order:`);
  for (const { order, slug, status, checked } of entries)
    console.log(
      `  ${order}  ${slug.padEnd(14)}${status.padEnd(14)}${checked ? "checked" : "not checked yet"}`,
    );
  console.log(`The story has ${about.wordCount} words.`);
  if (missing.length > 0)
    console.log(`A live build leaves out: ${missing.join(", ")}.`);
} catch (error) {
  if (error instanceof ContentValidationError) problems.push(...error.problems);
  else problems.push(error instanceof Error ? error.message : String(error));
}

if (warnings.length > 0) {
  console.warn("\nBefore the site goes live:");
  for (const warning of warnings) console.warn(`  • ${warning}`);
}

if (problems.length > 0) {
  console.error(
    goesLive
      ? "\n✗ The site can't go live yet. Previews still work.\n"
      : "\n✗ There is a mistake in the content.\n",
  );
  for (const problem of problems) console.error(`  • ${problem}`);
  console.error("");
  process.exit(1);
}

console.log("\n✓ content is fine\n");
