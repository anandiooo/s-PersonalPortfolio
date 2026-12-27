# Site brief

One page of rules for this site.

## Goal

After 60 seconds, a recruiter who has never met the owner knows who they are,
what they do and what they can build, and a bit of how they got there. The owner
wants internships as an AI engineer.

Live by 31 January 2027. Anything unfinished by then is cut.

## The idea

Calm like Apple, with one playful thing like Bruno Simon's site. Each project is
shown like an app: an icon, a name and what it does. Under that is a question the
owner got curious about, with a small toy that lets you play with the answer.

| Project     | Question                                   | Toy                                           |
| ----------- | ------------------------------------------ | --------------------------------------------- |
| echo        | What if you only had to record once?       | Type a sentence, hear it, watch it light up   |
| AI Enfo     | What’s inside a dead laptop?               | Pull a laptop apart and turn it around        |
| Ngalangin   | Can you still walk on this sidewalk?       | Drag bikes away until nobody walks in traffic |
| Jalur Mimpi | What does your dream job really need?      | Pick something you like, stars become a path  |
| Chiro       | What if an assistant never made things up? | Fill a wallet and ask: it counts, or says no  |

## What the site contains

1. First screen: "I'm Anandhio Varistama" as big as the page, with their photo as
   the dot on the i. Then one line and three answers: who I am, what I do, what
   I'm doing now.
2. My projects: all of them in a row of icons, then one by one, best first. Each
   has what it is, the owner's part, team, date, tools, links and its toy.
3. About me: how the owner got here, in four short parts with a photo each.
4. Contact.

Each project also has its own page. It opens like the project on the home page, then
tells the owner's part, the problem, how it works in numbered steps, and what it gets
wrong.

Printed, or saved as a PDF, a page becomes a short document: the words and every
address written out, without the toys.

"What I'm doing now" is made from the projects marked `in-progress`, so it stays
true when a project ends.

## Rules

- **The home page is about the owner, not the models.** No model comparison and
  no scores there. Those belong on a project's own page, after the story.
- **The page stays quiet.** White, one ink, one grey. Colour belongs to the toys
  and the project icons, and stays inside them. Every toy fills the window from
  side to side.
- **Say it plainly first.** A heading names the thing ("My projects", "echo").
  The playful question comes after.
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
- **Every project shows what it gets wrong**, or what it can't do yet. The build
  fails without it.

## Decided by the owner, do not change

- The page is about them, not about AI models.
- The big "I'm Anandhio Varistama" stays, without a highlight. Yellow was too
  loud. A page with nothing playful was boring.
- The "hi there" splash stays.
- Text and image copying stays blocked. Only the email address has a copy button.
- No CV and no internship line. GitHub and LinkedIn carry that job.
- No app screenshots for now: the toy and a link to the code are enough.

## Engineering

- No personal text in `src/components/`; it lives in `site.config.ts` or `content/`.
- Server components by default. The toys, the guard that keeps a broken toy to
  itself, the header, the button that copies the email address and `PageEffects`
  (scrolling, entrances, copy blocking) are the client components.
- Publishing or editing a project never needs a `.tsx` change. A project without a
  toy uses a `cover` picture.
- Contact is `mailto:` only. No form.
- It works from Safari 15.4 and Chrome 109 on (`browserslist` in `package.json`):
  the last ones for an iPhone from 2015 and an office PC with Windows 7.
- `output: "export"` stays off (see `next.config.ts`).
- No new dependency without asking first.
