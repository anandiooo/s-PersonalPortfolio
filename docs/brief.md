# Site brief

One page of rules for this site. It replaces the retired SRS, which is still in
git history. Requirement IDs such as `R8.11` in older comments refer to that file.

## Goal

After 60 seconds, a recruiter who has never met the owner can say what they do
and name one project. The owner wants internships as an AI engineer: someone who
finds the right model and builds it into a real app.

Live by 31 January 2027. Anything unfinished by then is cut.

## What the site contains

1. First screen: the one-line promise, and "Pick the model" as proof.
2. Five projects, in this order: echo, AI Enfo, Ngalangin, Jalur Mimpi, Chiro.
3. A short About with one real portrait.
4. Contact.

## Rules

- **Nothing invented goes live.** Scores come from a repo or a measurement that
  can be repeated. A model that was not measured says so.
- **The owner checks every claim.** A project keeps `checked: false` until then,
  and that blocks a live build.
- **Mockups are for previews.** A live build leaves out any picture, voice sample
  or model that has no real asset yet. `pnpm validate` lists them.
- **Credit follows the work.** Say what the owner did and what teammates did. Name
  teammates only if they agreed.
- **The accent colour marks one thing:** what was picked.
- **Every project shows what it gets wrong.**

## Decided by the owner, do not change

- The "hi there" splash stays.
- Text and image copying stays blocked.
- No CV and no internship line. GitHub and LinkedIn carry that job.

## Engineering

- No personal text in `src/components/`; it lives in `site.config.ts` or `content/`.
- Server components by default. The model picker is native radio buttons and CSS.
- Publishing or editing a project never needs a `.tsx` change.
- Contact is `mailto:` only. No form.
- `output: "export"` stays off (see `next.config.ts`).
- No new dependency without asking first.
