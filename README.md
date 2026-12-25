# Personal portfolio

The portfolio of Anandhio Varistama. Every project comes with a small toy to play
with: a sentence read out loud, a laptop to pull apart, a blocked sidewalk, a sky
full of careers and a wallet that can only count.

Built with Next.js, React, TypeScript and Tailwind CSS. The toys are drawn in SVG
and CSS, without an animation library.

The rules for this site are on one page: [`docs/brief.md`](./docs/brief.md).

## Run it

You need Node 22.18 or newer and pnpm.

```bash
pnpm install
pnpm dev
```

## Commands

| Command            | What it does                                                            |
| ------------------ | ----------------------------------------------------------------------- |
| `pnpm dev`         | Local site with live reload                                             |
| `pnpm build`       | Checks the content, then builds                                         |
| `pnpm validate`    | Checks the content and lists what is missing before it can go live      |
| `pnpm photo`       | Makes a photo ready for the site                                        |
| `pnpm test`        | Unit tests                                                              |
| `pnpm analyze`     | Shows what is in the JavaScript                                         |
| `pnpm verify`      | Lint, types, tests, a build, and the next two                           |
| `pnpm audit:html`  | Reads every finished page: links, headings, text alternatives, contrast |
| `pnpm budget`      | Weighs the JavaScript of every page                                     |
| `pnpm layout`      | Opens every page in Chrome at five sizes and measures it                |
| `pnpm check:toys`  | Plays with every toy, on a phone and on a laptop                        |
| `pnpm check:pause` | Tries out pausing the site                                              |

The last five need a build first.

## Where things are

| Place                  | What is there                                         |
| ---------------------- | ----------------------------------------------------- |
| `content/`             | The projects and the story                            |
| `site.config.ts`       | Every other word about the owner                      |
| `src/app/`             | The pages, and in `og/` the pictures for shared links |
| `src/components/toys/` | The five toys                                         |
| `src/lib/`             | Reads and checks the content                          |
| `src/styles/`          | `globals.css` for the pages, `toys.css` for the toys  |
| `scripts/`             | The checks behind the commands above                  |

## Add or change a project

Each project is one file in `content/work/`. No code changes.

1. Copy an existing `.mdx` file. The file name must match its `slug`.
2. Set `order` for its place on the home page.
3. Say what it is in a few words in `tagline`, and in one sentence in
   `shortDescription`. Then write the `question` that made you curious. It shows
   above the toy.
4. Pick a `toy` (`echo`, `laptop`, `sidewalk`, `sky` or `wallet`). The icon comes
   with it. Or leave it out and give it a picture with `cover` and `coverAlt`, 1600
   by 1000 pixels: `pnpm photo <picture> work/<slug>/cover`. The icon is then the
   first letter of the title, and `projectsIntro` in `site.config.ts` can no longer
   say that every project has a mini version.
5. Say who it is for in `madeFor` ("For ..."), and what you did in `role`
   ("I ...").
6. List how it works as three to six short `steps`. They show as numbered steps
   where the text says `<Steps />`.
7. Tell the story below the settings, one `##` heading per part. One of them must
   be `## What it gets wrong` or `## What it can’t do yet`.
8. While you are still building it, set `status: "in-progress"`. The first screen
   then lists it under "What I’m doing now".
9. Read every claim, then set `checked: true`. A live build fails until you do.

Pictures of the app can go under `shots`, each with a `caption` and a `src`. Tall
pictures from a phone are fine too.

## Change what the site says about you

Your words are in `site.config.ts` (first screen, contact) and
`content/about.mdx` (your story, one part per heading).

**Photos.** This makes a photo ready and puts it in `public/about/me.jpg`:

```bash
pnpm photo "C:/Users/you/Downloads/IMG_1234.jpg" me
```

It turns the photo upright, makes it smaller and takes out the place where it was
taken, which phones write into every file. The original stays where it is. Then:

- **You:** point `portrait` in `site.config.ts` at it. Your face goes in the middle
  of a circle.
- **Your story:** in `content/about.mdx`, add `src` and `alt` under `photos`, one
  for each part. Not every part needs one.

A preview shows a space where a photo is missing. The live site leaves it out.
`pnpm build` stops on a photo that would not work online.

## Pause the site

Set `SITE_MODE=maintenance` in Vercel's Production environment. Every page then
redirects to `/maintenance`, with no rebuild. Remove it to go live again. The
wording is in `site.config.ts`.

## Go live

A preview shows everything, also what is not finished. The live site leaves out
mockups, and it only builds when every project is `checked`. `pnpm validate` lists
what is still missing. To try the live rules on your computer:

```bash
LAUNCH_CHECK=1 pnpm build
```

In PowerShell that is `$env:LAUNCH_CHECK = "1"; pnpm build`. Close the window
afterwards, or the setting stays on.

Two things in Vercel for the day itself: remove `SITE_MODE`, and add the address with
`www.` in front under Domains. People type it, and without that they get an error.
