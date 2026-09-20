/**
 * Verifies the R10.4 prefilter — the inline script from the built `/work` HTML,
 * executed against stubs.
 *
 * The script is the only thing standing between a deep link and a flash of the
 * unfiltered archive, and it is hand-written string-in-a-string code that the
 * type checker cannot see into. So it is checked against the *built* output,
 * not the source: what ships is what gets tested.
 *
 * v3.0 — the archive moved from `/work` to the `#archive` section of `/`, so
 * this reads `index.html` instead. v3.8 puts it back: the archive is a route
 * again, so this reads the file it is actually rendered into. The route is the
 * right thing to test against for a second reason — with JavaScript disabled it
 * is the *only* thing a reader gets, so its markup is the no-JS contract too.
 *
 * v3.5 and v3.6 had this script doing two more jobs, both because the archive
 * sat behind a `<details>` inside the work section: opening it (or every
 * `#archive` link would have applied a filter to a list nobody could see) and
 * marking the section filtered so the CSS that chose between the preview and the
 * archive agreed with it on the first frame. There is no disclosure and no
 * second list now, so both are gone from the script and from here.
 *
 * Run after `pnpm build`.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const HTML = path.join(process.cwd(), ".next", "server", "app", "work.html");

if (!fs.existsSync(HTML)) {
  console.error("✗ no build output — run `pnpm build` first");
  process.exit(1);
}

const html = fs.readFileSync(HTML, "utf8");

const script = html.match(
  /<script id="archive-prefilter-init">([\s\S]*?)<\/script>/,
)?.[1];
assert.ok(script, "prefilter script not found in built /work HTML");

/** Ordering is the whole guarantee: the rule must exist before the list parses. */
const iScript = html.indexOf("archive-prefilter-init");
const iList = html.indexOf("data-archive-item");
const iCount = html.indexOf("data-archive-count");
assert.ok(iScript < iList, "prefilter must be rendered before the list");
assert.ok(iScript < iCount, "prefilter must be rendered before the count");

/**
 * Runs the shipped script for a given query string; returns the injected CSS.
 */
function run(search) {
  const injected = [];
  const sandbox = {
    location: { search },
    URLSearchParams,
    CSS: {
      // Mirrors CSS.escape closely enough for this: everything outside the
      // identifier set gets a backslash.
      escape: (v) => v.replace(/[^a-zA-Z0-9_-]/g, (c) => `\\${c}`),
    },
    document: {
      head: { appendChild: (node) => injected.push(node) },
      createElement: () => ({ id: "", textContent: "" }),
    },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  new vm.Script(script).runInContext(sandbox);
  return injected;
}

const cases = [
  {
    name: "no query — nothing injected, full archive visible (R29.8-equivalent)",
    search: "",
    expect: null,
  },
  {
    name: "unrelated query — nothing injected",
    search: "?utm_source=linkedin",
    expect: null,
  },
  {
    name: "?type=ai — hides every item that is not ai",
    search: "?type=ai",
    expect: ['[data-archive-item]:not([data-type="ai"]){display:none}'],
  },
  {
    name: "?year=2025 — hides every item that is not 2025",
    search: "?year=2025",
    expect: ['[data-archive-item]:not([data-year="2025"]){display:none}'],
  },
  {
    name: "?year=2025&type=ai — both rules, i.e. intersection (M3 exit criterion)",
    search: "?year=2025&type=ai",
    expect: [
      '[data-archive-item]:not([data-type="ai"]){display:none}',
      '[data-archive-item]:not([data-year="2025"]){display:none}',
    ],
  },
];

let failures = 0;

for (const { name, search, expect } of cases) {
  try {
    const injected = run(search);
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
  const benign = run("?type=ai")[0].textContent;
  const attacked = run(`?type=${encodeURIComponent(hostile)}`)[0].textContent;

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
