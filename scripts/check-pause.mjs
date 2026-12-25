/**
 * Starts the finished site twice, paused and live, and checks where every address
 * leads. Run it after `pnpm build`.
 */
import { report } from "./lib/pages.mjs";
import { serve } from "./lib/serve.mjs";

/** What should come back: a status, or a status and the address it leads to. */
const EXPECTED = {
  maintenance: {
    "/": "307 /maintenance",
    "/echo": "307 /maintenance",
    "/no-such-page": "307 /maintenance",
    "/maintenance": "200",
    "/robots.txt": "200",
    "/sitemap.xml": "200",
    "/apple-icon": "200",
    "/og/home": "200",
  },
  live: {
    "/": "200",
    "/echo": "200",
    "/no-such-page": "404",
    "/maintenance": "307 /",
    "/robots.txt": "200",
    "/work/ai-enfo": "308 /ai-enfo",
    "/about": "308 /#about",
    "/projects": "307 /#work",
    "/contact": "307 /#contact",
  },
};

const { check, finish } = report("pausing the site");

for (const [mode, addresses] of Object.entries(EXPECTED)) {
  const site = await serve({ SITE_MODE: mode });
  try {
    for (const [address, expected] of Object.entries(addresses)) {
      const { status, headers } = await fetch(site.url + address, {
        redirect: "manual",
      });
      const leadsTo = headers.get("location")?.replace(site.url, "") ?? "";
      const got = `${status} ${leadsTo}`.trim();
      check(
        `${mode} ${address}`,
        `should be ${expected}`,
        got === expected,
        got,
      );
    }
  } finally {
    await site.stop();
  }
}

finish();
