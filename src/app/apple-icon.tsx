import { ImageResponse } from "next/og";

/** The same mark as `icon.svg`, drawn as a PNG at build time. */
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
        backgroundColor: "#17182b",
      }}
    >
      <svg width="150" height="150" viewBox="0 0 32 32">
        <path
          d="M7.5 7v18M7.5 18.2a4.6 4.6 0 0 1 9.2 0V25M23.7 14.5V25"
          fill="none"
          stroke="#ffffff"
          strokeWidth="3.8"
        />
        <circle cx="23.7" cy="8.6" r="3" fill="#ffffff" />
      </svg>
    </div>,
    size,
  );
}
