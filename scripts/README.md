# Build scripts

Every script here is dependency-free, so none of them widens the dependency
surface the SRS §22 stack defines. All but one run on Node's built-ins;
`check-maintenance.sh` is a shell script because it is the only gate that needs a
listening port and a second process.

## Gates

- `validate-content.ts` — content checks that Zod cannot express (§17.2): unique
  slugs, at most three `priority` entries and no two claiming the same slot,
  covers present on disk, About word count (R13.1), body sections ≤ 6 (R11.5),
  and no HTML comment in MDX. Runs before `next build` via `pnpm validate`, so a
  broken entry never reaches the compiler. It also prints the six entries §9.3's
  preview selected, in order — the only place the selection algorithm's output is
  visible without building the site. (v3.5: the `priority` rule is a cap, not an
  exact count; the preview is derived, so there is no longer a count to satisfy.)
- `audit-html.mjs` — asserts the mechanical half of the §37 launch checklist
  against the prerendered HTML: header/footer on the content routes and their
  absence on `/maintenance` and the 404 (R8.1, R8.9, as qualified in
  `docs/status.md` D9), skip
  link is the _first_ focusable element (R29.7), one `h1` and no skipped heading
  levels (R29.2), alt text and explicit dimensions on every image (R29.5, R11.6),
  photography containment (R12.1–R12.3), `noopener noreferrer` (R32.3), no
  third-party script (R32.1), per-route metadata (R31.1), JSON-LD `Person`
  (R31.4), no lightbox dialog in the first paint (R12.12), the photographs not
  runtime-optimized and lazy (R20.6, R20.8), one work section whose six-entry
  preview every archive entry also carries (§9.1, §9.3, §9.4), and
  sitemap/robots contents (R31.3). Needs a build.

  v3.6 added a third §9.3 assertion: the archive marks _exactly_ the previewed
  six. It is the check that fails if `data-archive-preview` lands on the wrong
  entries — a project the preview never showed would then be hidden while nothing
  is filtered. Like the two counts beside it, it reads the markup with its
  `<script>` elements stripped and splits each item on `data-archive-item`: the
  R10.4 prefilter's own source names that attribute, so a raw scan of `/` reads
  seventeen items where there are fifteen.

- `check-prefilter.mjs` — executes the inline R10.4 prefilter from the _built_
  `/` HTML against stubs, including a hostile `?type=` value, and checks it is
  ordered before the list it hides. v3.5 added the script's second job to the
  cases: it also opens §9.3's archive disclosure on a filter or on `#archive`, so
  the sandbox carries `getElementById` and `location.hash` and every case asserts
  whether the disclosure was opened. v3.6 added the third: the script also marks
  the work section as filtered, which is what `globals.css` switches the two views
  on, so the sandbox carries the `closest` walk up to the section and every case
  asserts the marker was set exactly when a filter was present. See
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
  costs this" from "we cost this". `--verbose` lists chunks. Needs a build.
- `check-maintenance.sh` — the `SITE_MODE` pause (v3.4), in both directions. Not
  a Node script like the rest: it starts `next start` twice on port 3111, waits
  for the port, and prints the status and `Location` for every route in the
  matrix plus the exclusions that must keep serving while paused. It is the only
  gate that needs a listening socket, which is why it is a shell script and why
  it is not wired into `pnpm verify`. Needs a build.
- `shoot.mjs` + `measure.mjs` — geometry that no HTML check can see: R28.8
  (horizontal overflow), R9.1/R28.1 (the hero above the fold at 375×667) and
  R28.7 (44×44 targets), plus, since v3.7, two _motion_ claims: R27.1 (the work
  preview interpolates as it collapses rather than snapping) and R27.4 (under
  `prefers-reduced-motion: reduce` it is already collapsed at 20ms). `shoot`
  rebases a built page onto `file://` and inlines its stylesheet; `measure`
  drives headless Chrome over the DevTools Protocol and reports exact pixels,
  naming the element that overflows. Run via `pnpm layout`.
  `measure` also accepts a `home#archive`-style fragment, so a section further
  down the page can be measured without a second route to land on. Since v3.5
  `#archive` is a `<details>`, and the harness opens it before scrolling — it
  scrolls by id rather than by setting `location.hash`, so the prefilter's own
  `#archive` clause never fires here and the fragment would otherwise capture a
  collapsed summary row instead of the grid. `home#archive` is part of both
  `pnpm layout` scripts now; it is the only fragment this harness knows about.

  **The motion check exists because a jump and a transition look identical in a
  screenshot.** On a `<details>` anchor, `measure` closes the disclosure, opens
  it, and samples the preview's height every 20ms across the 240ms the collapse
  is specified to take, then once more past the end. A sample strictly between
  the start height and zero is what "it interpolated" means, and it is precisely
  what failed for v3.7's first implementation: `height: auto → 0` needs
  `interpolate-size: allow-keywords`, and this Chrome parses the declaration
  without honouring it, holds the start value for the full duration and then
  snaps. The same probe re-runs under `Emulation.setEmulatedMedia` with
  `prefers-reduced-motion: reduce`, where the first sample must already be zero.
  Both return nothing on a non-`<details>` anchor, so `work-chiro` and `404`
  behave as they always did.

  **`measure` reads `.shots/`; it does not rebuild it.** A bare
  `measure.mjs … home#archive` after a source change photographs the _previous_
  build and reports on it without complaint — v3.6 hit exactly that, and the run
  showed all fifteen archive tiles where the change should have left nine. The
  `pnpm layout` scripts run `shoot` first, which is why they are the entry points;
  reach for `measure` alone only to re-measure a page that has not been rebuilt.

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
  portrait, gallery, `public/cv.pdf`, `content/photography/blur.json`). Never
  overwrites; `--force` regenerates. `pnpm dev` runs it, `pnpm build` deliberately
  does not, so a missing cover still fails the build (R17.2).
- `analyze.mjs` — build with `@next/bundle-analyzer` (`pnpm analyze`).

## Not implemented

- `optimize-images.ts` (§20.3, `pnpm images`) — needs an encoder dependency that
  §22 does not name. See the note in the root README.
