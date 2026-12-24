import type { CSSProperties } from "react";

import type { ToyName } from "@/lib/schema";

/** Behind each drawing. The share cards use these too. */
export const ICON_BACKGROUND: Record<ToyName, string> = {
  echo: "linear-gradient(#5d78ff, #2c46e6)",
  laptop: "linear-gradient(#f3f5fb, #cbd1e4)",
  sidewalk: "linear-gradient(#97d7e6, #4fb3cf)",
  sky: "linear-gradient(#141839, #4b4484)",
  wallet: "linear-gradient(#5f3e2b, #3d2519)",
};

const WAVE = [24, 46, 70, 38, 86, 52, 72, 34, 20];

/**
 * One part of the laptop, seen from above at an angle. A function and not a
 * component, because share cards can't draw components inside an svg.
 */
function plate(y: number, top: string, side: string) {
  return (
    <g strokeWidth="5" strokeLinejoin="round">
      <path
        d={`M22 ${y} 60 ${y + 18} 98 ${y}v5L60 ${y + 23} 22 ${y + 5}Z`}
        fill={side}
        stroke={side}
      />
      <path
        d={`M22 ${y} 60 ${y - 18} 98 ${y} 60 ${y + 18}Z`}
        fill={top}
        stroke={top}
      />
    </g>
  );
}

/** The object a project's toy is about, on a square of 120. */
export function IconArt({ name, size }: { name: ToyName; size?: number }) {
  const box = { viewBox: "0 0 120 120", width: size, height: size };
  switch (name) {
    case "echo":
      return (
        <svg {...box}>
          {WAVE.map((h, i) => (
            <rect
              key={i}
              className="icon-wave"
              style={{ "--i": i } as CSSProperties}
              x={12.75 + i * 11}
              y={60 - h / 2}
              width="6.5"
              height={h}
              rx="3.25"
              fill="#fff"
            />
          ))}
        </svg>
      );
    case "laptop":
      return (
        <svg {...box}>
          <g className="icon-down">{plate(85, "#aab0c3", "#838aa1")}</g>
          {plate(61, "#1c7f67", "#0f5443")}
          <path d="M44 61l12-6 12 6-12 6Z" fill="#12352c" />
          <path
            d="M76 61l6 3M70 64l6 3"
            stroke="#ffd65c"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <g className="icon-up">
            {plate(35, "#1d1f2e", "#0d0e16")}
            <path d="M29 35 60 20.3 91 35 60 49.7Z" fill="#4a63f5" />
            <path
              d="M50 35.5 66 28"
              stroke="#fff"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </g>
        </svg>
      );
    case "sidewalk":
      return (
        <svg {...box}>
          <path d="M0 91h120v29H0Z" fill="#555868" />
          <path
            d="M-6 107h22M38 107h22M82 107h22"
            stroke="#fff"
            strokeWidth="4"
          />
          <g className="icon-drive" transform="translate(9 23) scale(.68)">
            <path d="M104 25 101 9" stroke="#5c6176" strokeWidth="3" />
            <ellipse cx="99" cy="7" rx="7" ry="4.5" fill="#5c6176" />
            <path
              d="M106 26 93 21"
              stroke="#22242f"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d="M101 64c3-9 13-13 23-10 9 3 15 10 16 19h-11c-2-6-8-9-14-7l-13 6Z"
              fill="#b83029"
            />
            <path
              d="M8 70c0-18 12-27 30-27h28c6 0 9 3 10 9l2 13c.6 4 3 6 7 6h8l8-43c.7-4 4-6 7.5-5.3s5.6 4 5 7.5l-9 47c-.8 4.5-4 7-8 7H16c-5 0-8-4-8-14Z"
              fill="#d8433b"
            />
            <rect x="19" y="34" width="52" height="12" rx="6" fill="#22242f" />
            <ellipse cx="111" cy="32" rx="4" ry="6" fill="#ffe9a8" />
            <circle cx="33" cy="86" r="18" fill="#22242f" />
            <circle cx="33" cy="86" r="8" fill="#c3c7d1" />
            <circle cx="124" cy="86" r="18" fill="#22242f" />
            <circle cx="124" cy="86" r="8" fill="#c3c7d1" />
          </g>
        </svg>
      );
    case "sky":
      return (
        <svg {...box}>
          <g fill="#fff">
            <circle cx="24" cy="28" r="1.6" />
            <circle cx="50" cy="19" r="1.2" />
            <circle cx="40" cy="46" r="1.2" />
            <circle cx="105" cy="82" r="1.6" />
            <circle cx="80" cy="103" r="1.4" />
            <circle cx="13" cy="60" r="1.2" />
          </g>
          <path
            className="icon-path"
            pathLength="1"
            d="M20 92 44 70 67 82 89 38"
            fill="none"
            stroke="#fff"
            strokeOpacity=".7"
            strokeWidth="2.5"
          />
          <circle cx="20" cy="92" r="5.5" fill="#fff" />
          <circle cx="44" cy="70" r="5.5" fill="#fff" />
          <circle cx="67" cy="82" r="5.5" fill="#fff" />
          <path
            className="icon-star"
            d="M89 14c2.6 16 7 20.5 22 23-15 2.5-19.4 7-22 23-2.6-16-7-20.5-22-23 15-2.5 19.4-7 22-23Z"
            fill="#ffc95e"
          />
        </svg>
      );
    case "wallet":
      return (
        <svg {...box}>
          <g className="icon-up" transform="rotate(-6 60 44)">
            <rect x="17" y="20" width="86" height="50" rx="4" fill="#3f9d78" />
            <rect
              x="22"
              y="25"
              width="76"
              height="40"
              rx="2.5"
              fill="#fff"
              fillOpacity=".22"
            />
            <circle
              cx="60"
              cy="39"
              r="9"
              fill="none"
              stroke="#fff"
              strokeOpacity=".85"
              strokeWidth="2.5"
            />
          </g>
          <path d="M0 56h120v64H0Z" fill="#8f5e3f" />
          <path
            d="M3 65h114"
            stroke="#f3d3b4"
            strokeOpacity=".65"
            strokeWidth="2.5"
            strokeDasharray="6 5"
          />
          <circle cx="60" cy="90" r="7.5" fill="#e8bd62" />
        </svg>
      );
  }
}

/**
 * A project's icon. Without a toy it is the first letter of the title. It moves
 * when its link is pointed at, or with `greet` once when it scrolls into view.
 */
export function AppIcon({
  title,
  toy,
  greet,
}: {
  title: string;
  toy?: ToyName;
  greet?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className="app-icon"
      data-reveal={greet ? "icon" : undefined}
      style={toy ? { background: ICON_BACKGROUND[toy] } : undefined}
    >
      {toy ? <IconArt name={toy} /> : title.charAt(0)}
    </span>
  );
}
