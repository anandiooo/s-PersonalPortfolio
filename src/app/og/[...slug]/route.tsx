import { ImageResponse } from "next/og";

import { getAllSlugs, getWorkBySlug } from "@/lib/content";
import { site } from "@site";

/**
 * OG image route — SRS §7, R31.2.
 *
 * Generates one 1200×630 PNG per route at build time with `next/og`. Every image
 * carries the three things R31.2 asks for: the name, a title, and a one-liner.
 * The note in §31 is the point of this route — a recruiter arriving from a link
 * pasted into LinkedIn or email sees this before they see the site.
 *
 * Why `[...slug]` and not the literal `[slug]` in §23:
 * `src/lib/metadata.ts` points every page at an OG image mirroring its own path
 * (`/work/weruh` → `/og/work/weruh`), so the segment spans a slash. A
 * single-segment `[slug]` would force either a flattened naming scheme
 * (`/og/weruh`) or a second source of truth for image URLs. This keeps the OG
 * URL a pure function of the page URL. Deviation flagged in the M8 report.
 *
 * Like the case-study route, only known paths are prerendered (R7.1 / R7.2):
 * `dynamicParams = false` means an unlisted slug 404s rather than rendering at
 * request time.
 */
export const dynamicParams = false;

/** R31.2 — the standard social card size. */
const SIZE = { width: 1200, height: 630 };

const COLOURS = {
  bg: "#fafaf9",
  text: "#18181b",
  muted: "#71717a",
  border: "#e4e4e7",
  accent: "#1d4ed8",
} as const;

type Card = { eyebrow: string; title: string; subtitle: string };

/**
 * R23.1 — nothing personal is written here. The name and role come from
 * site.config.ts, and a case study's title and one-liner come from its own
 * frontmatter, so publishing an entry still needs no code change (R21.1).
 *
 * v3.4 — the `SITE_SECTIONS` branch is gone. It existed so a fixed route like
 * `/photography` could have a card; that route is retired, and the two sources
 * that remain are `home` below and the per-entry cards.
 */
function resolveCard(slug: string[]): Card | null {
  const [first, second] = slug;

  if (slug.length === 1 && first === "home") {
    return {
      eyebrow: site.url.replace(/^https?:\/\//, ""),
      title: site.name,
      subtitle: `${site.role}, ${site.focus}.`,
    };
  }

  if (slug.length === 1 && first === "work") {
    return {
      eyebrow: site.name,
      title: site.workArchive.title,
      subtitle: site.workArchive.description,
    };
  }

  if (slug.length === 2 && first === "work" && second) {
    const entry = getWorkBySlug(second);
    if (!entry) return null;
    return {
      eyebrow: `${site.name} · ${entry.category}`,
      title: entry.title,
      subtitle: entry.shortDescription,
    };
  }

  return null;
}

/** R7.1 — every OG image is prerendered at build time. */
export function generateStaticParams() {
  return [
    { slug: ["home"] },
    { slug: ["work"] },
    ...getAllSlugs().map((entry) => ({ slug: ["work", entry] })),
  ];
}

export async function GET(
  _request: Request,
  { params }: RouteContext<"/og/[...slug]">,
) {
  const { slug } = await params;
  const card = resolveCard(slug);

  // R7.2 — an unknown path is a 404, never a rendered image.
  if (!card) {
    return new Response("Not found", { status: 404 });
  }

  /**
   * Hierarchy is carried by size, colour and space rather than by weight.
   *
   * `next/og` bundles exactly one face — Geist Regular — so a `fontWeight: 700`
   * here would silently resolve to the regular cut and buy nothing. §26.2 asks
   * for hierarchy from the type scale anyway, so the title is simply much
   * larger than everything around it. No font is fetched, which keeps the OG
   * bundle small and the build free of a network dependency (C1, R26.4).
   */
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: COLOURS.bg,
        padding: "72px 80px",
      }}
    >
      {/* The eyebrow names the source, so a screenshot of the card is still
            attributable once it is separated from the link. */}
      <div style={{ display: "flex", fontSize: 30, color: COLOURS.muted }}>
        {card.eyebrow}
      </div>

      <div style={{ display: "flex", flexDirection: "column", maxWidth: 980 }}>
        <div
          style={{
            display: "flex",
            // Long titles step down rather than wrapping into the rule below.
            fontSize: card.title.length > 20 ? 76 : 104,
            color: COLOURS.text,
            letterSpacing: "-2px",
            lineHeight: 1.1,
          }}
        >
          {card.title}
        </div>

        {/* A short accent rule, not a bar behind the text: R26.1 keeps the
              accent for links and CTAs, and §26.2 keeps hierarchy out of
              decoration. */}
        <div
          style={{
            display: "flex",
            width: 88,
            height: 6,
            marginTop: 32,
            marginBottom: 32,
            backgroundColor: COLOURS.accent,
          }}
        />

        <div
          style={{
            display: "flex",
            fontSize: 34,
            color: COLOURS.muted,
            lineHeight: 1.4,
          }}
        >
          {card.subtitle}
        </div>
      </div>

      {/*
        v3.4 — this row carried `site.availability`; that field is gone. It is
        the origin instead, which is the one thing a card separated from its
        link should still say: the eyebrow above names the source only on the
        home card, and a case study's eyebrow is "name · category". A card
        screenshotted into a slide deck should still be attributable.
      */}
      <div
        style={{
          display: "flex",
          borderTop: `2px solid ${COLOURS.border}`,
          paddingTop: 26,
          fontSize: 26,
          color: COLOURS.muted,
        }}
      >
        {site.url.replace(/^https?:\/\//, "")}
      </div>
    </div>,
    SIZE,
  );
}
