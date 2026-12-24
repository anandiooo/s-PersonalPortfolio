@AGENTS.md

# Project instructions

Read [`docs/brief.md`](./docs/brief.md) before changing anything. It is one page
and it is the source of truth.

## Constraints that are easy to violate by accident

- **Never publish an invented score, claim or picture.** Mockups are allowed on
  previews only; a live build hides them (`src/lib/mock.ts`).
- **Do not set `checked: true` yourself.** Only the owner confirms a project.
- **No personal strings in `src/components/`.** Use `site.config.ts` or `content/`.
- **Server components by default.** Flag any new client component.
- **Splash, copy blocking, no CV, no internship line:** the owner decided these.
- **`output: 'export'` must not be enabled.** The reason is in `next.config.ts`.
- **Publishing a project must never require touching a `.tsx` file.**
- **No contact form.** `mailto:` only.
- Don't add a dependency without flagging it first.

## Commands

`pnpm dev` · `pnpm build` · `pnpm lint` · `pnpm typecheck` · `pnpm format` ·
`pnpm analyze` (bundle gate, R27.5)

## Commits

Small, reviewable units aligned to a milestone's sub-parts — not one commit per
milestone. Conventional commit prefixes: `feat:`, `fix:`, `content:`, `chore:`.
