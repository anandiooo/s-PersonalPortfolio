import fs from "node:fs";
import path from "node:path";

import matter from "gray-matter";

import { aboutSchema, workSchema, type WorkFrontmatter } from "./schema.ts";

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
export type { WorkFrontmatter, WorkStatus } from "./schema.ts";

export type WorkEntry = WorkFrontmatter & {
  /** Raw MDX body. Compiled in the route, not here. */
  body: string;
};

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
const ABOUT_PATH = path.join(CONTENT_DIR, "about.mdx");

let workCache: WorkEntry[] | null = null;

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

  // R17.2 — a cover path that does not exist on disk fails the build. Checking
  // it here means a missing image is caught by `pnpm build`, not by a visitor.
  const publicDir = path.join(process.cwd(), "public");
  for (const entry of entries) {
    if (!entry.cover) continue;
    const coverPath = path.join(publicDir, entry.cover.replace(/^\//, ""));
    if (!fs.existsSync(coverPath)) {
      problems.push(
        `${entry.slug}.mdx → cover: "${entry.cover}" does not exist (looked in public/). `,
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

  // Best first: the owner sets `order`.
  entries.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));

  workCache = entries;
  return entries;
}

/** All entries, in their `order`. */
export function getAllWork(): WorkEntry[] {
  return loadWork();
}

/** §24.1 — null rather than a throw, so the route can call `notFound()` (R7.2). */
export function getWorkBySlug(slug: string): WorkEntry | null {
  return loadWork().find((entry) => entry.slug === slug) ?? null;
}

/** R7.1 / R7.2 — drives generateStaticParams, so unknown slugs 404 at build. */
export function getAllSlugs(): string[] {
  return loadWork().map((entry) => entry.slug);
}

export type StoryPhoto = { idea: string; src?: string; alt?: string };
export type StoryPart = { title: string; text: string; photo?: StoryPhoto };

/** The owner's story: one part per `##` heading, one photo per part. */
export function getAbout(): {
  body: string;
  wordCount: number;
  parts: StoryPart[];
} {
  if (!fs.existsSync(ABOUT_PATH)) {
    throw new Error(`About content not found: ${ABOUT_PATH}`);
  }

  const { data, content } = matter(fs.readFileSync(ABOUT_PATH, "utf8"));
  const about = aboutSchema.safeParse(data);
  if (!about.success) {
    throw new ContentValidationError(
      describeIssues("content/about.mdx", about.error.issues),
    );
  }

  const parts = content
    .split(/^## /m)
    .slice(1)
    .map((part, i) => {
      const [title, ...text] = part.trim().split("\n");
      return {
        title: title.trim(),
        text: text.join(" ").trim(),
        photo: about.data.photos[i],
      };
    });

  if (parts.length === 0) {
    throw new ContentValidationError([
      "content/about.mdx → (root): needs at least one `## ` heading",
    ]);
  }

  return { body: content, wordCount: countWords(content), parts };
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
