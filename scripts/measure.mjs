/**
 * Layout measurement and screenshots at an exact viewport — R28.8, R9.1/R28.1.
 *
 * Both requirements are geometry, so neither is visible to
 * `scripts/audit-html.mjs`, and §37 lists them as manual checks. This makes them
 * measurable.
 *
 * Why the DevTools Protocol rather than Chrome's command line: in this
 * environment `--window-size` does not affect the layout viewport at all — it
 * stays at 500x516 whatever is passed — so `--screenshot=…375,667` produces a
 * 375px *crop of a 500px-wide layout*. That looks exactly like a horizontal
 * overflow bug and is not one. CDP's Emulation.setDeviceMetricsOverride sets the
 * real viewport, so media queries evaluate at the width under test.
 *
 * No dependency: Node 24 ships `fetch` and `WebSocket`, which is all CDP needs
 * (§22, brief §4).
 *
 * Usage: node scripts/measure.mjs <width> <height> <name ...>
 *        node scripts/measure.mjs 375 667 home work-chiro
 *        node scripts/measure.mjs 1440 900 home#archive
 * Input:  .shots/<name>.html  from `node scripts/shoot.mjs`
 * Output: report on stdout, plus .shots/<name>-<width>.png
 *
 * A name may carry a fragment (`home#archive`): the page is measured at the top
 * and then scrolled to that id for the screenshot, so a section far below the
 * fold can be looked at without shooting a viewport thousands of pixels tall.
 *
 * v3.0 — the R9.1 hero check still applies to `home`, but `home` is now the
 * whole site: the fold measurement is unchanged, and the sections below it are
 * measured by the R28.8 overflow scan like any other page. `work` and `about`
 * are no longer separate shots — they are sections of `home`.
 *
 * v3.4 — `photography` is not a shot either, for the same reason. Its section is
 * inside `home` now, so it is covered by the `home` overflow scan.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = process.cwd();
const SHOTS = path.join(ROOT, ".shots");
const PORT = 9333;

const CHROME = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  `${process.env.LOCALAPPDATA ?? ""}\\Google\\Chrome\\Application\\chrome.exe`,
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
].find((p) => fs.existsSync(p));

if (!CHROME) {
  console.error("✗ no Chrome or Edge found — cannot measure layout");
  process.exit(1);
}

const width = Number(process.argv[2] ?? 375);
const height = Number(process.argv[3] ?? 667);
const names = process.argv.slice(4);
if (!names.length) {
  console.error("usage: node scripts/measure.mjs 375 667 home …");
  process.exit(1);
}

/** Runs in the page. Returns overflow geometry and the R9.1 hero action row. */
function probe(targetWidth) {
  const vw = document.documentElement.clientWidth;
  const vh = document.documentElement.clientHeight;

  const offenders = [];
  for (const el of document.querySelectorAll("body *")) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    const over = Math.round(r.right - vw);
    if (over <= 1) continue;
    let depth = 0;
    for (let p = el.parentElement; p; p = p.parentElement) depth += 1;
    offenders.push({
      tag: el.tagName.toLowerCase(),
      cls: String(el.className || "").slice(0, 70),
      over,
      depth,
      text: (el.textContent || "").trim().slice(0, 45),
    });
  }
  // Deepest first: the innermost overflowing box is the cause, everything above
  // it is only inheriting the consequence.
  offenders.sort((a, b) => b.depth - a.depth || b.over - a.over);

  /*
    Internal overflow, which the check above cannot see.

    An element can scroll wider than its own box without any descendant's right
    edge passing the viewport — CSS multi-column is the common case, because the
    column fragments overflow the container rather than the elements inside it.
    That still produces a horizontally scrolling document, so it still breaks
    R28.8, and without this it shows up as "scrollWidth is larger" with nothing
    named.
  */
  const internal = [];
  for (const el of document.querySelectorAll("body *")) {
    if (el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0) {
      const style = getComputedStyle(el);
      // Deliberate scrollers are fine — a <pre> is allowed to scroll.
      if (style.overflowX === "auto" || style.overflowX === "scroll") continue;
      // The skip link is clipped by design while hidden (R29.7).
      if (el.classList.contains("sr-only")) continue;
      internal.push({
        tag: el.tagName.toLowerCase(),
        cls: String(el.className || "").slice(0, 70),
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
      });
    }
  }

  let fold = null;
  const hero = document.querySelector('section[aria-labelledby="hero-name"]');
  if (hero) {
    const list = hero.querySelector("ul");
    const actions = [...(list ? list.querySelectorAll("a") : [])].map((a) => {
      const r = a.getBoundingClientRect();
      return {
        label: (a.textContent || a.getAttribute("aria-label") || "?").trim(),
        bottom: Math.round(r.bottom),
        height: Math.round(r.height),
        width: Math.round(r.width),
        inside: r.bottom <= vh,
      };
    });
    fold = {
      heroBottom: Math.round(hero.getBoundingClientRect().bottom),
      actions,
      allInside: actions.length > 0 && actions.every((a) => a.inside),
    };
  }

  // R28.7 / HIG — every interactive target at least 44x44.
  const small = [];
  for (const el of document.querySelectorAll("a[href], button")) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    // Inline links inside prose are exempt: they are text, not controls, and
    // WCAG 2.5.8 excludes inline links for that reason. `li` is deliberately
    // NOT exempt — a nav item or footer link is a control that happens to sit
    // in a list, and exempting it was hiding real violations.
    if (el.closest("p, .prose")) continue;
    // The skip link is exempt: it is a keyboard affordance parked off-canvas
    // until focused (R29.7), and it is full size once it is actually reachable.
    if (el.classList.contains("sr-only")) continue;
    if (r.height < 44 || r.width < 44) {
      small.push({
        label: (el.textContent || el.getAttribute("aria-label") || "?")
          .trim()
          .slice(0, 30),
        w: Math.round(r.width),
        h: Math.round(r.height),
      });
    }
  }

  return {
    viewport: `${vw}x${vh}`,
    reportedWidth: vw,
    targetWidth,
    scrollWidth: document.documentElement.scrollWidth,
    overflowX: document.documentElement.scrollWidth - vw,
    offenders: offenders.slice(0, 8),
    internal: internal.slice(0, 6),
    fold,
    small: small.slice(0, 10),
  };
}

const chrome = spawn(
  CHROME,
  [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--no-first-run",
    "--no-default-browser-check",
    `--user-data-dir=${path.join(os.tmpdir(), "kiro-cdp-profile")}`,
    "--hide-scrollbars",
    `--remote-debugging-port=${PORT}`,
    "about:blank",
  ],
  { stdio: ["ignore", "ignore", "ignore"] },
);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Minimal CDP client over the built-in WebSocket. */
class Session {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.pending = new Map();
    this.events = new Map();
    ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method) {
        this.events.get(msg.method)?.forEach((fn) => fn(msg.params));
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) =>
      this.pending.set(id, { resolve, reject }),
    );
  }
  once(method) {
    return new Promise((resolve) => {
      const list = this.events.get(method) ?? [];
      const fn = (p) => {
        this.events.set(
          method,
          (this.events.get(method) ?? []).filter((f) => f !== fn),
        );
        resolve(p);
      };
      this.events.set(method, [...list, fn]);
    });
  }
}

async function connect() {
  for (let i = 0; i < 40; i += 1) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      const { webSocketDebuggerUrl } = await res.json();
      return webSocketDebuggerUrl;
    } catch {
      await sleep(250);
    }
  }
  throw new Error("Chrome did not expose a DevTools endpoint");
}

async function open(url) {
  const ws = new WebSocket(url);
  await new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve, { once: true });
    ws.addEventListener(
      "error",
      () => reject(new Error(`cannot connect: ${url}`)),
      {
        once: true,
      },
    );
  });
  return new Session(ws);
}

let failed = 0;

try {
  const browserWs = await connect();
  const browser = await open(browserWs);

  for (const raw of names) {
    /**
     * v3.4 — a name may carry a fragment (`home#archive`), which scrolls the
     * document before the screenshot. The measurements still run with the
     * document at the top: R9.1's fold check reads `getBoundingClientRect`, so a
     * scrolled page would report the hero at a negative offset and fail for a
     * reason that has nothing to do with the layout. Scroll last, for the eye.
     *
     * This exists because the one-page restructure put the archive and the about
     * section thousands of pixels below the fold, where a viewport capture of
     * the top of `/` can never see them.
     */
    const hashAt = raw.indexOf("#");
    const name = hashAt === -1 ? raw : raw.slice(0, hashAt);
    const anchor = hashAt === -1 ? null : raw.slice(hashAt + 1);

    const src = path.join(SHOTS, `${name}.html`);
    if (!fs.existsSync(src)) {
      console.error(`✗ ${name}: run \`node scripts/shoot.mjs\` first`);
      failed += 1;
      continue;
    }

    const { targetId } = await browser.send("Target.createTarget", {
      url: "about:blank",
    });
    const page = await open(`ws://127.0.0.1:${PORT}/devtools/page/${targetId}`);

    await page.send("Page.enable");
    // The whole point of using CDP: this actually sets the layout viewport, so
    // media queries evaluate at the width under test.
    await page.send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: false,
    });

    const loaded = page.once("Page.loadEventFired");
    await page.send("Page.navigate", { url: pathToFileURL(src).href });
    await loaded;
    // Let webfonts settle so text metrics are real.
    await sleep(600);

    const { result } = await page.send("Runtime.evaluate", {
      expression: `(${probe.toString()})(${width})`,
      returnByValue: true,
      awaitPromise: false,
    });
    const m = result.value;

    /**
     * v3.7 — the anchor is also the one place this section's *motion* is
     * observable, and motion is the one thing a capture cannot document: the last
     * frame of an instant switch and the last frame of a 240ms transition are the
     * same picture. So the disclosure is opened by a probe that samples the
     * preview's height on the way down. A sample strictly between the start
     * height and zero is what "it interpolated" means, and it is exactly what
     * fails when a browser keeps the start value for the whole duration and then
     * snaps — which is what `height: auto → 0` did here, and why the collapse is
     * a grid track. It is also what a `display: none` that loses the cascade to
     * Tailwind's `.grid` looks like from the outside: nothing moves at all. The
     * sample past the end says it finished.
     *
     * The same probe runs again under `prefers-reduced-motion: reduce`, where
     * 50ms must already be the end state (R27.4). Both return null on a
     * non-`<details>` anchor, so every other fragment behaves as it did.
     */
    const collapseProbe = () => `(async () => {
      const el = document.getElementById(${JSON.stringify(anchor)});
      if (!el || el.tagName !== "DETAILS") return null;
      const preview = el.parentElement?.querySelector("[data-work-preview]");
      if (!preview) return null;
      const h = () => preview.getBoundingClientRect().height;
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      el.open = false;
      await wait(400);
      const before = h();
      el.open = true;
      const samples = [];
      // 12 samples across the 240ms the collapse is specified to take, then one
      // past the end of it.
      for (let i = 0; i < 12; i += 1) {
        await wait(20);
        samples.push(h());
      }
      await wait(160);
      return {
        before: Math.round(before),
        samples: samples.map((n) => Math.round(n)),
        end: Math.round(h()),
      };
    })()`;

    const run = async (expression) =>
      (
        await page.send("Runtime.evaluate", {
          expression,
          returnByValue: true,
          awaitPromise: true,
        })
      ).result.value;

    const motion = anchor ? await run(collapseProbe()) : null;

    if (motion) {
      // R27.4 is a requirement, and the only way to know a media query does
      // anything at all is to make it match.
      await page.send("Emulation.setEmulatedMedia", {
        features: [{ name: "prefers-reduced-motion", value: "reduce" }],
      });
      const reduced = await run(collapseProbe());
      await page.send("Emulation.setEmulatedMedia", { features: [] });

      const interpolated =
        motion.before > 0 &&
        motion.samples[0] > 0 &&
        motion.samples[0] < motion.before &&
        motion.end === 0;
      const instant = reduced.before > 0 && reduced.samples[0] === 0;

      if (!interpolated) failed += 1;
      console.log(
        `  ${interpolated ? "✓" : "✗"} R27.1 the preview interpolates` +
          `  ${motion.before} → ${motion.samples.join(" → ")} → ${motion.end}px`,
      );
      if (!instant) failed += 1;
      console.log(
        `  ${instant ? "✓" : "✗"} R27.4 reduce collapses it at once` +
          `  ${reduced.before} → ${reduced.samples[0]}px in 20ms`,
      );
    }

    if (anchor) {
      // `behavior: "instant"` because the site sets `scroll-behavior: smooth`
      // (globals.css) and Chrome scales a smooth scroll's duration with the
      // distance — from the top of `/` to the About section that animation is
      // still running when the capture fires, and the shot lands mid-flight.
      //
      // v3.5 — `#archive` is a `<details>` now, and scrolling to a collapsed one
      // captures its summary row rather than the grid. The anchor is opened
      // explicitly here instead of relying on the prefilter's `#archive` clause,
      // because this harness never sets `location.hash`: it scrolls by id, so
      // there is no hash for the script to read.
      //
      // v3.7 — the motion probe above has already left it open, and left the
      // capture's own 400ms to settle rather than competing with the transition.
      await page.send("Runtime.evaluate", {
        expression: `(() => {
          const el = document.getElementById(${JSON.stringify(anchor)});
          if (el && el.tagName === "DETAILS") el.open = true;
          el?.scrollIntoView({ behavior: "instant", block: "start" });
        })()`,
      });
      await sleep(400);
    }

    const shot = await page.send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(
      path.join(SHOTS, `${name}${anchor ? `-${anchor}` : ""}-${width}.png`),
      Buffer.from(shot.data, "base64"),
    );

    console.log(`\n${name} @ ${m.viewport}`);
    if (m.reportedWidth !== width) {
      console.log(`  ⚠ viewport is ${m.reportedWidth}px, expected ${width}px`);
      failed += 1;
    }

    const overflow = m.overflowX > 1;
    if (overflow) failed += 1;
    console.log(
      `  ${overflow ? "✗" : "✓"} R28.8 no horizontal overflow — ` +
        `scrollWidth ${m.scrollWidth} vs viewport ${m.reportedWidth}` +
        (overflow ? `  (${m.overflowX}px over)` : ""),
    );
    for (const o of m.offenders) {
      console.log(`        ${o.tag} +${o.over}px "${o.text}" [${o.cls}]`);
    }
    for (const o of m.internal ?? []) {
      console.log(
        `        internal: ${o.tag} scrolls ${o.scrollWidth} in ${o.clientWidth} [${o.cls}]`,
      );
    }

    if (m.fold) {
      // R9.1/R28.1 name one viewport: 375×667. Below that the fold is reported
      // but not asserted — R28.8 is the requirement that extends down to 320px,
      // and it covers overflow, not what fits above the fold.
      const binding = width >= 375 && height >= 667;
      if (binding && !m.fold.allInside) failed += 1;
      const mark = m.fold.allInside ? "✓" : binding ? "✗" : "·";
      console.log(
        `  ${mark} R9.1 hero contact actions above the fold` +
          (binding ? "" : `  (informational — R9.1 is specified at 375×667)`),
      );
      for (const a of m.fold.actions) {
        console.log(
          `        ${a.inside ? "✓" : "·"} ${a.label.padEnd(8)} ` +
            `bottom ${String(a.bottom).padStart(3)}px  ${a.width}x${a.height}`,
        );
      }
    }

    if (m.small.length) {
      failed += 1;
      console.log("  ✗ R28.7 targets below 44x44:");
      for (const s of m.small)
        console.log(`        ${s.label} — ${s.w}x${s.h}`);
    } else {
      console.log("  ✓ R28.7 every control at least 44x44");
    }

    await browser.send("Target.closeTarget", { targetId });
  }
} finally {
  chrome.kill();
}

console.log(
  failed ? `\n✗ ${failed} check(s) failed\n` : "\n✓ layout checks passed\n",
);
process.exit(failed ? 1 : 0);
