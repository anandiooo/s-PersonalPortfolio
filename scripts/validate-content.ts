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
  PREVIEW_SIZE,
  getAbout,
  getAllTypes,
  getAllWork,
  getAllYears,
  getPhotos,
  getPreviewWork,
} from "../src/lib/content.ts";

/** R13.1 — the About page's word range. */
const ABOUT_MIN_WORDS = 200;
const ABOUT_MAX_WORDS = 350;

/**
 * The marker every preview file carries in a non-rendering MDX comment.
 * Removing it is what tells this script the content is real.
 */
const MOCK_MARKER = "MOCK DATA";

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

const problems: string[] = [];
const warnings: string[] = [];

try {
  const entries = getAllWork();

  // §9.3 / R9.5 (amended v3.5) — the homepage preview is no longer "the three
  // entries with a priority". It is six entries: the pinned ones first, then the
  // rest derived from status and dates (`getPreviewWork`). So there is no longer
  // a count to satisfy — the preview fills itself from the archive — and nothing
  // here can fail on it. What is still worth saying is when the archive is too
  // small to fill the preview at all, because that is the state where the
  // section renders the archive alone (see `WorkSection`'s `hasMore` branch).
  const preview = getPreviewWork();
  if (preview.length < PREVIEW_SIZE) {
    warnings.push(
      `only ${entries.length} entr${entries.length === 1 ? "y" : "ies"} so far; §9.3's preview shows ${PREVIEW_SIZE}`,
    );
  }
  const unpinned = entries.filter(
    (entry) => entry.priority === null || entry.priority === undefined,
  );
  if (unpinned.length > 0) {
    warnings.push(
      `${unpinned.length} of ${entries.length} entries set no priority — they reach the preview by date, not by choice; \`priority: 1\` pins one to the top`,
    );
  }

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

  const photos = getPhotos();
  if (photos.length > 0 && photos.length < 15) {
    warnings.push(
      `gallery.json holds ${photos.length} images; §12.6 targets 15–25`,
    );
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

  // §39.1 — the highest-rated risk is that the site ships with stubs. `pnpm dev`
  // fills missing assets automatically, so `pnpm build` is the last place that
  // can point out that the content is still placeholder.
  //
  // The signal is the `MOCK DATA` marker each preview file carries in a
  // non-rendering MDX comment, not the visible text: the point of the preview
  // content is that the rendered page looks finished, so a check that grepped
  // for visible placeholder wording would go quiet exactly when it matters.
  const placeholderEntries = entries
    .filter((entry) => entry.cover.includes("placeholder-"))
    .map((entry) => entry.slug);
  if (placeholderEntries.length > 0) {
    warnings.push(
      `${placeholderEntries.length} of ${entries.length} entries still use a placeholder cover (${placeholderEntries.join(", ")})`,
    );
  }

  const mockEntries = entries
    .filter((entry) => entry.body.includes(MOCK_MARKER))
    .map((entry) => entry.slug);
  if (mockEntries.length > 0) {
    warnings.push(
      `${mockEntries.length} of ${entries.length} entries still contain preview copy (${mockEntries.join(", ")}) — every claim and number in them is invented`,
    );
  }

  if (about.body.includes(MOCK_MARKER)) {
    warnings.push("content/about.mdx still contains preview copy (R13.1)");
  }

  // Report
  console.log(
    `\ncontent/work — ${entries.length} entr${entries.length === 1 ? "y" : "ies"}`,
  );
  const previewSlugs = new Set(preview.map((entry) => entry.slug));
  for (const entry of entries) {
    const slot = entry.priority
      ? `priority ${entry.priority}`
      : previewSlugs.has(entry.slug)
        ? "preview"
        : "archive only";
    console.log(
      `  ${entry.slug.padEnd(12)} ${entry.type.padEnd(10)} ${entry.startDate}  ${slot}`,
    );
  }
  // The preview's order is the selection algorithm's output, not a re-listing of
  // it — this is the line to read when a project lands somewhere unexpected, and
  // the only place the result of §9.3's five sort steps is visible without
  // building the site.
  console.log(`  preview: ${preview.map((entry) => entry.slug).join(" → ")}`);
  console.log(`  years: ${getAllYears().join(", ") || "—"}`);
  console.log(`  types: ${getAllTypes().join(", ") || "—"}`);
  console.log(`content/photography — ${photos.length} image(s)`);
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
