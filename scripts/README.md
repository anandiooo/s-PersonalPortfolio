# Build scripts

Every script here is dependency-free, so none of them widens the dependency
surface the SRS §22 stack defines. All but one run on Node's built-ins;
`check-maintenance.sh` is a shell script because it is the only gate that needs a
listening port and a second process.

## Gates

- `validate-content.ts` — content checks that Zod cannot express (§17.2): unique
  slugs, covers present on disk, About word count (R13.1), body sections ≤ 6
  (R11.5), and no HTML comment in MDX. Runs before `next build` via `pnpm
validate`, so a broken entry never reaches the compiler. It also prints the
  three entries §9.3's preview selected, in order — the only place the selection
  is visible without building the site. (v3.5: the `priority` rule became a cap
  rather than an exact count. v3.8: the field is gone entirely, so there is no
  rule left to check — the preview is `loadWork().slice(0, 3)` and the printed
  order is the archive's own head.)
- **Launch gate** (in `validate-content.ts`, checks in `src/lib/launch.ts`):
  preview copy (`MOCK DATA`), placeholder covers, the placeholder portrait and
  an `example.com` `site.url` are warnings on every build except a Vercel
  production deploy (`VERCEL_ENV=production`), where they fail it. Run the
  production gate locally with `$env:LAUNCH_CHECK="1"; pnpm validate`
  (PowerShell) or `LAUNCH_CHECK=1 pnpm validate`.
- `audit-html.mjs` — asserts the mechanical half of the §37 launch checklist
  against the prerendered HTML: header/footer on the content routes and their
  absence on `/maintenance` and the 404 (R8.1, R8.9, as qualified in
  `docs/status.md` D9), skip
  link is the _first_ focusable element (R29.7), one `h1` and no skipped heading
  levels (R29.2), alt text and explicit dimensions on every image (R29.5, R11.6),
  photography containment (R12.1–R12.3), `noopener noreferrer` (R32.3), no
  third-party script (R32.1), per-route metadata (R31.1), JSON-LD `Person`
  (R31.4), no lightbox dialog in the first paint (R12.12), the photographs not
  runtime-optimized and lazy (R20.6, R20.8), the shape of §9.3's work section and
  §10's archive (§9.1, §9.3, §9.4), and sitemap/robots contents (R31.3). Needs a
  build.

  **v3.8 rewrote the §9.3/§9.4 block**, because the archive is no longer on `/`:
  it slices the markup between `id="work"` and `id="trajectory"` and asserts three
  preview entries, a "View all work" link to `/work`, and — the inverted check —
  that the archive does **not** render on `/`. The archive's own completeness
  ("every project linked from `/` is in the list", "the filter controls are
  present") moved to a new `/work` block in `ROUTES`, which reads `work.html`.
  `/work` is in the sitemap expectations too.

  The v3.6 assertion this block used to carry — the archive marks _exactly_ the
  previewed six — is retired with `data-archive-preview`. It was the check that
  failed if the marker landed on the wrong entries; there is no marker, because
  there is no second copy of the preview for one to distinguish. Reading the
  markup with `<script>` elements stripped and splitting on `data-archive-item`
  is still how the `/work` block counts its fifteen, for the same reason: the
  R10.4 prefilter's own source names that attribute, so a raw scan reads
  seventeen items where there are fifteen.

- `check-prefilter.mjs` — executes the inline R10.4 prefilter from the _built_
  `/work` HTML against stubs, including a hostile `?type=` value, and checks it is
  ordered before the list it hides. **v3.8 reduced this to its one job.** The
  disclosure clause v3.5 added and the section-marking clause v3.6 added are gone
  with the `<details>` and with `data-filtered`, so the sandbox lost
  `getElementById`, `location.hash` and the `closest` walk — what is left is five
  filter cases plus the hostile value, all against `work.html`. See
  `src/components/work/ArchivePrefilter.tsx`.
- `check-contrast.mjs` — computes WCAG ratios for every permitted §26.1 colour
  pair straight out of `globals.css` (R29.1). §37 lists contrast as a manual
  check, but it is a pure function of six hex values, so it is checked exactly and
  re-checked on every run. Warns when a pair passes with under 15% headroom —
  `text-muted` on `bg` is 4.63:1 against a 4.5 threshold.
- `budget.mjs` — per-route gzipped JS against §30.1, plus the R27.5 dependency
  ban. Measures the emitted HTML rather than a manifest, excludes the `noModule`
  legacy bundle (§30.2 scopes the budget to evergreen browsers), and reports the
  framework floor measured from `_global-error` so the figure separates "Next
  costs this" from "we cost this". `/work` returns to the table in v3.8, which is
  the row v3.0 deleted when the route was retired. `--verbose` lists chunks. Needs
  a build.
- `check-maintenance.sh` — the `SITE_MODE` pause (v3.4), in both directions. Not
  a Node script like the rest: it starts `next start` twice on port 3111, waits
  for the port, and prints the status and `Location` for every route in the
  matrix plus the exclusions that must keep serving while paused. It is the only
  gate that needs a listening socket, which is why it is a shell script and why
  it is not wired into `pnpm verify`. Needs a build.
- `shoot.mjs` + `measure.mjs` — geometry that no HTML check can see: R28.8
  (horizontal overflow), R9.1/R28.1 (the hero above the fold at 375×667) and
  R28.7 (44×44 targets). `shoot` rebases a built page onto `file://` and inlines
  its stylesheet; `measure` drives headless Chrome over the DevTools Protocol and
  reports exact pixels, naming the element that overflows. Run via `pnpm layout`.
  Both scripts know four routes: `/`, `/work`, `/work/chiro` and `/404` — v3.8
  added `/work` to each, and it is the widest thing the site renders (a 1200px
  card in the archive dialog), so it is the route most likely to trip R28.8 at
  375px.

  **v3.8 deleted the motion probe.** v3.7's R27.1/R27.4 sampler, the
  `<details>`-aware scroll, the `home#archive` fragment and the `run()` helper
  are all gone with the collapse they measured, and R27.8 retires with them
  (§27). `measure` is back to geometry alone.

  **`measure` reads `.shots/`; it does not rebuild it.** A bare `measure.mjs`
  run after a source change photographs the _previous_ build and reports on it
  without complaint — v3.6 hit exactly that, and the run showed all fifteen
  archive tiles where the change should have left nine. The `pnpm layout` scripts
  run `shoot` first, which is why they are the entry points; reach for `measure`
  alone only to re-measure a page that has not been rebuilt.

  Two environment findings are baked in. Chrome here cannot reach the loopback
  interface, so a running server is not usable — hence the `file://` rebase. And
  `--window-size` does not affect the layout viewport at all (it stays 500×516),
  so `--screenshot=…375,667` yields a 375px _crop of a 500px-wide layout_, which
  looks exactly like an overflow bug and is not one. Only
  `Emulation.setDeviceMetricsOverride` sets a real viewport, which is why this
  uses CDP — over Node 24's built-in `WebSocket`, so it adds no dependency.

`pnpm audit:html` runs `audit-html.mjs`, `check-prefilter.mjs` and
`check-contrast.mjs` in that order; `pnpm verify` runs everything ahead of it and
`pnpm budget`. The name is `audit:html`, not `audit`, because `pnpm audit` is a
built-in pnpm command (the dependency vulnerability scan) and silently shadows a
script of that name — it ran instead, reported "no known vulnerabilities", and
the HTML audit never executed.

`bash scripts/check-maintenance.sh` is deliberately outside both, and outside
`package.json` entirely: it is the one gate that starts a server, and a gate that
has to bind a port should not be something a routine `pnpm verify` does.

## Generators

- `make-placeholders.mjs` — writes any missing placeholder asset (covers,
  portrait, gallery, `content/photography/blur.json`). Never
  overwrites; `--force` regenerates. `pnpm dev` runs it, `pnpm build` deliberately
  does not, so a missing cover still fails the build (R17.2).
- `analyze.mjs` — build with `@next/bundle-analyzer` (`pnpm analyze`).

## Not implemented

- `optimize-images.ts` (§20.3, `pnpm images`) — needs an encoder dependency that
  §22 does not name. See the note in the root README.
