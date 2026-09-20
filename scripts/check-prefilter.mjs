/**
 * Verifies the R10.4 prefilter — the inline script from the built `/` HTML,
 * executed against stubs.
 *
 * The script is the only thing standing between a deep link and a flash of the
 * unfiltered archive, and it is hand-written string-in-a-string code that the
 * type checker cannot see into. So it is checked against the *built* output,
 * not the source: what ships is what gets tested.
 *
 * v3.0 — the archive moved from `/work` to the `#archive` section of `/`, so
 * this reads `index.html`. The prefilter itself is unchanged; only the file it
 * is read out of moved.
 *
 * v3.5 — the archive sits behind a `<details id="archive">` and the script has
 * to open it, or every `#archive` link on the site and every filtered deep link
 * would apply a filter to a list nobody could see. So `run()` now also reports
 * whether the disclosure was opened, and the sandbox has to carry
 * `getElementById` and `location.hash` — without them the script throws on its
 * first line and the `try/catch` swallows it, which would have looked like a
 * pass.
 *
 * v3.6 — a filter also marks the work section, which is what `globals.css` reads
 * to decide whether the six drawn by the preview or the archive is the visible
 * list. `run()` reports that too, and the sandbox carries the `closest` walk the
 * script makes from the disclosure up to the section.
 *
 * Run after `pnpm build`.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const HTML = path.join(process.cwd(), ".next", "server", "app", "index.html");

if (!fs.existsSync(HTML)) {
  console.error("✗ no build output — run `pnpm build` first");
  process.exit(1);
}

const html = fs.readFileSync(HTML, "utf8");

const script = html.match(
  /<script id="archive-prefilter-init">([\s\S]*?)<\/script>/,
)?.[1];
assert.ok(script, "prefilter script not found in built / HTML");

/** Ordering is the whole guarantee: the rule must exist before the list parses. */
const iScript = html.indexOf("archive-prefilter-init");
const iList = html.indexOf("data-archive-item");
const iCount = html.indexOf("data-archive-count");
assert.ok(iScript < iList, "prefilter must be rendered before the list");
assert.ok(iScript < iCount, "prefilter must be rendered before the count");

/**
 * The script is the only thing that opens the disclosure, so it has to find it.
 * It sits inside the `<details>`, which means the element's start tag is already
 * parsed when the script runs — but only if the two ids still agree. This is the
 * check that would catch the section being renamed without the script following.
 */
assert.ok(
  html.includes('id="archive"') && iScript > html.indexOf('id="archive"'),
  "the prefilter must be inside the element it opens (id=\"archive\")",
);

/**
 * Runs the shipped script for a given query string; returns the injected CSS and
 * whether it opened the disclosure.
 *
 * `tagName` is a parameter because `WorkSection` renders a plain `<div
 * id="archive">` when the archive is no larger than the preview — the script
 * checks for a real `<details>` before touching `.open`, and that branch needs
 * exercising too.
 */
function run(search, hash = "", tagName = "DETAILS") {
  const injected = [];
  const attrs = new Map();
  const disclosure = {
    tagName,
    open: false,
    // v3.6 — the script walks up from the disclosure to mark the work section
    // as filtered, which is what the CSS switches the two lists on.
    closest: (selector) =>
      selector === "[data-work]"
        ? { setAttribute: (name, value) => attrs.set(name, value) }
        : null,
  };
  const sandbox = {
    location: { search, hash },
    URLSearchParams,
    CSS: {
      // Mirrors CSS.escape closely enough for this: everything outside the
      // identifier set gets a backslash.
      escape: (v) => v.replace(/[^a-zA-Z0-9_-]/g, (c) => `\\${c}`),
    },
    document: {
      head: { appendChild: (node) => injected.push(node) },
      createElement: () => ({ id: "", textContent: "" }),
      getElementById: (id) => (id === "archive" ? disclosure : null),
    },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  new vm.Script(script).runInContext(sandbox);
  return {
    injected,
    open: disclosure.open,
    filtered: attrs.has("data-filtered"),
  };
}

const cases = [
  {
    name: "no query — nothing injected, full archive visible (R29.8-equivalent)",
    search: "",
    expect: null,
    open: false,
  },
  {
    name: "unrelated query — nothing injected",
    search: "?utm_source=linkedin",
    expect: null,
    open: false,
  },
  {
    name: "?type=ai — hides every item that is not ai, and opens the archive (v3.5)",
    search: "?type=ai",
    expect: ['[data-archive-item]:not([data-type="ai"]){display:none}'],
    open: true,
  },
  {
    name: "?year=2025 — hides every item that is not 2025",
    search: "?year=2025",
    expect: ['[data-archive-item]:not([data-year="2025"]){display:none}'],
    open: true,
  },
  {
    name: "?year=2025&type=ai — both rules, i.e. intersection (M3 exit criterion)",
    search: "?year=2025&type=ai",
    expect: [
      '[data-archive-item]:not([data-type="ai"]){display:none}',
      '[data-archive-item]:not([data-year="2025"]){display:none}',
    ],
    open: true,
  },
  {
    name: "#archive with no filter — unfiltered jump still opens it (Trajectory NOW)",
    search: "",
    hash: "#archive",
    expect: null,
    open: true,
  },
  {
    name: "#about — a hash for another section must not open the archive",
    search: "",
    hash: "#about",
    expect: null,
    open: false,
  },
  {
    name: "div fallback — no <details> to open, and no throw (small-archive branch)",
    search: "",
    hash: "#archive",
    expect: null,
    open: false,
    tagName: "DIV",
  },
];

let failures = 0;

for (const {
  name,
  search,
  hash = "",
  expect,
  open,
  tagName = "DETAILS",
} of cases) {
  const result = run(search, hash, tagName);
  const injected = result.injected;
  try {
    assert.equal(result.open, open, `disclosure open: expected ${open}`);
    // v3.6 — the two are the same fact: the flag the CSS reads is exactly "a
    // filter is present", so one may never be set without the other.
    assert.equal(
      result.filtered,
      expect !== null,
      `section marked filtered: expected ${expect !== null}`,
    );
    if (expect === null) {
      assert.equal(injected.length, 0, "expected no stylesheet");
    } else {
      assert.equal(injected.length, 1, "expected exactly one stylesheet");
      const css = injected[0].textContent;
      for (const fragment of expect) {
        assert.ok(css.includes(fragment), `missing rule: ${fragment}`);
      }
      assert.ok(
        css.includes("[data-archive-count]{visibility:hidden}"),
        "count must be hidden while a filter is active",
      );
      assert.equal(injected[0].id, "archive-prefilter");
    }
    console.log(`  ✓ ${name}`);
  } catch (error) {
    failures += 1;
    console.log(`  ✗ ${name}\n      ${error.message}`);
  }
}

/**
 * The query string is attacker-controlled and is interpolated into a stylesheet,
 * so a crafted link must not be able to close the selector and add rules of its
 * own.
 *
 * The test is on structure, not on substrings: a hostile payload will still
 * *appear* in the CSS text, harmlessly, inside a quoted attribute value. What
 * matters is that it cannot break out of it — so the rule skeleton it produces
 * must be identical to the one a benign value produces, with only the quoted
 * value differing.
 */
const hostile = '"]{}html{display:none}[a="';

/** Replaces each quoted attribute value with a marker, leaving the skeleton. */
const skeleton = (css) => css.replace(/"(?:\\.|[^"\\])*"/g, '"…"');

try {
  const benign = run("?type=ai").injected[0].textContent;
  const attacked = run(`?type=${encodeURIComponent(hostile)}`).injected[0]
    .textContent;

  assert.equal(
    skeleton(attacked),
    skeleton(benign),
    "hostile value changed the rule structure — it escaped the attribute value",
  );
  assert.ok(
    attacked.includes('\\"') && attacked.includes("\\{"),
    "hostile value was not escaped at all",
  );
  console.log("  ✓ hostile ?type= value is escaped, cannot inject a rule");
} catch (error) {
  failures += 1;
  console.log(`  ✗ hostile ?type= value is escaped\n      ${error.message}`);
}

console.log(
  failures
    ? `\n✗ ${failures} prefilter check(s) failed\n`
    : "\n✓ R10.4 prefilter verified against built output\n",
);

process.exit(failures ? 1 : 0);
