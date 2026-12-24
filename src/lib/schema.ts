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
export const workTypeSchema = z.enum(["project", "competition", "activity"]);

export const workStatusSchema = z.enum(["in-progress", "shipped", "archived"]);

/** The playable versions in `src/components/toys/`. */
export const toySchema = z.enum([
  "echo",
  "laptop",
  "sidewalk",
  "sky",
  "wallet",
]);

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

/** The models that were tried. `values` line up with `measures`; null = not measured. */
const modelsSchema = z
  .object({
    question: z.string().min(1),
    test: z.string().min(1),
    samples: z.boolean().default(false),
    measures: z
      .array(
        z
          .object({
            label: z.string().min(1),
            unit: z.string().default(""),
            better: z.enum(["higher", "lower"]),
            max: z.number().positive(),
          })
          .strict(),
      )
      .min(1),
    options: z
      .array(
        z
          .object({
            name: z.string().min(1),
            by: z.string().min(1),
            picked: z.boolean().default(false),
            mock: z.boolean().default(false),
            values: z.array(z.number().nullable()),
            note: z.string().min(1),
            sample: z.string().optional(),
          })
          .strict(),
      )
      .min(1),
  })
  .strict()
  .refine((m) => m.options.filter((o) => o.picked).length === 1, {
    message: "exactly one model must be marked picked",
    path: ["options"],
  })
  .refine(
    (m) => m.options.every((o) => o.values.length === m.measures.length),
    {
      message: "every model needs one value per measure (null = not measured)",
      path: ["options"],
    },
  )
  .refine(
    (m) => m.options.every((o) => !o.mock || o.values.every((v) => v === null)),
    {
      message: "a mock model cannot carry a score",
      path: ["options"],
    },
  );

export const workSchema = z
  .object({
    title: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9-]+$/, "slug must be lowercase kebab-case"),

    /** Position on the home page, 1 first. */
    order: z.number().int().positive(),
    /** True once the owner has checked every claim. False blocks a live build. */
    checked: z.boolean(),

    type: workTypeSchema,
    category: z.string().min(1),
    status: workStatusSchema,

    startDate: yearMonth,
    endDate: yearMonth.nullable(),

    /** What it is, in a few words. Shown under its icon. */
    tagline: z.string().min(1).max(36),

    /** What made the owner curious. Shown above the project's toy. */
    question: z.string().endsWith("?").max(60),

    // R17.3 — keeps cards to one line.
    shortDescription: z.string().min(1).max(120),

    // §34 — role and contribution are the evidence the whole site exists to show.
    /** What the owner did, as one "I ..." sentence. */
    role: z.string().startsWith("I ").max(110),
    teamSize: z.number().int().positive(),
    contribution: z.string().min(1),

    outcome: z.string().optional(),
    metrics: z.array(metricSchema).optional(),

    context: contextSchema.optional(),

    retrospective: z.string().optional(),

    /** A project shows its toy, or a cover picture when it has no toy. */
    toy: toySchema.optional(),
    cover: z.string().min(1).optional(),
    // R11.6 — a cover without alt text is a build failure, not a warning.
    coverAlt: z.string().min(1).optional(),

    /** The people it helps, starting with "For". */
    madeFor: z.string().startsWith("For ").max(70),
    models: modelsSchema.optional(),
    /** What it gets wrong. */
    limits: z.array(z.string().min(1)).optional(),
    /** Pictures of the app running. */
    shots: z
      .array(
        z
          .object({ caption: z.string().min(1), src: z.string().min(1) })
          .strict(),
      )
      .optional(),

    technologies: z.array(z.string()).min(1),

    links: linksSchema,
  })
  .strict()
  .refine((work) => work.toy || (work.cover && work.coverAlt), {
    message: "a project needs a toy, or a cover with coverAlt",
    path: ["cover"],
  });

/** Frontmatter of `content/about.mdx`: one photo per part of the story. */
export const aboutSchema = z
  .object({
    photos: z.array(
      z
        .object({
          /** What the photo should show. Previews only. */
          idea: z.string().min(1),
          src: z.string().min(1).optional(),
          alt: z.string().min(1).optional(),
        })
        .strict()
        .refine((photo) => !photo.src || photo.alt, {
          message: "a photo needs alt text",
          path: ["alt"],
        }),
    ),
  })
  .strict();

export type WorkType = z.infer<typeof workTypeSchema>;
export type WorkStatus = z.infer<typeof workStatusSchema>;
export type WorkFrontmatter = z.infer<typeof workSchema>;
export type ToyName = z.infer<typeof toySchema>;
export type Models = z.infer<typeof modelsSchema>;
