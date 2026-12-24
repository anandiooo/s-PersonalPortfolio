# Personal portfolio

Anandhio Varistama's portfolio. Next.js, TypeScript and Tailwind CSS, with projects
written in MDX.

The rules for this site are on one page: [`docs/brief.md`](./docs/brief.md).

## Run it

You need Node 22.18 or newer and pnpm.

```bash
pnpm install
pnpm dev
```

## Commands

| Command           | What it does                                                     |
| ----------------- | ---------------------------------------------------------------- |
| `pnpm dev`        | Local site with live reload                                      |
| `pnpm build`      | Checks the content, then builds                                  |
| `pnpm validate`   | Checks the content and lists the mockups a live build leaves out |
| `pnpm test`       | Unit tests                                                       |
| `pnpm audit:html` | Accessibility and colour contrast, after a build                 |
| `pnpm budget`     | JavaScript size limits, after a build                            |
| `pnpm verify`     | All of the above, plus lint and types                            |

## Add or change a project

Each project is one file in `content/work/`. No code changes.

1. Copy an existing `.mdx` file. The file name must match its `slug`.
2. Set `order` for its place on the home page.
3. Put its cover in `public/work/<slug>/`. An SVG cover can use the page colours,
   such as `var(--accent)`.
4. Say who it is for in `madeFor` ("For ..."), and what you did in `role`
   ("I ..."). The home page highlights `role`.
5. Read every claim, then set `checked: true`. A live build fails until you do.

Pictures of the app go under `shots`. A shot without a `src` shows as a mockup on
previews and is left out of the live site.

## Change what the site says about you

Your words are in `site.config.ts` (first screen, strengths, contact) and
`content/about.mdx`. For your photo, put a square picture in `public/about/` and
point `portrait` in `site.config.ts` at it. It becomes the dot on the i.

## Pause the site

Set `SITE_MODE=maintenance` in Vercel's Production environment. Every page then
redirects to `/maintenance`, with no rebuild. Remove it to go live again. The
wording is in `site.config.ts`. `bash scripts/check-maintenance.sh` tests both
modes locally.
