import { z } from "zod";

/**
 * The rules for everything in `content/`. A typo or an unknown field stops the
 * build.
 *
 * No relative imports here: Next and plain Node (`scripts/`) both load this file.
 */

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

/**
 * The competition a project was built for. `eventNote` explains it to readers who
 * have never heard of it.
 */
const contextSchema = z
  .object({
    event: z.string().nullable(),
    eventNote: z.string().nullable(),
    placement: z.string().nullable(),
  })
  .strict()
  .refine((c) => !(c.event && !c.eventNote), {
    message: "context.event requires context.eventNote",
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

    category: z.string().min(1),
    status: workStatusSchema,

    startDate: yearMonth,
    endDate: yearMonth.nullable(),

    /** What it is, in a few words. Shown under its icon. */
    tagline: z.string().min(1).max(36),

    /** What made the owner curious. Shown above the project's toy. */
    question: z.string().endsWith("?").max(60),

    /** What it does. Shown next to its icon, and in link previews. */
    shortDescription: z.string().min(1).max(120),

    /** What the owner did, as one "I ..." sentence. */
    role: z.string().startsWith("I ").max(110),
    teamSize: z.number().int().positive(),
    /** The same with more detail, on the project's own page. */
    contribution: z.string().min(1),

    /** The competition it was built for. */
    context: contextSchema.optional(),

    /** A project shows its toy, or a cover picture when it has no toy. */
    toy: toySchema.optional(),
    cover: z.string().min(1).optional(),
    coverAlt: z.string().min(1).optional(),

    /** The people it helps, starting with "For". */
    madeFor: z.string().startsWith("For ").max(70),

    /** How it works, in order. Shown where the text says <Steps />. */
    steps: z
      .array(
        z
          .object({
            name: z.string().min(1).max(14),
            text: z.string().min(1).max(80),
          })
          .strict(),
      )
      .min(3)
      .max(6)
      .optional(),
    models: modelsSchema.optional(),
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

export type WorkStatus = z.infer<typeof workStatusSchema>;
export type WorkFrontmatter = z.infer<typeof workSchema>;
export type ToyName = z.infer<typeof toySchema>;
export type Models = z.infer<typeof modelsSchema>;
