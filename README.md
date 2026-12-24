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

| Command           | What it does                                                    |
| ----------------- | --------------------------------------------------------------- |
| `pnpm dev`        | Local site with live reload                                     |
| `pnpm build`      | Checks the content, then builds                                 |
| `pnpm validate`   | Checks the content and lists the photos a live build leaves out |
| `pnpm test`       | Unit tests                                                      |
| `pnpm audit:html` | Accessibility and colour contrast, after a build                |
| `pnpm budget`     | JavaScript size limits, after a build                           |
| `pnpm verify`     | All of the above, plus lint and types                           |

## Add or change a project

Each project is one file in `content/work/`. No code changes.

1. Copy an existing `.mdx` file. The file name must match its `slug`.
2. Set `order` for its place on the home page.
3. Say what it is in a few words in `tagline`, and in one sentence in
   `shortDescription`. Then write the `question` that made you curious. It shows
   above the toy.
4. Pick a `toy` (`echo`, `laptop`, `sidewalk`, `sky` or `wallet`). The icon comes
   with it. Or leave it out and put a picture in `public/work/<slug>/` with
   `cover` and `coverAlt`; the icon is then the first letter of the title.
5. Say who it is for in `madeFor` ("For ..."), and what you did in `role`
   ("I ...").
6. List how it works as three to six short `steps`. They show as numbered steps
   where the text says `<Steps />`.
7. Tell the story below the settings, one `##` heading per part. One of them must
   be `## What it gets wrong` or `## What it can’t do yet`.
8. While you are still building it, set `status: "in-progress"`. The first screen
   then lists it under "What I’m doing now".
9. Read every claim, then set `checked: true`. A live build fails until you do.

Pictures of the app can go under `shots`, each with a `caption` and a `src`.

## Change what the site says about you

Your words are in `site.config.ts` (first screen, contact) and
`content/about.mdx` (your story, one part per heading).

Photos go in `public/about/`:

- **You:** a square picture. Point `portrait` in `site.config.ts` at it.
- **Your story:** in `content/about.mdx`, add `src` and `alt` under `photos`, one
  for each part.

A preview shows a space where a photo is missing. The live site leaves it out.

## Pause the site

Set `SITE_MODE=maintenance` in Vercel's Production environment. Every page then
redirects to `/maintenance`, with no rebuild. Remove it to go live again. The
wording is in `site.config.ts`. `bash scripts/check-maintenance.sh` tests both
modes locally.
