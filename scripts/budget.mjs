/**
 * Weighs the JavaScript of every page, compressed, the way a browser gets it. Run
 * it after `pnpm build`, and add `--verbose` to see every file.
 *
 * Next.js and React weigh the same everywhere, and nothing in this repository can
 * change that. The limit is on what the site adds to them. It is a little above
 * today's weight: enough for normal work, too little for a heavy package.
 */
import fs from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";

import { BUILD, pages, read, report } from "./lib/pages.mjs";

const LIMIT_KB = 24;

/** The scripts a page asks for. Only very old browsers load a `noModule` one. */
function scriptsOf(html) {
  const asked = [...html.matchAll(/<(?:script|link)\b[^>]*>/g)]
    .map(([tag]) => tag)
    .filter((tag) => !/\bnoModule\b/i.test(tag))
    .map((tag) => tag.match(/ (?:src|href)="\/_next\/([^"?]+\.js)/)?.[1]);
  return [...new Set(asked.filter(Boolean))];
}

const kbOf = (file) =>
  gzipSync(fs.readFileSync(path.join(BUILD, file))).length / 1024;
const sum = (files) => files.reduce((total, file) => total + kbOf(file), 0);

// This page has nothing of the site in it.
const framework = scriptsOf(read("_global-error.html"));
console.log(`Next.js and React: ${sum(framework).toFixed(1)} KB\n`);

const { check, finish } = report("size of the JavaScript");
for (const { address, file } of pages) {
  const own = scriptsOf(read(file)).filter((url) => !framework.includes(url));
  const kb = sum(own);
  console.log(`  ${address.padEnd(14)} adds ${kb.toFixed(1)} KB`);
  if (process.argv.includes("--verbose"))
    for (const url of own)
      console.log(`      ${kbOf(url).toFixed(1).padStart(5)} KB  ${url}`);
  check(address, `adds ${LIMIT_KB} KB or less`, kb <= LIMIT_KB, kb.toFixed(1));
}
console.log("");
finish();
