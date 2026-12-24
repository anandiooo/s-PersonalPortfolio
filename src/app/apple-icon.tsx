import { ImageResponse } from "next/og";

/**
 * Apple touch icon (v3.9) — the same mark as `icon.svg`, rasterised at build
 * time with `next/og` so no image tooling (sharp) is needed. The accent
 * duplicates `--accent` in globals.css.
 */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#d6005c",
      }}
    >
      <svg width="120" height="120" viewBox="0 0 32 32">
        <path
          d="M13 9.5 19.5 16 13 22.5"
          fill="none"
          stroke="#ffffff"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>,
    size,
  );
}
