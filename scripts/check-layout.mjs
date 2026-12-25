/**
 * Opens every page in Chrome, from a small phone to a laptop, and measures what
 * the HTML alone can't tell. Run it after `pnpm build`. The pictures it takes are
 * in `.shots/`, to look at.
 */
import fs from "node:fs";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

import { openChrome } from "./lib/chrome.mjs";
import { pages, report } from "./lib/pages.mjs";
import { serve } from "./lib/serve.mjs";

const SHOTS = path.join(process.cwd(), ".shots");
const SCREENS = [
  { width: 320, height: 568, phone: true },
  { width: 375, height: 667, phone: true },
  { width: 844, height: 390, phone: true },
  { width: 768, height: 1024, phone: true },
  { width: 1440, height: 900 },
];
/** The first screen has to fit from this size up. */
const FIRST_SCREEN = { width: 375, height: 667 };
/** The smallest size a thumb can hit, in pixels. */
const THUMB = 44;

/**
 * Runs in the page. Pictures further down wait for the visitor: load them now. The
 * icons of the tab are only links, so they join the pictures for the test.
 */
async function loadAll() {
  await document.fonts.ready;
  for (const { href } of document.querySelectorAll('link[rel*="icon"]')) {
    const icon = new Image();
    icon.src = href;
    icon.hidden = true;
    document.body.append(icon);
  }
  for (const img of document.images) img.loading = "eager";
  await Promise.allSettled([...document.images].map((img) => img.decode()));
}

/** Runs in the page. */
function measure(thumb) {
  const nameOf = (el) =>
    `${el.tagName.toLowerCase()} "${(el.getAttribute("aria-label") ?? el.textContent).trim().slice(0, 30)}"`;
  const isHidden = (el) =>
    !el.getClientRects().length || Boolean(el.closest(".sr-only"));
  const inSentence = (el) =>
    [...el.parentNode.childNodes].some(
      (node) => node.nodeType === Node.TEXT_NODE && node.data.trim(),
    );
  const root = document.documentElement;
  const tooWide = root.scrollWidth > root.clientWidth + 1;

  return {
    // The deepest element is the cause. Everything around it is only pushed.
    tooWide: tooWide
      ? [...document.querySelectorAll("body *")]
          .filter(
            (el) => el.getBoundingClientRect().right > root.clientWidth + 1,
          )
          .slice(-3)
          .map(nameOf)
      : null,
    // A link inside a sentence is text, and may be as small as the text.
    tooSmall: [
      ...document.querySelectorAll(
        "a[href], button, textarea, label, input:not([type=radio])",
      ),
    ]
      .filter((el) => !isHidden(el) && !inSentence(el))
      .filter((el) => {
        const { width, height } = el.getBoundingClientRect();
        return Math.round(width) < thumb || Math.round(height) < thumb;
      })
      .map(nameOf),
    belowTheFold: [
      ...document.querySelectorAll("[aria-labelledby='hero-name'] ul a"),
    ]
      .filter((el) => el.getBoundingClientRect().bottom > innerHeight)
      .map(nameOf),
    broken: [...document.images]
      .filter((img) => img.naturalWidth === 0)
      .map((img) => img.src),
    height: root.scrollHeight,
  };
}

/**
 * Takes words out of echo's toy, as a browser extension may do, and then types a
 * shorter sentence. That breaks the toy, and only the toy.
 */
async function breakToy(page) {
  await page.run(() => {
    for (const word of document.querySelectorAll(".echo-words > span"))
      word.remove();
    document.querySelector(".echo textarea").select();
  });
  await page.send("Input.insertText", { text: "Hi" });
  await sleep(300);
  const count = () => ({
    projects: document.querySelectorAll(".project").length,
    broken: document.querySelectorAll(".toy-broken").length,
  });
  const after = await page.run(count);
  await page.run(() => document.querySelector(".toy-broken button")?.click());
  await sleep(300);
  return { after, again: await page.run(count) };
}

const { check, finish } = report("layout");
fs.mkdirSync(SHOTS, { recursive: true });

async function look(url, screen, here) {
  const { width, height } = screen;
  const { page, close } = await openChrome(screen);
  // Without motion nothing waits to appear, so all of the page is in its place.
  await page.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  try {
    for (const { address } of here) {
      const where = `${address} at ${width}×${height}`;
      page.errors.length = 0;
      await page.open(url + address);
      await page.run(loadAll);
      await sleep(300);

      const found = await page.run(measure, THUMB);
      const list = (items) => (items ?? []).join(", ");
      check(where, "fits the width", !found.tooWide, list(found.tooWide));
      check(
        where,
        `buttons and links are ${THUMB} pixels or more`,
        found.tooSmall.length === 0,
        list(found.tooSmall),
      );
      if (width >= FIRST_SCREEN.width && height >= FIRST_SCREEN.height)
        check(
          where,
          "contact links are on the first screen",
          found.belowTheFold.length === 0,
          list(found.belowTheFold),
        );
      check(
        where,
        "all pictures load",
        !found.broken.length,
        list(found.broken),
      );
      const errors = page.errors.filter(
        // The browser itself calls a 404 an error.
        (text) => !(address === "/404" && text.includes("404")),
      );
      check(where, "no errors", errors.length === 0, list(errors));

      const name = address === "/" ? "home" : address.slice(1);
      const { data } = await page.send("Page.captureScreenshot", {
        captureBeyondViewport: true,
        clip: { x: 0, y: 0, width, height: found.height, scale: 1 },
      });
      fs.writeFileSync(
        path.join(SHOTS, `${name}-${width}.png`),
        Buffer.from(data, "base64"),
      );

      if (address === "/" && !screen.phone) {
        const { after, again } = await breakToy(page);
        check(
          where,
          "a broken toy leaves the rest alone, and starts again",
          after.projects > 1 && after.broken === 1 && again.broken === 0,
          JSON.stringify({ after, again }),
        );
      }
    }
  } finally {
    await close();
  }
}

// The paused page only shows on a paused site, and nothing else does.
for (const mode of ["live", "maintenance"]) {
  const paused = mode === "maintenance";
  const here = pages.filter(
    ({ address }) => (address === "/maintenance") === paused,
  );
  const site = await serve({ SITE_MODE: mode });
  try {
    await Promise.all(SCREENS.map((screen) => look(site.url, screen, here)));
  } finally {
    await site.stop();
  }
}
finish();
