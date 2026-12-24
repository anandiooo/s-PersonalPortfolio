import fs from "node:fs";
import path from "node:path";

import { isPlaceholderSrc } from "./placeholder.ts";

/** What browsers can show. The bytes decide, because a name proves nothing. */
const TYPES = [
  /^\xff\xd8\xff/, // JPEG
  /^\x89PNG/,
  /^RIFF[^]{4}WEBP/,
  /^[^]{4}ftypavif/,
];

/** Bigger ones keep the first visitor waiting while the server shrinks them. */
const MOST_MB = 2;

/** The number of the EXIF field that leads to the place, and of the latitude. */
const PLACE = 0x8825;
const LATITUDE = 2;

/** One list of EXIF fields: the number of each, and its value. */
function fieldsAt(exif: DataView, at: number, little: boolean) {
  const fields = new Map<number, number>();
  if (at + 2 > exif.byteLength) return fields;
  const count = exif.getUint16(at, little);
  for (let i = 0, field = at + 2; i < count; i++, field += 12) {
    if (field + 12 > exif.byteLength) break;
    fields.set(
      exif.getUint16(field, little),
      exif.getUint32(field + 8, little),
    );
  }
  return fields;
}

/** A phone writes where a photo was taken into the file, for anyone to read. */
function knowsPlace(file: Buffer): boolean {
  if (file.includes("GPSLatitude")) return true;
  return [true, false].some((little) => {
    const start = file.indexOf(
      little ? "II*\0\b\0\0\0" : "MM\0*\0\0\0\b",
      0,
      "latin1",
    );
    if (start < 0) return false;
    const exif = new DataView(file.buffer, file.byteOffset + start);
    const place = fieldsAt(exif, 8, little).get(PLACE);
    return place !== undefined && fieldsAt(exif, place, little).has(LATITUDE);
  });
}

/**
 * What is wrong with a picture in `public/`, or null. All of it looks fine on the
 * owner's own computer. `pnpm photo` makes a picture that has none of it.
 */
export function pictureProblem(
  src: string,
  folder = path.join(process.cwd(), "public"),
): string | null {
  if (!src.startsWith("/") || src.startsWith("/public/"))
    return `start with a slash and leave "public" out, like "/about/me.jpg"`;

  // Windows finds me.jpg when the file is called Me.JPG. The server does not.
  // (`turbopackIgnore`: only the build reads these files. Without it Next.js
  // packs the whole project for the server, to be safe.)
  const file = fs
    .readdirSync(/* turbopackIgnore: true */ folder, { recursive: true })
    .map((name) => `/${String(name).replaceAll("\\", "/")}`)
    .find((name) => name.toLowerCase() === src.toLowerCase());
  if (!file) return `there is no public${src}`;
  if (file !== src)
    return `the file is called "${file}", not "${src}". Online, capitals count`;
  if (isPlaceholderSrc(src)) return null;

  const bytes = fs.readFileSync(/* turbopackIgnore: true */ folder + file);
  const start = bytes.toString("latin1", 0, 16);
  if (!TYPES.some((type) => type.test(start)))
    return `browsers can't show public${src}. An iPhone saves HEIC, so save it as a JPEG first`;
  if (knowsPlace(bytes))
    return `public${src} says where it was taken. "pnpm photo" removes that`;
  const mb = bytes.length / 1024 / 1024;
  if (mb > MOST_MB)
    return `public${src} is ${mb.toFixed(1)} MB and ${MOST_MB} is the most. "pnpm photo" makes it smaller`;
  return null;
}
