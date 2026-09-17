/**
 * Placeholder asset generator.
 *
 * Brief §5 — every missing real asset gets a clearly-marked placeholder at the
 * exact dimensions the spec requires, so layout, `next/image` sizing and the
 * validation pipeline can all be exercised before real content exists.
 *
 * Every file it writes is prefixed `placeholder-` so it cannot ship unnoticed.
 * Replacing one is a matter of dropping the real file in and updating the path
 * in frontmatter / gallery.json.
 *
 * Pure Node — no `sharp`, so it runs before `pnpm install` and never depends on
 * a native binary.
 *
 * It writes SVG, not PNG. That is deliberate: SVG is the only image format that
 * is plain UTF-8 text, so a placeholder can be read, diffed, reviewed and
 * hand-written like any other source file — and these are flat rectangles, so
 * vector costs nothing. The real covers are WebP per R20.1, and the moment one
 * lands the `placeholder-` path in frontmatter stops matching, which is also
 * what re-enables `next/image` optimization (see `isPlaceholderSrc` in
 * src/lib/content.ts).
 *
 * The one exception is the R20.7 blur data URL, which stays a 1×1 PNG: it is
 * inlined as a base64 string and browsers only accept a real raster there.
 *
 * Existing files are never overwritten unless you pass `--force`, so this is
 * safe to run repeatedly — `pnpm dev` runs it on every start to fill in anything
 * a fresh clone is missing.
 *
 *   node scripts/make-placeholders.mjs [--force]
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { deflateSync } from "node:zlib";

/* ------------------------------------------------------------------ PNG ---- */

const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
})();

function crc32(buffer) {
  let c = 0xffffffff;
  for (let i = 0; i < buffer.length; i++) {
    c = CRC_TABLE[(c ^ buffer[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([length, body, crc]);
}

/**
 * A 1×1 solid-colour PNG.
 *
 * The only raster left in this script, because the R20.7 blur placeholder is
 * inlined as a base64 data URL and browsers require a real image format there —
 * an SVG data URL is not accepted as `blurDataURL`.
 */
function solidPng(colour) {
  const raw = Buffer.from([0, colour[0], colour[1], colour[2]]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(1, 0);
  ihdr.writeUInt32BE(1, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type: truecolour RGB
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/* ------------------------------------------------------------------ SVG ---- */

const hex = ([r, g, b]) =>
  `#${[r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("")}`;

/**
 * A placeholder at the exact dimensions the spec requires (R20.1, §20.2,
 * §13.2), so the box `next/image` reserves and the layout around it behave the
 * way the real asset will.
 *
 * `lines` are `[text, fontSize, colour]` triples: the caption, then the
 * dimensions. `dashed` distinguishes the gallery, whose photographs are
 * cropped, from the covers.
 */
function placeholderSvg({
  width,
  height,
  fill,
  lines,
  border = BORDER,
  dashed = false,
}) {
  const inset = Math.round(Math.min(width, height) * 0.02);
  const dash = dashed
    ? ` stroke-dasharray="${Math.round(width * 0.009)} ${Math.round(width * 0.006)}"`
    : "";
  const centre = Math.round(width / 2);
  const top = Math.round(height / 2) - (lines.length - 1) * 38;

  const rows = lines
    .map(([text, size, colour], index) => {
      const family = size >= 60 ? "sans-serif" : "monospace";
      return `  <text x="${centre}" y="${top + index * 76}" text-anchor="middle" font-family="${family}" font-size="${size}" fill="${hex(colour)}">${text}</text>`;
    })
    .join("\n");

  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Placeholder image">
  <rect width="${width}" height="${height}" fill="${hex(fill)}"/>
  <rect x="${inset}" y="${inset}" width="${width - inset * 2}" height="${height - inset * 2}" fill="none" stroke="${hex(border)}" stroke-width="4"${dash}/>
${rows}
</svg>
`,
    "utf8",
  );
}

/* -------------------------------------------------------------- manifest ---- */

// SRS R20.1 — covers are 1600×1000 (16:10).
const COVER = { width: 1600, height: 1000 };
// SRS §20.2 — photography is max 2000px on the long edge.
const PHOTO = { width: 2000, height: 1333 };
// SRS §13.2 — About portrait.
const PORTRAIT = { width: 1200, height: 1500 };

/**
 * Distinct muted fills, so each placeholder is identifiable in a screenshot and
 * the gallery reads as eighteen different photographs rather than one.
 */
const COVER_TINTS = [
  [226, 232, 240],
  [233, 227, 240],
  [224, 238, 233],
  [240, 235, 224],
  [235, 228, 228],
  [228, 234, 240],
];

const PHOTO_TINTS = [
  [223, 229, 234],
  [230, 226, 220],
  [226, 232, 226],
  [236, 228, 228],
  [228, 228, 236],
  [234, 231, 222],
  [221, 230, 230],
  [232, 224, 232],
  [227, 232, 221],
  [234, 226, 216],
  [222, 227, 234],
  [230, 232, 224],
  [232, 221, 226],
  [223, 232, 228],
  [229, 224, 234],
  [234, 230, 230],
  [224, 232, 234],
  [232, 228, 220],
];

const PORTRAIT_TINT = [232, 230, 226];

const BORDER = [180, 184, 192];
const CAPTION = [113, 113, 122];
const SUBTITLE = [161, 161, 170];

/**
 * Every work slug, in the order the covers are tinted.
 *
 * R20.4 — one directory per entry under `public/work/[slug]/`. A slug listed
 * here with no matching entry in `content/work/` is harmless (an unused file);
 * an entry whose slug is missing here is not, because the build fails on a
 * `cover` path that does not resolve.
 */
const workSlugs = [
  "chiro",
  "mooks",
  "weruh",
  "tetani",
  "jalur-mimpi",
  "logicheck",
  "sanisight",
  "ngalangin",
  "beesports",
  "implikasi",
  "canomaly",
  "ajarin",
  "ai-enfo",
  "schoolgenix",
  "rungkad",
];

const targets = [];

workSlugs.forEach((slug, index) => {
  targets.push({
    out: `public/work/${slug}/placeholder-cover.svg`,
    ...COVER,
    fill: COVER_TINTS[index % COVER_TINTS.length],
    lines: [
      ["PLACEHOLDER COVER", 64, CAPTION],
      [`${slug} — ${COVER.width}×${COVER.height}`, 36, SUBTITLE],
    ],
  });
});

targets.push({
  out: "public/about/placeholder-portrait.svg",
  ...PORTRAIT,
  fill: PORTRAIT_TINT,
  lines: [
    ["PLACEHOLDER PORTRAIT", 60, CAPTION],
    [`${PORTRAIT.width}×${PORTRAIT.height}`, 34, SUBTITLE],
  ],
});

// R12.6 — the gallery targets 15–25 images; generate 18.
for (let i = 1; i <= 18; i++) {
  const id = String(i).padStart(4, "0");
  targets.push({
    out: `public/photography/placeholder-${id}.svg`,
    ...PHOTO,
    fill: PHOTO_TINTS[i - 1],
    dashed: true,
    lines: [
      [`PHOTO ${id}`, 88, CAPTION],
      [`${PHOTO.width}×${PHOTO.height}`, 40, SUBTITLE],
    ],
  });
}

/* ------------------------------------------------------------------- PDF ---- */

/**
 * A minimal, valid, one-page PDF.
 *
 * R14.1 requires /cv.pdf to exist at a stable URL, and R14.2 requires the
 * download attribute to work. Both can be satisfied before the real CV exists —
 * this file is deliberately, visibly a placeholder, so it cannot be mistaken for
 * one. Replace public/cv.pdf with the real document; nothing else changes.
 */
function placeholderPdf(lines) {
  const escape = (text) => text.replace(/([\\()])/g, "\\$1");

  const content = [
    "BT /F1 20 Tf 64 780 Td (PLACEHOLDER CV) Tj ET",
    ...lines.map(
      (line, index) =>
        `BT /F1 10 Tf 64 ${748 - index * 16} Td (${escape(line)}) Tj ET`,
    ),
  ].join("\n");

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
    `<< /Length ${Buffer.byteLength(content, "latin1")} >>\nstream\n${content}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [];

  objects.forEach((body, index) => {
    offsets.push(Buffer.byteLength(pdf, "latin1"));
    pdf += `${index + 1} 0 obj\n${body}\nendobj\n`;
  });

  const startxref = Buffer.byteLength(pdf, "latin1");
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${startxref}\n%%EOF\n`;

  return Buffer.from(pdf, "latin1");
}

/* ----------------------------------------------------------------- write ---- */

const root = process.cwd();

/**
 * Existing files are left alone unless `--force` is passed.
 *
 * This is what makes the script safe to run on every `pnpm dev`: it fills gaps
 * and never overwrites real work. Without it, a developer who had replaced
 * public/cv.pdf with their actual CV would lose it the next time they started
 * the dev server.
 */
const force = process.argv.includes("--force");
let written = 0;
let kept = 0;

function emit(relativePath, contents, label) {
  const filePath = path.join(root, relativePath);

  if (!force && existsSync(filePath)) {
    kept += 1;
    return false;
  }

  mkdirSync(path.dirname(filePath), { recursive: true });
  writeFileSync(filePath, contents);
  written += 1;
  console.log(`  ${relativePath}  ${label}`);
  return true;
}

/** A 1×1 PNG of one colour, as a data URL — the dominant-colour placeholder. */
const blurColours = new Map();
function blurDataUrl(colour) {
  const key = colour.join(",");
  if (!blurColours.has(key)) {
    const png = solidPng(colour);
    blurColours.set(key, `data:image/png;base64,${png.toString("base64")}`);
  }
  return blurColours.get(key);
}

/** src path as gallery.json references it → blur data URL (R20.7). */
const blurManifest = {};

for (const target of targets) {
  emit(target.out, placeholderSvg(target), `${target.width}×${target.height}`);

  if (target.out.startsWith("public/photography/")) {
    blurManifest[target.out.replace(/^public/, "")] = blurDataUrl(target.fill);
  }
}

/*
 * R20.7 — a dominant-colour placeholder per photograph, generated at build.
 *
 * It lives in its own file rather than inside gallery.json because §17.3 fixes
 * that object's keys and R17.4 rejects unknown ones. `scripts/optimize-images.ts`
 * (§20.3) is the long-term producer of this file; until it exists, the
 * placeholder generator writes it so the gallery can be built and reviewed.
 */
emit(
  "content/photography/blur.json",
  `${JSON.stringify(blurManifest, null, 2)}\n`,
  `${Object.keys(blurManifest).length} entries`,
);

emit(
  "public/cv.pdf",
  placeholderPdf([
    "This file exists so that /cv.pdf resolves and the download attribute can be",
    "tested. It is not a CV.",
    "",
    "Replace public/cv.pdf with the real document. Keep the filename: R14.1",
    "requires a stable URL, and R14.3 requires any change to the availability",
    "string in site.config.ts to ship in the same commit as this file.",
  ]),
  "placeholder",
);

console.log(
  `\n✓ ${written} file(s) written${kept > 0 ? `, ${kept} left untouched` : ""}${
    force ? "" : " — pass --force to regenerate"
  }\n`,
);
