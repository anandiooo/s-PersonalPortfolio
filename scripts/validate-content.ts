/**
 * Content validation — SRS §17.2, §35, R36.3.
 *
 * Run by `pnpm validate`, and again as the first step of `pnpm build`, so a
 * malformed entry can never reach a preview deployment (R36.3).
 *
 * The heavy lifting lives in `src/lib/content.ts` — the same code the app runs
 * at build time — so there is exactly one implementation of the rules and the
 * CLI can never drift from the build.
 *
 * Run directly by Node: `node scripts/validate-content.ts`
 * Requires Node 22.6+ (native TypeScript type stripping).
 */
import {
  ContentValidationError,
  getAbout,
  getAllWork,
} from "../src/lib/content.ts";
import { findHiddenMocks, findLaunchBlockers } from "../src/lib/launch.ts";
import { site } from "../site.config.ts";

/** R13.1 — the About page's word range. */
const ABOUT_MIN_WORDS = 60;
const ABOUT_MAX_WORDS = 140;

/**
 * MDX 3 has no HTML comments: `<!--` fails to compile with "Unexpected
 * character `!`". The failure only surfaces during prerender, per-route, one
 * route at a time — so it is checked here instead, where it names every file at
 * once and costs nothing.
 */
const HTML_COMMENT = /<!--/;

/**
 * The two shapes a Markdown formatter turns an MDX comment into: `{/*` becomes
 * `{/_` when `*` is normalised to `_` as emphasis, or `{/\*` when it is escaped.
 * Neither is a comment any more — the first renders, the second is a syntax
 * error — and both broke every content file once. `content/**\/*.mdx` is in
 * `.prettierignore` to stop it happening again; this is the check that says so
 * out loud if the ignore is ever removed.
 */
const MANGLED_COMMENT = /\{\/_|\{\/\\\*|_\/\}|\\\*\/\}/;

/** R11.5 — max rendered body sections. §18: "if a story needs more, the story is not tight enough." */
const MAX_SECTIONS = 6;

/** The section that keeps a project honest. */
const LIMITS_HEADING = /^## What it (gets wrong|can’t do yet)$/m;

const problems: string[] = [];
const warnings: string[] = [];

try {
  const entries = getAllWork();

  // §34 — an entry with no external link at all must say why. Checked here
  // rather than in the schema because the reason is prose, not a field.
  for (const entry of entries) {
    const links = entry.links;
    const hasLink = [
      links.live,
      links.github,
      links.demo,
      links.figma,
      links.paper,
    ].some((value) => typeof value === "string" && value.length > 0);
    if (!hasLink) {
      warnings.push(
        `${entry.slug}: no external link — §34 requires one, or an explicit note in the body explaining why none exists`,
      );
    }
    if (entry.context?.event && !entry.context.eventNote) {
      problems.push(
        `${entry.slug} → context.eventNote: required when event is set (R16.1)`,
      );
    }
    if (HTML_COMMENT.test(entry.body)) {
      problems.push(
        `content/work/${entry.slug}.mdx → HTML comment: MDX has no <!-- --> syntax and will fail to compile; use {/* … */} instead`,
      );
    }
    if (MANGLED_COMMENT.test(entry.body)) {
      problems.push(
        `content/work/${entry.slug}.mdx → mangled MDX comment ({/_ or {/\\*): a formatter has escaped the asterisks; restore {/* … */}`,
      );
    }

    // Every project says what it gets wrong, in its own words.
    if (!LIMITS_HEADING.test(entry.body)) {
      problems.push(
        `content/work/${entry.slug}.mdx → add a "## What it gets wrong" (or "## What it can’t do yet") section`,
      );
    }

    // R11.5 — at most 6 rendered body sections. Counted from the `##` headings,
    // which is what §18 means by a section. Blocking rather than advisory: the
    // rule exists to force the story tight, and a warning would just be ignored.
    const sections = entry.body.match(/^##[^#]/gm) ?? [];
    if (sections.length > MAX_SECTIONS) {
      problems.push(
        `content/work/${entry.slug}.mdx → ${sections.length} body sections: R11.5 allows at most ${MAX_SECTIONS}`,
      );
    }
  }

  // R13.1 — 200–350 words. Checked here because it is a property of the prose,
  // not of any one field, and because a page that drifts out of range is a
  // content failure that no schema can express.
  const about = getAbout();
  if (about.wordCount < ABOUT_MIN_WORDS || about.wordCount > ABOUT_MAX_WORDS) {
    problems.push(
      `content/about.mdx → ${about.wordCount} words: R13.1 requires ${ABOUT_MIN_WORDS}–${ABOUT_MAX_WORDS}`,
    );
  }

  if (HTML_COMMENT.test(about.body)) {
    problems.push(
      "content/about.mdx → HTML comment: MDX has no <!-- --> syntax and will fail to compile; use {/* … */} instead",
    );
  }

  if (MANGLED_COMMENT.test(about.body)) {
    problems.push(
      "content/about.mdx → mangled MDX comment ({/_ or {/\\*): a formatter has escaped the asterisks; restore {/* … */}",
    );
  }

  // §39.1 — the highest-rated risk is that the site ships with stubs. The
  // checks live in `src/lib/launch.ts` (tested there). On a production deploy
  // they fail the build; everywhere else they warn, so previews still build.
  //
  // `VERCEL_ENV` is set by Vercel at build time (production / preview /
  // development). `LAUNCH_CHECK=1` runs the production gate locally.
  const blockers = findLaunchBlockers({
    entries,
    aboutBody: about.body,
    portrait: site.portrait,
    siteUrl: site.url,
  });
  const launch =
    process.env.VERCEL_ENV === "production" || process.env.LAUNCH_CHECK === "1";
  if (launch && blockers.length > 0) {
    problems.push(
      "production build blocked: replace these before launch (preview deploys still work)",
      ...blockers,
    );
  } else {
    warnings.push(...blockers);
  }
  // Report
  const hidden = findHiddenMocks({
    entries,
    portrait: site.portrait,
    photos: about.parts.flatMap(({ photo }) => (photo ? [photo] : [])),
  });
  if (hidden.length > 0) {
    console.log(`\nmockups a live build leaves out: ${hidden.join("; ")}`);
  }

  console.log(
    `\ncontent/work — ${entries.length} entr${entries.length === 1 ? "y" : "ies"}`,
  );
  for (const entry of entries) {
    console.log(
      `  ${entry.order}  ${entry.slug.padEnd(12)} ${entry.status.padEnd(12)} ${entry.checked ? "checked" : "not checked yet"}`,
    );
  }
  console.log(
    `content/about.mdx   — ${about.wordCount} words (R13.1 allows ${ABOUT_MIN_WORDS}–${ABOUT_MAX_WORDS})`,
  );

  if (warnings.length > 0) {
    console.warn(`\n${warnings.length} warning(s):`);
    for (const warning of warnings) console.warn(`  • ${warning}`);
  }
} catch (error) {
  if (error instanceof ContentValidationError) {
    problems.push(...error.problems);
  } else {
    problems.push(error instanceof Error ? error.message : String(error));
  }
}

if (problems.length > 0) {
  console.error(`\n✗ content validation failed (${problems.length}):\n`);
  for (const problem of problems) console.error(`  • ${problem}`);
  console.error("");
  process.exit(1);
}

console.log("\n✓ content validation passed\n");
