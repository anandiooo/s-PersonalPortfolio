import fs from "node:fs";
import path from "node:path";

import { getAllWork } from "../../src/lib/content.ts";

export const BUILD = path.join(process.cwd(), ".next");
const APP = path.join(BUILD, "server", "app");

if (!fs.existsSync(path.join(APP, "index.html"))) {
  console.error("✗ There is no finished build. Run `pnpm build` first.");
  process.exit(1);
}

export const projects = getAllWork();

/**
 * Every page of the site. `status` pages are the 404 and the paused page: they
 * have no header or footer, and search engines leave them out.
 */
export const pages = [
  { address: "/", file: "index.html" },
  ...projects.map(({ slug }) => ({
    address: `/${slug}`,
    file: `${slug}.html`,
  })),
  { address: "/404", file: "_not-found.html", status: true },
  { address: "/maintenance", file: "maintenance.html", status: true },
];

/** What the build made for an address, such as `echo.html`. */
export const read = (file) => fs.readFileSync(path.join(APP, file), "utf8");

/** Collects what is wrong, and ends the script with one clear answer. */
export function report(title) {
  const wrong = [];
  let count = 0;
  return {
    check(where, rule, ok, detail = "") {
      count += 1;
      if (!ok) wrong.push(`${where}: ${rule}${detail ? ` (${detail})` : ""}`);
    },
    finish() {
      if (wrong.length === 0) {
        console.log(`✓ ${title}: all ${count} checks passed`);
        return;
      }
      console.error(
        `\n✗ ${title}: ${wrong.length} of ${count} checks failed\n`,
      );
      for (const line of wrong) console.error(`  • ${line}`);
      console.error("");
      process.exitCode = 1;
    },
  };
}
