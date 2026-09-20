/**
 * Screenshot harness — makes the prerendered HTML loadable over file://.
 *
 * Why not just point a browser at `pnpm start`: in this environment Chrome
 * cannot reach the loopback interface (ERR_CONNECTION_REFUSED) even though the
 * server answers from the same shell immediately before and after, with a fresh
 * profile and the proxy bypassed. Rather than keep fighting it, this removes the
 * server: it rewrites the `/_next/...` references in a built page to absolute
 * file paths and inlines the stylesheet, producing a self-contained document.
 *
 * This is the right thing to measure anyway. R29.8 and R15.3 require every route
 * to be complete as server-rendered HTML with no JavaScript, so a file:// copy
 * with the real stylesheet is exactly the layout a visitor gets on first paint —
 * which is what R9.1's above-the-fold requirement is about.
 *
 * Usage: node scripts/shoot.mjs [<route> ...]     e.g. / /work/chiro
 * Output: .shots/<name>.html   (screenshot separately with Chrome --screenshot)
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = process.cwd();
const APP = path.join(ROOT, ".next", "server", "app");
const NEXT = path.join(ROOT, ".next");
const OUT = path.join(ROOT, ".shots");

/**
 * Route → prerendered HTML file.
 *
 * v3.0 — `/work` and `/about` are sections of `/` now, so they are not
 * photographable routes; ask for `/` and the section is in the shot.
 * `/work/chiro` stays: the case study is still a real route on a hard load,
 * which is exactly the thing worth checking after the modal work.
 *
 * v3.4 — `/photography` is gone the same way. The photographs are a subsection
 * of About on `/`, so they are in the `/` shot.
 *
 * v3.8 — `/work` is a route again, so it is a shot again. The archive is no
 * longer a section of `/` and the 4-up grid it renders in lives only here.
 */
const FILES = {
  "/": "index.html",
  "/work": "work.html",
  "/work/chiro": path.join("work", "chiro.html"),
  "/404": "_not-found.html",
};

const routes = process.argv.slice(2);
if (routes.length === 0) {
  console.error("usage: node scripts/shoot.mjs / /work/chiro");
  process.exit(1);
}

fs.mkdirSync(OUT, { recursive: true });

/** `/_next/x` → an absolute file: URL under `.next/x`. */
const toFileUrl = (url) =>
  pathToFileURL(path.join(NEXT, url.replace(/^\/_next\//, ""))).href;

for (const route of routes) {
  const rel = FILES[route];
  if (!rel) {
    console.error(`✗ unknown route ${route}`);
    process.exitCode = 1;
    continue;
  }

  const src = path.join(APP, rel);
  if (!fs.existsSync(src)) {
    console.error(`✗ ${route}: not built (${rel}) — run \`pnpm build\``);
    process.exitCode = 1;
    continue;
  }

  let html = fs.readFileSync(src, "utf8");

  // Inline every stylesheet, rewriting the font URLs inside it. Inlining rather
  // than linking avoids any question of how the browser resolves a relative
  // url() from a file:// stylesheet.
  html = html.replace(
    /<link[^>]+rel="stylesheet"[^>]+href="(\/_next\/[^"]+\.css)"[^>]*\/?>/g,
    (_tag, href) => {
      const file = path.join(NEXT, href.replace(/^\/_next\//, ""));
      if (!fs.existsSync(file)) return "";
      const css = fs
        .readFileSync(file, "utf8")
        .replace(
          /url\((\/_next\/[^)"']+)\)/g,
          (_m, u) => `url(${toFileUrl(u)})`,
        );
      return `<style>${css}</style>`;
    },
  );

  // Drop the scripts. They cannot load over file:// and are not needed: the
  // layout under test is the no-JavaScript one (R29.8).
  html = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
  html = html.replace(/<link[^>]+as="script"[^>]*\/?>/g, "");

  // Put every scroll-reveal into its revealed state.
  //
  // Without this the page renders wrong in a way that looks like a real bug:
  // `.reveal` is hidden under `@media (scripting: enabled)`, which *does* match
  // here because Chrome has scripting on — but the script that would flip
  // `data-revealed` has just been stripped, so those blocks stay transparent
  // while still taking up space. That is an artefact of this harness and not
  // something any visitor sees: with JavaScript the attribute flips, and
  // without it the media query does not match at all (R29.8).
  html = html.replace(/data-revealed="false"/g, 'data-revealed="true"');

  // Remaining asset references — images, fonts, icons.
  html = html.replace(
    /(["'(])\/_next\/([^"')\s]+)/g,
    (_m, q, rest) => `${q}${toFileUrl(`/_next/${rest}`)}`,
  );
  // Public assets are served from the filesystem root in production.
  html = html.replace(
    /(src|href)="\/((?:work|photography|about)\/[^"]+)"/g,
    (_m, attr, rest) =>
      `${attr}="${pathToFileURL(path.join(ROOT, "public", rest)).href}"`,
  );

  const name =
    route === "/" ? "home" : route.replace(/^\//, "").replace(/\//g, "-");
  const dest = path.join(OUT, `${name}.html`);
  fs.writeFileSync(dest, html);
  console.log(`  ${route.padEnd(14)} → ${path.relative(ROOT, dest)}`);
}
