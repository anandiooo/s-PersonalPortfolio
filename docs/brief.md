# Site brief

One page of rules for this site. It replaces the retired SRS, which is still in
git history. Requirement IDs such as `R8.11` in older comments refer to that file.

## Goal

After 60 seconds, a recruiter who has never met the owner remembers the person:
their name, their face, and what they did in one project. The owner wants
internships as an AI engineer.

Live by 31 January 2027. Anything unfinished by then is cut.

## What the site contains

1. First screen: the owner's name, with its "hi" highlighted and their photo as
   the dot on the i. It answers the "hi there" splash.
2. Five projects, in this order: echo, AI Enfo, Ngalangin, Jalur Mimpi, Chiro.
   Each one starts with who it is for and highlights what the owner did.
3. What the owner is like to work with, in their own words.
4. Contact.

## Rules

- **The home page is about the owner, not the models.** No model comparison and
  no scores there. Those belong on a project's own page, after the story.
- **The highlighter marks the owner:** the "hi", the "say hi", and the part they
  did. A drawing may use it for its one key shape. Never use it as a text colour.
- **Nothing invented goes live.** Scores come from a repo or a measurement that
  can be repeated.
- **The owner checks every claim.** A project keeps `checked: false` until then,
  and that blocks a live build.
- **Mockups are for previews.** A live build leaves out any picture or voice
  sample that has no real asset yet. `pnpm validate` lists them.
- **Credit follows the work.** Say what the owner did and what teammates did. Name
  teammates only if they agreed.
- **Every project shows what it gets wrong.**

## Decided by the owner, do not change

- The page is about them, not about AI models.
- The "hi there" splash stays.
- Text and image copying stays blocked.
- No CV and no internship line. GitHub and LinkedIn carry that job.

## Engineering

- No personal text in `src/components/`; it lives in `site.config.ts` or `content/`.
- Server components by default.
- Publishing or editing a project never needs a `.tsx` change.
- Contact is `mailto:` only. No form.
- `output: "export"` stays off (see `next.config.ts`).
- No new dependency without asking first.
