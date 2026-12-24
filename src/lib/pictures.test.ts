import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { pictureProblem } from "./pictures.ts";

const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe1]);

/** A picture whose EXIF points at a list of place fields, in either byte order. */
function photo({ little, latitude }: { little: boolean; latitude: boolean }) {
  const exif = new DataView(new ArrayBuffer(64));
  const field = (at: number, tag: number, value: number) => {
    exif.setUint16(at, 1, little); // one field in this list
    exif.setUint16(at + 2, tag, little);
    exif.setUint32(at + 10, value, little);
  };
  exif.setUint16(0, little ? 0x4949 : 0x4d4d); // "II" or "MM"
  exif.setUint16(2, 42, little);
  exif.setUint32(4, 8, little);
  field(8, 0x8825, 26);
  field(26, latitude ? 2 : 0, 0);
  return Buffer.concat([
    JPEG,
    Buffer.from("..Exif\0\0"),
    Buffer.from(exif.buffer),
  ]);
}

let folder: string;
const problem = (src: string) => pictureProblem(src, folder);

beforeAll(() => {
  folder = fs.mkdtempSync(path.join(os.tmpdir(), "pictures-"));
  fs.mkdirSync(path.join(folder, "about"));
  const files = {
    "me.jpg": JPEG,
    "Team.JPG": JPEG,
    "iphone.jpg": Buffer.from("\0\0\0\x18ftypheic", "latin1"),
    "home.jpg": photo({ little: true, latitude: true }),
    "home-2.jpg": photo({ little: false, latitude: true }),
    "home-3.jpg": Buffer.concat([JPEG, Buffer.from("exif:GPSLatitude=")]),
    "gps-off.jpg": photo({ little: true, latitude: false }),
    "big.jpg": Buffer.concat([JPEG, Buffer.alloc(3 * 1024 * 1024)]),
    "placeholder-me.svg": Buffer.from("<svg/>"),
  };
  for (const [name, bytes] of Object.entries(files))
    fs.writeFileSync(path.join(folder, "about", name), bytes);
});
afterAll(() => fs.rmSync(folder, { recursive: true, force: true }));

describe("pictureProblem", () => {
  it("accepts a normal picture, and a mockup", () => {
    expect(problem("/about/me.jpg")).toBeNull();
    expect(problem("/about/placeholder-me.svg")).toBeNull();
  });

  it("finds a wrong path, also when only the capitals differ", () => {
    expect(problem("about/me.jpg")).toContain("slash");
    expect(problem("/public/about/me.jpg")).toContain("slash");
    expect(problem("/about/you.jpg")).toContain("there is no");
    expect(problem("/nowhere/me.jpg")).toContain("there is no");
    expect(problem("/about/team.jpg")).toContain('called "/about/Team.JPG"');
  });

  it("looks inside the file, not at its name", () => {
    expect(problem("/about/iphone.jpg")).toContain("HEIC");
  });

  it("never lets the place a photo was taken onto the site", () => {
    for (const name of ["home", "home-2", "home-3"])
      expect(problem(`/about/${name}.jpg`)).toContain("where it was taken");
    expect(problem("/about/gps-off.jpg")).toBeNull();
  });

  it("refuses a picture that is too big", () => {
    expect(problem("/about/big.jpg")).toContain("3.0 MB");
  });
});
