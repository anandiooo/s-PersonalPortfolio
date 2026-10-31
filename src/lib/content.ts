import fs from "node:fs";
import path from "node:path";

import matter from "gray-matter";

import { monthIndex, startYear } from "./dates.ts";
import { visibleLinks } from "./links.ts";
import {
  gallerySchema,
  workSchema,
  type Photo,
  type WorkFrontmatter,
} from "./schema.ts";

/**
 * Content layer — SRS §24.
 *
 * R24.1 — every read happens at build time in server components. Nothing here
 * may be imported from a client component.
 * R24.2 — results are memoized per build, so the filesystem is read once.
 * R24.4 — MDX bodies are returned raw and compiled per-slug in the route, never
 * eagerly for every entry.
 */

/**
 * The content layer is the only module the app imports content types from, so
 * the schema-inferred types are re-exported here rather than reached for in
 * `schema.ts` directly — `schema.ts` is also loaded by `scripts/`, outside the
 * `@/` alias, and a component importing it would couple the two entry points.
 */
export type { Photo, WorkFrontmatter, WorkStatus, WorkType } from "./schema.ts";

export type WorkEntry = WorkFrontmatter & {
  /** Raw MDX body. Compiled in the route, not here. */
  body: string;
};

/**
 * The projection the archive list needs, and nothing else.
 *
 * R10.3 requires filtering to happen in the client over pre-rendered items, so
 * the entries cross the server/client boundary as props. Passing whole
 * `WorkEntry` objects would ship every MDX body to the browser inside the RSC
 * payload — ~4KB per entry that the list never renders (§30). This type is the
 * boundary: if a field is not here, the client cannot depend on it.
 *
 * v3.3 dropped `role`, `teamSize`, `outcome`, `context` and the raw dates from
 * the projection, because `WorkCard` stopped rendering them. A field the card
 * does not draw is payload the RSC serializer still has to send for every entry
 * in the archive (R25.1). `year` stays because R10.2's chips select on it.
 */
export type ArchiveItem = Pick<
  WorkEntry,
  | "slug"
  | "title"
  | "shortDescription"
  | "type"
  | "cover"
  | "coverAlt"
  | "technologies"
  | "links"
  | "outcome"
> & {
  /** R10.2 — precomputed so the client never parses a date to draw a chip. */
  year: number;
};

export function toArchiveItem(entry: WorkEntry): ArchiveItem {
  return {
    slug: entry.slug,
    title: entry.title,
    shortDescription: entry.shortDescription,
    type: entry.type,
    cover: entry.cover,
    coverAlt: entry.coverAlt,
    technologies: entry.technologies,
    // interactive-portfolio: a result on the card is the proof of impact.
    outcome: entry.outcome,
    // Placeholder links never reach the client payload.
    links: Object.fromEntries(visibleLinks(entry.links)) as WorkEntry["links"],
    year: startYear(entry.startDate),
  };
}

/** R24.3 — every validation failure names the file, the field and the reason. */
export class ContentValidationError extends Error {
  /**
   * Declared and assigned explicitly rather than as a parameter property
   * (`constructor(readonly problems: ...)`).
   *
   * A parameter property is not erasable syntax, so Node's strip-only TypeScript
   * support throws ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX on it. This file is loaded
   * by `scripts/validate-content.ts`, which `pnpm build` runs *before*
   * `next build` — so the shorthand would fail the build before it started.
   * The long form behaves identically and runs under plain `node`.
   */
  readonly problems: readonly string[];

  constructor(problems: readonly string[]) {
    super(
      `Content validation failed (${problems.length} problem${
        problems.length === 1 ? "" : "s"
      }):\n\n${problems.map((p) => `  • ${p}`).join("\n")}\n`,
    );
    this.name = "ContentValidationError";
    this.problems = problems;
  }
}

const CONTENT_DIR = path.join(process.cwd(), "content");
const WORK_DIR = path.join(CONTENT_DIR, "work");
const GALLERY_PATH = path.join(CONTENT_DIR, "photography", "gallery.json");
const BLUR_PATH = path.join(CONTENT_DIR, "photography", "blur.json");
const ABOUT_PATH = path.join(CONTENT_DIR, "about.mdx");

/** R12.6 — photography count thresholds. */
const PHOTO_WARN_ABOVE = 25;
const PHOTO_FAIL_ABOVE = 40;

let workCache: WorkEntry[] | null = null;
let photoCache: Photo[] | null = null;

function describeIssues(
  file: string,
  issues: readonly { path: PropertyKey[]; message: string }[],
): string[] {
  return issues.map(
    (issue) =>
      `${file} → ${issue.path.map(String).join(".") || "(root)"}: ${issue.message}`,
  );
}

function loadWork(): WorkEntry[] {
  if (workCache) return workCache;

  if (!fs.existsSync(WORK_DIR)) {
    throw new Error(`Content directory not found: ${WORK_DIR}`);
  }

  const problems: string[] = [];
  const entries: WorkEntry[] = [];

  const files = fs
    .readdirSync(WORK_DIR)
    .filter((file) => file.endsWith(".mdx"))
    .sort();

  for (const file of files) {
    const raw = fs.readFileSync(path.join(WORK_DIR, file), "utf8");
    const { data, content } = matter(raw);
    const parsed = workSchema.safeParse(data);

    if (!parsed.success) {
      problems.push(...describeIssues(file, parsed.error.issues));
      continue;
    }

    // The filename is the slug. Keeping them in lockstep means the route, the
    // asset folder and the frontmatter can never disagree.
    const expectedSlug = file.replace(/\.mdx$/, "");
    if (parsed.data.slug !== expectedSlug) {
      problems.push(
        `${file} → slug: frontmatter says "${parsed.data.slug}" but the filename says "${expectedSlug}"`,
      );
    }

    entries.push({ ...parsed.data, body: content });
  }

  // R17.2 — duplicate slugs are a build failure.
  const seen = new Map<string, string>();
  for (const entry of entries) {
    const previous = seen.get(entry.slug);
    if (previous) {
      problems.push(
        `${entry.slug}.mdx → slug: duplicated (already defined in ${previous})`,
      );
    } else {
      seen.set(entry.slug, `${entry.slug}.mdx`);
    }
  }

  // R9.5 (amended v3.8) — the preview is the three newest, so there is no pinned
  // slot to police. The `priority` field itself is gone from the schema, which
  // means a stale `priority:` in an entry's frontmatter is now a build failure
  // rather than a silently ignored value.

  // R17.2 — a cover path that does not exist on disk fails the build. Checking
  // it here means a missing image is caught by `pnpm build`, not by a visitor.
  const publicDir = path.join(process.cwd(), "public");
  for (const entry of entries) {
    const coverPath = path.join(publicDir, entry.cover.replace(/^\//, ""));
    if (!fs.existsSync(coverPath)) {
      problems.push(
        `${entry.slug}.mdx → cover: "${entry.cover}" does not exist (looked in public/). ` +
          `Run \`pnpm placeholders\` to generate the missing assets, or point the field at the real file.`,
      );
    }
  }

  if (problems.length > 0) throw new ContentValidationError(problems);

  // v4.6 — a root case study (`/[slug]`) must not shadow a real route. The
  // generateStaticParams/dynamicParams pair keeps unknown paths 404ing, but a
  // slug that *equals* a reserved path would win, so it is a build failure.
  const RESERVED = new Set([
    "work",
    "about",
    "maintenance",
    "og",
    "sitemap.xml",
    "robots.txt",
    "manifest.webmanifest",
    "icon.svg",
    "apple-icon",
  ]);
  const collisions = entries
    .filter((entry) => RESERVED.has(entry.slug))
    .map((entry) => entry.slug);
  if (collisions.length > 0) {
    throw new ContentValidationError(
      collisions.map(
        (slug) =>
          `${slug}.mdx → slug: "${slug}" collides with a reserved route; a root-level case study cannot use it`,
      ),
    );
  }

  // §24.1 — newest first.
  entries.sort(
    (a, b) =>
      monthIndex(b.startDate) - monthIndex(a.startDate) ||
      a.slug.localeCompare(b.slug),
  );

  workCache = entries;
  return entries;
}

/** All entries, newest first. §24.1 */
export function getAllWork(): WorkEntry[] {
  return loadWork();
}

/** §24.1 — null rather than a throw, so the route can call `notFound()` (R7.2). */
export function getWorkBySlug(slug: string): WorkEntry | null {
  return loadWork().find((entry) => entry.slug === slug) ?? null;
}

/**
 * §9.3 / R9.5 (amended v3.8) — how many entries the work preview shows.
 *
 * Exported because two callers need to agree on it: the section renders this
 * many, and `scripts/validate-content.ts` reports which entries they are. It is
 * not a filter value — there is nothing to configure.
 */
export const PREVIEW_SIZE = 3;

/**
 * §9.3 / R9.5 (amended v3.8) — the preview entries, in the order they render.
 *
 * v3.5 derived six of them: up to three pinned by `priority`, the rest by
 * `in-progress` then date. v3.6 and v3.7 rearranged where those six sat. v3.8
 * drops both the count and the derivation — the preview is **the three newest**,
 * which is the head of the archive's own order (§24.1).
 *
 * That is the whole function now, and the reason it is worth doing this way
 * rather than with a second sort that agrees with the first: the preview and the
 * archive's first row are the same three entries *by construction*. Under v3.5's
 * scheme they were two sorts that happened to overlap, and `audit-html.mjs` had
 * a check — "every previewed project is in the archive" — whose only job was to
 * catch the day they stopped agreeing.
 *
 * `loadWork()` is not re-sorted: it already returns newest first, and it hands
 * back the cached array, so slicing it is enough (§24.2 — one read, one array).
 */
export function getPreviewWork(n: number = PREVIEW_SIZE): WorkEntry[] {
  return loadWork().slice(0, n);
}


/** Every year that has at least one entry, newest first. Backs the filter chips. */
export function getAllYears(): number[] {
  return [
    ...new Set(loadWork().map((entry) => startYear(entry.startDate))),
  ].sort((a, b) => b - a);
}

/** R10.2 — only types that actually occur, so no chip ever returns nothing. */
export function getAllTypes(): WorkEntry["type"][] {
  const order: WorkEntry["type"][] = [
    "project",
    "competition",
    "activity",
  ];
  const present = new Set(loadWork().map((entry) => entry.type));
  return order.filter((type) => present.has(type));
}

/**
 * R11.8 — related entries are chosen by shared type first, then nearest start
 * date. Computed at build time, deterministically (ties break on slug).
 */
export function getRelatedWork(slug: string, n = 2): WorkEntry[] {
  const all = loadWork();
  const current = all.find((entry) => entry.slug === slug);
  if (!current) return [];

  return all
    .filter((entry) => entry.slug !== slug)
    .map((entry) => ({
      entry,
      sameType: entry.type === current.type ? 1 : 0,
      distance: Math.abs(
        monthIndex(entry.startDate) - monthIndex(current.startDate),
      ),
    }))
    .sort(
      (a, b) =>
        b.sameType - a.sameType ||
        a.distance - b.distance ||
        a.entry.slug.localeCompare(b.entry.slug),
    )
    .slice(0, n)
    .map((scored) => scored.entry);
}

/**
 * The entry after `slug` in archive order (newest first), wrapping to the
 * newest at the end — the case study's "Next project" link.
 */
export function getNextWork(slug: string): WorkEntry | null {
  const all = loadWork();
  const i = all.findIndex((entry) => entry.slug === slug);
  if (i === -1 || all.length < 2) return null;
  return all[(i + 1) % all.length];
}

/** R7.1 / R7.2 — drives generateStaticParams, so unknown slugs 404 at build. */
export function getAllSlugs(): string[] {
  return loadWork().map((entry) => entry.slug);
}

/** §12.3 / §17.3 — the photography gallery, read from gallery.json. */
export function getPhotos(): Photo[] {
  if (photoCache) return photoCache;

  if (!fs.existsSync(GALLERY_PATH)) {
    throw new Error(`Gallery data not found: ${GALLERY_PATH}`);
  }

  const parsed = gallerySchema.safeParse(
    JSON.parse(fs.readFileSync(GALLERY_PATH, "utf8")),
  );

  if (!parsed.success) {
    throw new ContentValidationError(
      describeIssues("content/photography/gallery.json", parsed.error.issues),
    );
  }

  // R12.6 — warn above 25, fail above 40.
  if (parsed.data.length > PHOTO_FAIL_ABOVE) {
    throw new ContentValidationError([
      `content/photography/gallery.json → ${parsed.data.length} images: the gallery is capped at ${PHOTO_FAIL_ABOVE} (R12.6)`,
    ]);
  }
  if (parsed.data.length > PHOTO_WARN_ABOVE) {
    console.warn(
      `[content] gallery.json holds ${parsed.data.length} images; the intended range is 15–${PHOTO_WARN_ABOVE} (R12.6).`,
    );
  }

  /*
   * Gallery order — newest year first, matching the work archive (§24.1), with
   * `src` as the tiebreak so the result never depends on the order the objects
   * happen to sit in the file.
   *
   * The tiebreak is the point. §12.3 defines adding a photograph as "drop file
   * + add object", which means appending to the end of the array; sorting here
   * means a photograph added that way still lands under its own year, and the
   * JSON stays free to be written in whatever order is convenient to read.
   *
   * This order is not cosmetic: R20.8 takes the first three of it as the
   * eager-loading set, which is what §17.3 means by "priority: 1 on the first
   * three only". A new photograph at the top therefore also needs `priority: 1`
   * set on it in the JSON and the flag dropped from whichever one it displaced.
   */
  parsed.data.sort((a, b) => b.year - a.year || a.src.localeCompare(b.src));

  photoCache = parsed.data;
  return parsed.data;
}

/** src → blur/dominant-colour data URL, for R20.7. */
let blurCache: Record<string, string> | null = null;

/**
 * R20.7 — blur or dominant-colour placeholders, generated at build.
 *
 * This is deliberately tolerant: an absent or malformed file means the gallery
 * renders with `placeholder="empty"` and a surface-coloured box, which still
 * reserves the right space and so cannot shift layout (R15.2). It is a
 * degradation, not a failure — the images themselves are the requirement.
 */
export function getBlurPlaceholders(): Record<string, string> {
  if (blurCache) return blurCache;

  try {
    const parsed: unknown = JSON.parse(fs.readFileSync(BLUR_PATH, "utf8"));
    blurCache =
      parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? (parsed as Record<string, string>)
        : {};
  } catch {
    console.warn(
      "[content] content/photography/blur.json is missing or unreadable; the gallery will render without blur placeholders (R20.7).",
    );
    blurCache = {};
  }

  return blurCache;
}

/**
 * §13 / R13.1 — the About page body.
 *
 * Kept in MDX rather than in site.config.ts because it is 300 words of prose,
 * not an identity string, and because R21.1 requires publishing content to be
 * possible without editing a component. The word count is enforced by
 * `scripts/validate-content.ts`.
 */
export function getAbout(): { body: string; wordCount: number } {
  if (!fs.existsSync(ABOUT_PATH)) {
    throw new Error(`About content not found: ${ABOUT_PATH}`);
  }

  const { content } = matter(fs.readFileSync(ABOUT_PATH, "utf8"));

  if (content.trim().length === 0) {
    throw new ContentValidationError([
      "content/about.mdx → (root): the file has no body (R13.1)",
    ]);
  }

  return { body: content, wordCount: countWords(content) };
}

/**
 * R13.1 — counts prose, not markup. Comments are guidance for the author,
 * headings are structure, and emphasis markers are punctuation; none of them
 * are words a reader sees.
 *
 * Both comment syntaxes are stripped: MDX expression comments are the only ones
 * that compile, and HTML comments are rejected by `scripts/validate-content.ts`,
 * but the count must not change depending on which one a draft happens to use.
 */
export function countWords(markdown: string): number {
  return markdown
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, " ")
    .replace(/^\s{0,3}#{1,6}\s+.*$/gm, " ")
    .replace(/[*_`>#-]/g, " ")
    .split(/\s+/)
    .filter((token) => /[a-z]/i.test(token)).length;
}
