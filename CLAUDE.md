@AGENTS.md

# Project instructions

Read [`portfolio-srs-v2.0.md`](./docs/portfolio-srs-v2.0.md) in full before changing
anything. It is the source of truth. [`agent/brief1.md`](./agent/brief1.md)
describes how to execute it — if the two ever conflict, the SRS wins.

Treat every `R#.#` and `E#` ID in the SRS as a literal acceptance test. Before
calling a piece of work done, check it against the IDs that apply.

## Constraints that are easy to violate by accident

- **No personal strings in `src/components/`** (R23.1). Everything identity-related
  comes from `site.config.ts`.
- **Server components by default.** A component becomes a client component only
  if it needs state, effects, or a browser API — and it counts against the
  client-JS budget in §25 / R25.1. Flag any addition.
- **Photography containment** (§12.1) is a correctness requirement, not styling:
  no photograph above the fold on `/`, and no photograph at all on `/`, `/work`,
  or `/work/[slug]` except the About portrait.
- **`output: 'export'` must not be enabled** — see the rationale in
  `next.config.ts`. It would break R7.3/R36.4 and R20.3.
- **Publishing an entry must never require touching a `.tsx` file** (R21.1).
- **No contact form.** `mailto:` only (R8.11).
- Don't add a dependency that isn't named in SRS §22 without flagging it first.

## Commands

`pnpm dev` · `pnpm build` · `pnpm lint` · `pnpm typecheck` · `pnpm format` ·
`pnpm analyze` (bundle gate, R27.5)

## Commits

Small, reviewable units aligned to a milestone's sub-parts — not one commit per
milestone. Conventional commit prefixes: `feat:`, `fix:`, `content:`, `chore:`.
