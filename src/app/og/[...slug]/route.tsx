import { readFile } from "node:fs/promises";
import path from "node:path";

import { ImageResponse } from "next/og";

import { ICON_BACKGROUND, IconArt } from "@/components/work/AppIcon";
import {
  getAllSlugs,
  getAllWork,
  getWorkBySlug,
  type WorkEntry,
} from "@/lib/content";
import { showMocks } from "@/lib/mock";
import { isPlaceholderSrc } from "@/lib/placeholder";
import type { ToyName } from "@/lib/schema";
import { site } from "@site";

/**
 * The picture people see when a link to this site is shared, for the home page
 * (`/og/home`) and every project (`/og/<slug>`). All of them are drawn when the
 * site is built, and any other address is a 404.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return ["home", ...getAllSlugs()].map((slug) => ({ slug: [slug] }));
}

const SIZE = { width: 1200, height: 630 };
const PADDING = 64;
/** `--text` and `--text-muted` in globals.css. */
const INK = "#17182b";
const GREY = "#595b73";

/** The site's own font. next/og can't read the format next/font serves. */
async function font(weight: 500 | 800) {
  const file = `assets/fonts/PlusJakartaSans-${weight}.ttf`;
  return {
    name: "Jakarta",
    weight,
    data: await readFile(path.join(process.cwd(), file)),
  };
}

/** The photo for the dot on the i. A live build leaves a mockup out. */
async function portrait() {
  if (isPlaceholderSrc(site.portrait) && !showMocks) return null;
  const file = path.join(process.cwd(), "public", site.portrait);
  const type = path.extname(file) === ".png" ? "png" : "jpeg";
  const data = await readFile(file, "base64");
  return `data:image/${type};base64,${data}`;
}

const row = { display: "flex" } as const;
const column = { display: "flex", flexDirection: "column" } as const;

function Icon({ name, size }: { name: ToyName; size: number }) {
  return (
    <div
      style={{
        ...row,
        flexShrink: 0,
        width: size,
        height: size,
        borderRadius: size * 0.23,
        overflow: "hidden",
        backgroundImage: ICON_BACKGROUND[name],
      }}
    >
      <IconArt name={name} size={size} />
    </div>
  );
}

/**
 * The first screen of the site: the name, with the photo as the dot on its i.
 * Without a photo the projects fill the space above the name.
 */
async function HomeCard() {
  const [first, ...rest] = site.name.split(" ");
  const photo = await portrait();
  const at = photo ? first.indexOf("i") : -1;
  const size = 248;
  const face = 208;
  return (
    <div style={{ ...column, width: "100%", justifyContent: "space-between" }}>
      <div style={{ ...row, justifyContent: "space-between" }}>
        <div style={{ ...row, fontSize: 60, letterSpacing: "-0.035em" }}>
          {site.hello}
        </div>
        {photo ? null : (
          <div style={{ ...row, gap: 22 }}>
            {getAllWork().map(({ slug, toy }) =>
              toy ? <Icon key={slug} name={toy} size={132} /> : null,
            )}
          </div>
        )}
      </div>
      <div style={{ ...column }}>
        <div
          style={{
            ...row,
            fontSize: size,
            lineHeight: 1,
            height: size * 0.92,
            letterSpacing: "-0.05em",
          }}
        >
          <div>{at < 0 ? first : first.slice(0, at)}</div>
          {photo && at >= 0 ? (
            <>
              <div style={{ ...row, position: "relative" }}>
                ı
                {/* eslint-disable-next-line @next/next/no-img-element -- next/og draws plain images */}
                <img
                  src={photo}
                  alt=""
                  width={face}
                  height={face}
                  style={{
                    position: "absolute",
                    left: size * 0.12 - face / 2,
                    top: size * 0.24 - face,
                    borderRadius: face,
                    objectFit: "cover",
                    objectPosition: "50% 25%",
                  }}
                />
              </div>
              <div>{first.slice(at + 1)}</div>
            </>
          ) : null}
        </div>
        <div style={{ ...row, justifyContent: "space-between", marginTop: 36 }}>
          <div style={{ ...row, fontSize: 60, letterSpacing: "-0.035em" }}>
            {rest.join(" ")}
          </div>
          <div
            style={{
              ...row,
              width: 620,
              marginTop: 8,
              fontSize: 40,
              fontWeight: 500,
              lineHeight: 1.25,
              textWrap: "balance",
            }}
          >
            {site.headline}
          </div>
        </div>
      </div>
    </div>
  );
}

/** A project, as it looks on the site: icon, name and what it is. */
function ProjectCard({ title, toy, shortDescription }: WorkEntry) {
  return (
    <div style={{ ...column, width: "100%", justifyContent: "space-between" }}>
      <div style={{ ...row, flexGrow: 1, alignItems: "center" }}>
        {toy ? (
          <div style={{ ...row, marginRight: 56 }}>
            <Icon name={toy} size={260} />
          </div>
        ) : null}
        <div style={{ ...column, flexGrow: 1, flexBasis: 0 }}>
          <div
            style={{
              ...row,
              fontSize: title.length > 12 ? 92 : 124,
              letterSpacing: "-0.045em",
              lineHeight: 1.05,
            }}
          >
            {title}
          </div>
          <div
            style={{
              ...row,
              marginTop: 20,
              fontSize: 38,
              fontWeight: 500,
              lineHeight: 1.35,
              textWrap: "pretty",
            }}
          >
            {shortDescription}
          </div>
        </div>
      </div>
      <div style={{ ...row, justifyContent: "space-between", fontSize: 30 }}>
        <div>{site.name}</div>
        <div style={{ fontWeight: 500, color: GREY }}>
          {new URL(site.url).host}
        </div>
      </div>
    </div>
  );
}

export async function GET(
  _request: Request,
  { params }: RouteContext<"/og/[...slug]">,
) {
  const [slug] = (await params).slug;
  const entry = getWorkBySlug(slug);
  return new ImageResponse(
    <div
      style={{
        ...row,
        width: "100%",
        height: "100%",
        padding: PADDING,
        backgroundColor: "#fff",
        color: INK,
        fontFamily: "Jakarta",
        fontWeight: 800,
      }}
    >
      {entry ? ProjectCard(entry) : await HomeCard()}
    </div>,
    { ...SIZE, fonts: await Promise.all([font(500), font(800)]) },
  );
}
