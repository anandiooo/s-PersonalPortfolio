/**
 * Reads the finished pages the way a search engine or a screen reader gets them,
 * and checks what has to be true on every one. Run it after `pnpm build`.
 *
 * How a page looks and fits is measured by `check-layout.mjs`.
 */
import fs from "node:fs";
import path from "node:path";

import { getAbout } from "../src/lib/content.ts";
import { site } from "../site.config.ts";
import { BUILD, pages, projects, read, report } from "./lib/pages.mjs";

const { check, finish } = report("pages");

/** All tags with this name, as text. */
const tags = (html, name) =>
  [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "g"))].map(([tag]) => tag);
const attr = (tag, name) => tag?.match(new RegExp(` ${name}="([^"]*)"`))?.[1];

/** Without scripts, which repeat the whole page as data. */
const markupOf = (html) => html.replace(/<script\b[\s\S]*?<\/script>/g, "");
/** What a reader sees. */
const textOf = (html) =>
  markupOf(html)
    .replace(/<[^>]+>/g, "")
    .replaceAll("&#x27;", "'")
    .replaceAll("&amp;", "&")
    .replace(/\s+/g, " ");
/** The part of a page from one marker to the next. */
function between(html, from, to) {
  const start = html.indexOf(from);
  if (start < 0) return "";
  const end = html.indexOf(to, start);
  return html.slice(start, end < 0 ? undefined : end);
}

/* --- Every page ----------------------------------------------------------- */

const idsOn = new Map(
  pages.map(({ address, file }) => [
    address,
    new Set(
      [...markupOf(read(file)).matchAll(/ id="([^"]+)"/g)].map((m) => m[1]),
    ),
  ]),
);

for (const { address, file, status } of pages) {
  const rule = (name, ok, detail) => check(address, name, ok, detail);
  const html = read(file);
  const markup = markupOf(html);
  const links = tags(markup, "a");
  const images = tags(markup, "img");

  // The header and the footer, or neither.
  const nav = /<nav\b[^>]*aria-label="Main"/.test(markup);
  const footer = /<footer\b/.test(markup);
  if (status) rule("a status page has no header or footer", !nav && !footer);
  else rule("has a header and a footer", nav && footer);

  // Contact is one click away everywhere, except on a paused site.
  const mail = links.some((a) => a.includes(`href="mailto:${site.email}`));
  if (address === "/maintenance") rule("asks for nothing while paused", !mail);
  else rule("has an email link", mail);

  const [first] = markup.match(/<(?:a\b[^>]*href=|button\b)[^>]*>/) ?? [];
  rule("the skip link comes first", attr(first, "href") === "#main", first);

  const levels = [...markup.matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1]));
  rule("has one main heading", levels.filter((n) => n === 1).length === 1);
  rule(
    "no heading level is skipped",
    levels.every((n, i) => i === 0 || n <= levels[i - 1] + 1),
    levels.join(" "),
  );

  rule(
    "pictures have a text alternative and a size",
    images.every((img) =>
      ["alt", "width", "height"].every((name) => attr(img, name) !== undefined),
    ),
  );

  for (const a of links) {
    const href = attr(a, "href") ?? "";
    if (/^https?:/.test(href)) {
      rule(
        `${href} can't reach back`,
        /noopener/.test(a) && /noreferrer/.test(a),
      );
      rule(
        `${href} says that it opens a new tab`,
        !a.includes('target="_blank"') || a.includes("(opens in a new tab)"),
      );
    } else if (/^[/#]/.test(href)) {
      const [target, id] = href.split("#");
      const ids = idsOn.get(target || address);
      rule(`${href} leads somewhere`, ids && (!id || ids.has(id)));
    }
  }

  rule("loads no script from elsewhere", !/<script\b[^>]*src="http/.test(html));
  rule("has a title", /<title>[^<]+<\/title>/.test(html));
  rule(
    "has a description",
    /<meta name="description" content="[^"]/.test(html),
  );
  if (status) {
    rule("search engines leave it out", html.includes("noindex"));
  } else {
    rule("has one address", /<link rel="canonical" href="http/.test(html));
    rule("has a share title", html.includes('property="og:title"'));
    rule(
      "has a big share card",
      html.includes('content="summary_large_image"'),
    );
    const picture = html.match(/property="og:image" content="([^"]+)"/)?.[1];
    const drawn = picture && new URL(picture).pathname.slice(1);
    rule(
      "its share picture is drawn",
      drawn &&
        fs.existsSync(path.join(BUILD, "server", "app", `${drawn}.body`)),
      picture,
    );
    rule(
      "its share picture has a text",
      /property="og:image:alt" content="[^"]/.test(html),
    );
  }
}

/* --- Home ----------------------------------------------------------------- */

{
  const rule = (name, ok, detail) => check("/", name, ok, detail);
  const html = read("index.html");
  const markup = markupOf(html);

  const facts = JSON.parse(
    between(html, '<script type="application/ld+json"', "</script>").replace(
      /^[^>]*>/,
      "",
    ),
  );
  rule(
    "tells search engines who this is",
    facts["@type"] === "Person" &&
      facts.name === site.name &&
      facts.jobTitle &&
      facts.affiliation &&
      facts.sameAs?.length,
  );

  rule('the "hi there" splash plays', /class="splash\b/.test(markup));
  const firstScreen = textOf(between(markup, 'id="hero-name"', 'id="work"'));
  for (const words of [
    site.headline,
    ...site.facts.flatMap(({ label, text }) => [label, text]),
    site.nowLabel,
  ])
    rule(`the first screen says "${words}"`, firstScreen.includes(words));

  const work = between(markup, 'id="work"', 'id="about"');
  rule(
    "the projects are called projects",
    /<h2[^>]*>[^<]*projects/i.test(work),
  );
  const [lineup, list = ""] = work.split('<ul class="projects"');
  rule(
    "every project is listed once, best first",
    [...list.matchAll(/<li id="([^"]+)"/g)].map((m) => m[1]).join() ===
      projects.map(({ slug }) => slug).join(),
  );
  for (const project of projects) {
    const { slug, tagline, title, shortDescription, role, question } = project;
    rule(
      `${slug} is in the row of icons`,
      lineup.includes(`href="#${slug}"`) && textOf(lineup).includes(tagline),
    );
    const row = between(list, `<li id="${slug}"`, "</article>");
    const says = textOf(row);
    for (const words of [title, shortDescription, role])
      rule(`${slug} says "${words}"`, says.includes(words));
    if (project.toy) {
      rule(`${slug} asks its question`, says.includes(question));
      rule(`${slug} has its toy`, /class="[^"]*\b(?:stage|laptop)\b/.test(row));
    } else {
      rule(`${slug} has its picture`, row.includes("<img"));
    }
  }

  const about = textOf(between(markup, 'id="about"', 'id="contact"'));
  for (const { title } of getAbout().parts)
    rule(`the story has "${title}"`, about.includes(title));

  // Decided by the owner (docs/brief.md).
  rule(
    "is about the owner, not the models",
    !/class="picker"|data-picked|mAP50/.test(markup),
  );
  rule('has no "View work" link', !/View work/.test(markup));
}

/* --- Projects ------------------------------------------------------------- */

for (const { slug, toy, question, steps, models } of projects) {
  const rule = (name, ok, detail) => check(`/${slug}`, name, ok, detail);
  const markup = markupOf(read(`${slug}.html`));
  const says = textOf(markup);

  if (toy) rule("asks its question", says.includes(question));
  rule("says who it is made for", says.includes("Made for"));
  if (steps) rule("shows its steps", markup.includes('<ol class="steps"'));
  rule(
    "says what it gets wrong",
    /<h2>What it (gets wrong|can’t do yet)<\/h2>/.test(markup),
  );
  rule("the header leads back to the projects", / href="\/#work"/.test(markup));
  rule("ends with contact", markup.includes('id="case-contact-heading"'));
  if (models)
    rule(
      "marks one model as picked, and starts on it",
      markup.match(/data-picked/g)?.length === 1 &&
        /data-picked[^>]*>\s*<input[^>]*checked/.test(markup),
    );
  // Decided by the owner.
  rule(
    'has no "Related work" or "What next"',
    !/Related work|What next/.test(says),
  );
}

/* --- Everything else ------------------------------------------------------ */

const sitemap = [
  ...read("sitemap.xml.body").matchAll(/<loc>([^<]+)<\/loc>/g),
].map((m) => new URL(m[1]).pathname);
check(
  "/sitemap.xml",
  "lists every page",
  sitemap.join() ===
    pages
      .filter(({ status }) => !status)
      .map(({ address }) => address)
      .join(),
  sitemap.join(" "),
);
check(
  "/robots.txt",
  "points at the sitemap",
  read("robots.txt.body").includes(`${site.url}/sitemap.xml`),
);

const chunks = path.join(BUILD, "static", "chunks");
const css = fs
  .readdirSync(chunks, { recursive: true })
  .filter((file) => file.endsWith(".css"))
  .map((file) => fs.readFileSync(path.join(chunks, file), "utf8"))
  .join("\n");
for (const setting of [
  "prefers-reduced-motion",
  "prefers-reduced-transparency",
  "prefers-contrast",
  "forced-colors",
])
  check("styles", `answer to ${setting}`, css.includes(setting));

finish();
