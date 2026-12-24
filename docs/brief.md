# Site brief

One page of rules for this site. It replaces the retired SRS, which is still in
git history. Requirement IDs such as `R8.11` in older comments refer to that file.

## Goal

After 60 seconds, a recruiter who has never met the owner knows what they can
build, and a bit of how they got there. The owner wants internships as an AI
engineer.

Live by 31 January 2027. Anything unfinished by then is cut.

## The idea

Calm like Apple, with one playful thing like Bruno Simon's site: every project is
a question the owner got curious about, with a small toy that lets you play with
the answer.

| Project     | Question                                   | Toy                                           |
| ----------- | ------------------------------------------ | --------------------------------------------- |
| echo        | What if you only had to record once?       | Type a sentence, hear it, watch it light up   |
| AI Enfo     | What’s inside a dead laptop?               | Pull a laptop apart and turn it around        |
| Ngalangin   | Can you still walk on this sidewalk?       | Drag bikes away until nobody walks in traffic |
| Jalur Mimpi | What does your dream job really need?      | Pick something you like, stars become a path  |
| Chiro       | What if an assistant never made things up? | Fill a wallet, ask, and the answer is counted |

## What the site contains

1. First screen: name, one line, photo, with the five things around it.
2. The five toys, best first. Each one says what the owner did.
3. How the owner got here, in four short parts with a photo each.
4. Contact.

## Rules

- **The home page is about the owner, not the models.** No model comparison and
  no scores there. Those belong on a project's own page, after the story.
- **The page stays quiet.** White, one ink, one grey. Colour belongs to the toys
  and stays inside them.
- **A toy says when it is not the real app.** The voice is the browser's, the
  career paths are four fixed examples.
- **Nothing invented goes live.** Scores come from a repo or a measurement that
  can be repeated.
- **The owner checks every claim.** A project keeps `checked: false` until then,
  and that blocks a live build.
- **Photo spaces are for previews.** A live build leaves out every photo that is
  not there yet. `pnpm validate` lists them.
- **Credit follows the work.** Say what the owner did and what teammates did. Name
  teammates only if they agreed.
- **Every project shows what it gets wrong.**

## Decided by the owner, do not change

- The page is about them, not about AI models.
- No giant name, no yellow, no highlighter: that version was too loud. The quiet
  one before it was boring.
- The "hi there" splash stays.
- Text and image copying stays blocked.
- No CV and no internship line. GitHub and LinkedIn carry that job.
- No app screenshots for now: the toy and a link to the code are enough.

## Engineering

- No personal text in `src/components/`; it lives in `site.config.ts` or `content/`.
- Server components by default. The toys, the header and the scroll reveal are the
  client components.
- Publishing or editing a project never needs a `.tsx` change. A project without a
  toy uses a `cover` picture.
- Contact is `mailto:` only. No form.
- `output: "export"` stays off (see `next.config.ts`).
- No new dependency without asking first.
