import { Note } from "@/components/toys/art";
import type { ToyName } from "@/lib/schema";

const WAVE = [22, 46, 74, 52, 88, 60, 96, 66, 40, 70, 34, 18];

/** The object each toy is about, drawn small for the first screen. */
export function ToyIcon({ name }: { name: ToyName }) {
  switch (name) {
    case "echo":
      return (
        <svg aria-hidden="true" viewBox="0 0 150 100">
          {WAVE.map((h, i) => (
            <rect
              key={i}
              x={3 + i * 12.4}
              y={50 - h / 2}
              width="7.500"
              height={h}
              rx="3.750"
              fill="#3d5afe"
            />
          ))}
        </svg>
      );
    case "laptop":
      return (
        <svg aria-hidden="true" viewBox="0 0 180 118">
          <rect x="24" y="4" width="132" height="90" rx="9" fill="#22242f" />
          <rect x="30" y="10" width="120" height="76" rx="4" fill="#2f4ad0" />
          <rect
            x="60"
            y="50"
            width="60"
            height="6"
            rx="3"
            fill="#fff"
            fillOpacity=".3"
          />
          <rect x="60" y="50" width="38" height="6" rx="3" fill="#fff" />
          <path
            d="M90 26a9 9 0 1 1-8.500 6M90 21v10l-6-5Z"
            fill="none"
            stroke="#fff"
            strokeWidth="2.600"
            strokeLinejoin="round"
          />
          <path
            d="M4 96h172v4a12 12 0 0 1-12 12H16A12 12 0 0 1 4 100Z"
            fill="#c3c7d1"
          />
          <path d="M72 96h36a5 5 0 0 1-5 5H77a5 5 0 0 1-5-5Z" fill="#9aa0af" />
        </svg>
      );
    case "sidewalk":
      return (
        <svg aria-hidden="true" viewBox="0 0 150 106">
          <path d="M104 25 101 9" stroke="#8f94a6" strokeWidth="3" />
          <ellipse cx="99" cy="7" rx="7" ry="4.500" fill="#8f94a6" />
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
            d="M8 70c0-18 12-27 30-27h28c6 0 9 3 10 9l2 13c.6 4 3 6 7 6h8l8-43c.7-4 4-6 7.500-5.300s5.600 4 5 7.500l-9 47c-.8 4.500-4 7-8 7H16c-5 0-8-4-8-14Z"
            fill="#d8433b"
          />
          <rect x="19" y="34" width="52" height="12" rx="6" fill="#22242f" />
          <ellipse cx="111" cy="32" rx="4" ry="6" fill="#ffe9a8" />
          <rect x="6" y="54" width="6" height="10" rx="3" fill="#ffb9ae" />
          {[33, 124].map((x) => (
            <g key={x}>
              <circle cx={x} cy="86" r="18" fill="#22242f" />
              <circle cx={x} cy="86" r="8" fill="#c3c7d1" />
            </g>
          ))}
        </svg>
      );
    case "sky":
      return (
        <svg aria-hidden="true" viewBox="0 0 150 110">
          <path
            d="M14 88 52 62l34 14 36-46"
            fill="none"
            stroke="#8f8fd0"
            strokeWidth="2.500"
            strokeLinecap="round"
            strokeDasharray="1 7"
          />
          <circle cx="14" cy="88" r="6" fill="#5b57c7" />
          <circle cx="52" cy="62" r="6" fill="#5b57c7" />
          <circle cx="86" cy="76" r="6" fill="#5b57c7" />
          <path
            d="M122 2c3 19 8 25 26 28-18 3-23 9-26 28-3-19-8-25-26-28 18-3 23-9 26-28Z"
            fill="#f2a93b"
          />
        </svg>
      );
    case "wallet":
      return <Note value="100.000" colour="#cf4a4e" />;
  }
}
