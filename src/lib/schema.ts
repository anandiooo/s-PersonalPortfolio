import { z } from "zod";

/**
 * Content schemas — SRS §17, Appendix C.
 *
 * This file deliberately has **no relative imports**. It is loaded from two
 * places: `src/lib/content.ts` (bundled by Next) and `scripts/validate-content.ts`
 * (run directly by Node's TypeScript support). Keeping it dependency-free means
 * both can resolve it without a path-alias or extension-resolution shim.
 *
 * R17.4 — schemas are strict: an unknown frontmatter key fails the build, which
 * is what catches typos before they silently do nothing.
 */

/** §16.1 — one work type. The old project/experience split is a field, not a folder. */
export const workTypeSchema = z.enum([
  "project",
  "competition",
  "activity",
]);

export const workStatusSchema = z.enum(["in-progress", "shipped", "archived"]);

/** YYYY-MM */
const yearMonth = z.string().regex(/^\d{4}-\d{2}$/, "expected YYYY-MM");

const metricSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
  /** v4.5 — optional baseline, rendered "from X" above the value (framing). */
  from: z.string().min(1).optional(),
  /** v4.5 — optional one-line "so what" under the number (annotation). */
  note: z.string().min(1).optional(),
});

/**
 * §16.2 — competitions never get their own entry; they attach to the build.
 * R16.1 / R17.2 — if `event` is set, `eventNote` is mandatory: without it the
 * credential is invisible to a reader who has never heard of GEMASTIK.
 */
const contextSchema = z
  .object({
    event: z.string().nullable(),
    eventNote: z.string().nullable(),
    placement: z.string().nullable(),
    duration: z.string().nullable(),
  })
  .strict()
  .refine((c) => !(c.event && !c.eventNote), {
    message: "context.event requires context.eventNote (R16.1)",
    path: ["eventNote"],
  });

const linksSchema = z
  .object({
    live: z.string().optional(),
    github: z.string().optional(),
    demo: z.string().optional(),
    figma: z.string().optional(),
    paper: z.string().optional(),
  })
  .strict();

export const workSchema = z
  .object({
    title: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9-]+$/, "slug must be lowercase kebab-case"),

    type: workTypeSchema,
    category: z.string().min(1),
    status: workStatusSchema,

    startDate: yearMonth,
    endDate: yearMonth.nullable(),

    // R17.3 — keeps cards to one line.
    shortDescription: z.string().min(1).max(120),

    // §34 — role and contribution are the evidence the whole site exists to show.
    role: z.string().min(1),
    teamSize: z.number().int().positive(),
    contribution: z.string().min(1),

    outcome: z.string().optional(),
    metrics: z.array(metricSchema).optional(),

    context: contextSchema.optional(),

    retrospective: z.string().optional(),

    // v3.8 — `priority` retired with R9.5's amendment. The preview is the three
    // newest, so there is no pin left to set. Removing the field rather than
    // leaving it ignored is deliberate: `.strict()` would have kept validating a
    // value nothing reads, which is a trap for whoever writes the next entry.
    // (`photoSchema` below still has a `priority` — that one is `next/image`'s
    // eager-load flag and is a different field that happens to share the name.)

    cover: z.string().min(1),
    // R11.6 — a cover without alt text is a build failure, not a warning.
    coverAlt: z.string().min(1),

    technologies: z.array(z.string()).min(1),

    links: linksSchema,
  })
  .strict();

/** §17.3 — one object per photograph in gallery.json. */
export const photoSchema = z
  .object({
    src: z.string().min(1),
    alt: z.string().min(1),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    // R12.9 — location and year only. No EXIF, no gear, no captions.
    location: z.string().min(1),
    year: z.number().int(),
    priority: z.number().int().min(1).optional(),
  })
  .strict();

export const gallerySchema = z.array(photoSchema);

export type WorkType = z.infer<typeof workTypeSchema>;
export type WorkStatus = z.infer<typeof workStatusSchema>;
export type WorkFrontmatter = z.infer<typeof workSchema>;
export type Photo = z.infer<typeof photoSchema>;
