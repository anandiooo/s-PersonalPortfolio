"use client";

import { useId, useState, type CSSProperties } from "react";

type Point = [number, number];

/**
 * Four example paths. The real app asks a language model for them.
 * `wide` and `narrow` place the six stars, in percent of the sky.
 */
const PATHS: {
  like: string;
  job: string;
  steps: string[];
  wide: Point[];
  narrow: Point[];
}[] = [
  {
    like: "Drawing",
    job: "Product designer",
    steps: [
      "Sketching",
      "Colour and type",
      "Figma",
      "Asking users",
      "A portfolio",
    ],
    wide: [
      [12, 66],
      [25, 40],
      [39, 58],
      [54, 32],
      [69, 50],
      [86, 22],
    ],
    narrow: [
      [24, 78],
      [66, 68],
      [30, 56],
      [70, 45],
      [32, 33],
      [66, 20],
    ],
  },
  {
    like: "Numbers",
    job: "Data analyst",
    steps: ["Statistics", "Spreadsheets", "SQL", "Charts", "Explaining it"],
    wide: [
      [11, 70],
      [27, 62],
      [41, 48],
      [55, 52],
      [70, 32],
      [87, 20],
    ],
    narrow: [
      [26, 78],
      [62, 70],
      [34, 57],
      [72, 48],
      [36, 35],
      [64, 20],
    ],
  },
  {
    like: "Taking things apart",
    job: "Software engineer",
    steps: ["Logic", "Python", "Git", "Databases", "One real app"],
    wide: [
      [11, 34],
      [25, 50],
      [40, 42],
      [52, 64],
      [71, 56],
      [86, 26],
    ],
    narrow: [
      [30, 78],
      [70, 66],
      [26, 57],
      [64, 46],
      [28, 34],
      [68, 20],
    ],
  },
  {
    like: "Meeting people",
    job: "Product manager",
    steps: [
      "Listening",
      "Clear writing",
      "Planning",
      "Presenting",
      "Leading a team",
    ],
    wide: [
      [11, 60],
      [26, 34],
      [42, 24],
      [57, 44],
      [71, 62],
      [87, 34],
    ],
    narrow: [
      [24, 78],
      [60, 67],
      [28, 57],
      [70, 47],
      [38, 34],
      [68, 20],
    ],
  },
];

/** Higher than both neighbours, so the line leaves it downwards. */
function isPeak(points: Point[], i: number) {
  const [before, here, after] = [points[i - 1], points[i], points[i + 1]];
  return !!before && !!after && here[1] < before[1] && here[1] < after[1];
}

/** Background stars, spread with the golden ratio so the sky never repeats. */
const DUST = Array.from({ length: 90 }, (_, i) => ({
  x: Math.round((i * 731.8) % 1184),
  y: Math.round((i * 211.3 + ((i * i * 7) % 61)) % 440),
  r: 0.7 + (i % 4) * 0.35,
}));
/** Most stars are still. Two small groups twinkle, each as one picture. */
const LAYERS = [0, 1, 2].map((layer) =>
  DUST.filter((_, i) => (i % 7 ? 0 : 1 + ((i / 7) % 2)) === layer),
);

/** Pick something you like and the stars line up into a path to a job. */
export function SkyToy() {
  const [pick, setPick] = useState(2);
  const name = useId();
  const path = PATHS[pick];
  const stars = [...path.steps, path.job];
  const line = (points: Point[]) => points.map((p) => p.join(",")).join(" ");

  return (
    <div className="stage sky">
      {LAYERS.map((dots, layer) => (
        <svg
          key={layer}
          aria-hidden="true"
          className="sky-dust"
          data-blink={layer || undefined}
          viewBox="0 0 1184 600"
          preserveAspectRatio="xMidYMin slice"
        >
          {dots.map((dot) => (
            <circle key={dot.x} cx={dot.x} cy={dot.y} r={dot.r} />
          ))}
        </svg>
      ))}
      <span key={`fall-${pick}`} aria-hidden="true" className="sky-fall" />
      <svg
        aria-hidden="true"
        className="sky-hill"
        viewBox="0 0 1184 170"
        preserveAspectRatio="xMidYMax slice"
      >
        <path
          d="M-1400 96C-900 20-400 200 0 120 190 66 330 60 520 92s360 44 664-26c420-90 900 90 1400 30v74h-3984Z"
          fill="#1a1d44"
        />
        <path
          d="M-1400 130C-900 170-400 200 0 150c240-44 420-60 620-34s380 22 564-14c420-80 900 60 1400 20v48h-3984Z"
          fill="#0b0d22"
        />
        <g transform="translate(592 111) scale(1.45)">
          <g
            fill="none"
            stroke="#0b0d22"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M-3-22-17 1" strokeWidth="5" />
            <path d="M-1 0 14-15 25 2" strokeWidth="8" />
          </g>
          <path d="M-9-30Q-15-12-9 4H6Q3-14 2-29Z" fill="#0b0d22" />
          <circle cx="-5" cy="-38" r="8.500" fill="#0b0d22" />
        </g>
      </svg>
      <fieldset className="sky-likes">
        <legend>What do you like?</legend>
        {PATHS.map((option, i) => (
          <label key={option.like}>
            <input
              type="radio"
              name={name}
              checked={i === pick}
              onChange={() => setPick(i)}
            />
            <span>{option.like}</span>
          </label>
        ))}
      </fieldset>
      <div className="sky-map">
        {(["wide", "narrow"] as const).map((size) => (
          <svg
            key={`${size}-${pick}`}
            aria-hidden="true"
            className="sky-line"
            data-size={size}
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <polyline
              points={line(path[size])}
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        ))}
        <ol
          aria-live="polite"
          aria-label={`From ${path.like.toLowerCase()} to ${path.job.toLowerCase()}`}
        >
          {stars.map((label, i) => (
            <li
              key={i}
              data-job={i === stars.length - 1 || undefined}
              data-peak={isPeak(path.wide, i) || undefined}
              style={
                {
                  "--x": path.wide[i][0],
                  "--y": path.wide[i][1],
                  "--nx": path.narrow[i][0],
                  "--ny": path.narrow[i][1],
                  "--i": i,
                } as CSSProperties
              }
            >
              <span key={label}>{label}</span>
            </li>
          ))}
        </ol>
      </div>
      <p className="toy-note">Four example paths. The real app asks Gemini.</p>
    </div>
  );
}
