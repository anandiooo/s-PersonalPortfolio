/**
 * Makes a photo ready for the site: upright, not too big, and without the place
 * it was taken, which a phone writes into the file.
 *
 *   pnpm photo "C:/Users/you/Downloads/IMG_1234.jpg" me
 *
 * makes `public/about/me.jpg`. For a project, write where it goes, like
 * `work/echo/cover`.
 */
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

/** The longest side in pixels, sharp enough for the biggest spot on the site. */
const LONGEST = 1600;

// Next.js brings sharp along, to resize pictures for visitors.
const next = createRequire(import.meta.url).resolve("next/package.json");
const sharp = createRequire(next)("sharp");

function stop(message) {
  console.error(`\n✗ ${message}\n`);
  process.exit(1);
}

const [from, name] = process.argv.slice(2);
if (!from || !name)
  stop('Say which photo, and a name for it:\n\n  pnpm photo "IMG_1234.jpg" me');
if (!fs.existsSync(from)) stop(`There is no photo at ${from}`);

const tidy = name
  .toLowerCase()
  .replaceAll("\\", "/")
  .replace(/^\/|\.\w+$/g, "")
  .replace(/[^a-z0-9/]+/g, "-");
const src = `/${tidy.includes("/") ? "" : "about/"}${tidy}.jpg`;
const file = path.join(process.cwd(), "public", src);

// Some phones write slightly wrong files that every phone still opens.
const photo = await sharp(from, { failOn: "none" })
  .rotate()
  .resize(LONGEST, LONGEST, { fit: "inside", withoutEnlargement: true })
  .flatten({ background: "#fff" })
  .jpeg({ quality: 86, mozjpeg: true })
  .toBuffer({ resolveWithObject: true })
  .catch(() =>
    stop(
      `${path.basename(from)} can't be read. An iPhone saves HEIC: open the photo and save it as a JPEG first.`,
    ),
  );

const isNew = !fs.existsSync(file);
fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(file, photo.data);

const { width, height, size } = photo.info;
const uses = src.startsWith("/about/")
  ? `First screen, in site.config.ts:     portrait: "${src}",
  Your story, in content/about.mdx:    src: "${src}"`
  : `The project's file, in content/work: cover: "${src}"`;
console.log(`
✓ public${src} is ${isNew ? "ready" : "replaced"}: ${width} × ${height}, ${Math.round(size / 1024)} KB

  ${uses}
`);
