import fs from "node:fs";
import path from "node:path";

import matter from "gray-matter";

import { pictureProblem } from "./pictures.ts";
import { aboutSchema, workSchema, type WorkFrontmatter } from "./schema.ts";

/**
 * Reads `content/` while the site is built, checks it against `schema.ts` and
 * keeps the result. A mistake stops the build and names the file. Never import
 * this in a client component.
 */
export type { WorkFrontmatter, WorkStatus } from "./schema.ts";

export type WorkEntry = WorkFrontmatter & {
  /** Raw MDX body. Compiled in the route, not here. */
  body: string;
};

/** Lists every mistake at once: the file, the field and what is wrong. */
export class ContentValidationError extends Error {
  // Written out in full: plain Node runs this file too (scripts/), and it
  // can't read the short form.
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

/** A wrong picture stops the build, so no visitor finds it. */
function describePictures(
  file: string,
  pictures: readonly (readonly [field: string, src: string | undefined])[],
): string[] {
  return pictures.flatMap(([field, src]) => {
    const problem = src && pictureProblem(src);
    return problem ? [`${file} → ${field}: ${problem}`] : [];
  });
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

    // The file name is the address.
    const expectedSlug = file.replace(/\.mdx$/, "");
    if (parsed.data.slug !== expectedSlug) {
      problems.push(
        `${file} → slug: frontmatter says "${parsed.data.slug}" but the filename says "${expectedSlug}"`,
      );
    }

    entries.push({ ...parsed.data, body: content });
  }

  // Two projects can't share an address.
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

  for (const { slug, cover, shots = [] } of entries)
    problems.push(
      ...describePictures(`${slug}.mdx`, [
        ["cover", cover],
        ...shots.map(({ src }, i) => [`shots.${i}.src`, src] as const),
      ]),
    );

  if (problems.length > 0) throw new ContentValidationError(problems);

  // Projects live at the root, so they can't take the address of a real page.
  const RESERVED = new Set([
    "work",
    "projects",
    "about",
    "contact",
    "photography",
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
          `${slug}.mdx → slug: "${slug}" is the address of another page`,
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

/** Null when there is no such project, so the page can answer with a 404. */
export function getWorkBySlug(slug: string): WorkEntry | null {
  return loadWork().find((entry) => entry.slug === slug) ?? null;
}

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
  const pictures = describePictures(
    "content/about.mdx",
    about.data.photos.map(({ src }, i) => [`photos.${i}.src`, src]),
  );
  if (pictures.length > 0) throw new ContentValidationError(pictures);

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

/** Counts what a reader reads: no headings, comments or markup. */
export function countWords(markdown: string): number {
  return markdown
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, " ")
    .replace(/^\s{0,3}#{1,6}\s+.*$/gm, " ")
    .replace(/[*_`>#-]/g, " ")
    .split(/\s+/)
    .filter((token) => /[a-z]/i.test(token)).length;
}
