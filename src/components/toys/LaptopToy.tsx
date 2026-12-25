"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

import { useDrag } from "@/components/toys/useDrag";

const START_SPIN = -34;

/** Bottom to top. `level` is how far a part travels, the middle one stays put. */
const PARTS = [
  {
    id: "case",
    name: "Case",
    inside: "Aluminium. It can be melted and used again.",
  },
  {
    id: "battery",
    name: "Battery",
    inside: "Lithium and cobalt. Never bin it. It can catch fire.",
  },
  { id: "board", name: "Motherboard", inside: "Copper, tin, a little gold." },
  { id: "keys", name: "Keyboard", inside: "Mostly plastic." },
  { id: "screen", name: "Screen", inside: "Glass, with a trace of indium." },
] as const;

type PartId = (typeof PARTS)[number]["id"];

function Keys() {
  const rows = [13, 13, 12, 11];
  return (
    <>
      <rect width="380" height="260" rx="18" fill="#d7dae2" />
      <rect x="26" y="20" width="328" height="126" rx="8" fill="#22242f" />
      {rows.map((count, r) => {
        const w = (316 - (count - 1) * 4) / count;
        return Array.from({ length: count }, (_, i) => (
          <rect
            key={`${r}-${i}`}
            x={32 + i * (w + 4)}
            y={26 + r * 23.5}
            width={w}
            height="19.5"
            rx="4"
            fill="#3a3d4d"
          />
        ));
      })}
      <rect x="32" y="120" width="60" height="19.5" rx="4" fill="#3a3d4d" />
      <rect x="96" y="120" width="176" height="19.5" rx="4" fill="#3a3d4d" />
      <rect x="276" y="120" width="72" height="19.5" rx="4" fill="#3a3d4d" />
      <rect x="125" y="162" width="130" height="80" rx="10" fill="#c6cad4" />
    </>
  );
}

function Board() {
  return (
    <>
      <path
        d="M14 0h352a14 14 0 0 1 14 14v92a14 14 0 0 1-14 14h-70l-14 18H196l-12-18H14a14 14 0 0 1-14-14V14A14 14 0 0 1 14 0Z"
        fill="#17695a"
      />
      <g fill="none" stroke="#2f9079" strokeWidth="1.6">
        <path d="M120 24h50l12 12h40M120 34h44l12 12h46M120 98h60l10-10h32M300 26v26l14 14v36M312 26v20l16 16v40M222 104h40l10 12" />
      </g>
      {/* Copper: heat pipe from the processor to the fan. */}
      <path
        d="M60 60C104 60 120 84 160 78s48-14 86-14"
        fill="none"
        stroke="#c9763f"
        strokeWidth="13"
        strokeLinecap="round"
      />
      <path
        d="M60 57C104 57 120 81 160 75s48-14 86-14"
        fill="none"
        stroke="#eaa573"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="54" cy="60" r="42" fill="#22242f" />
      <rect x="222" y="40" width="52" height="48" rx="5" fill="#c9763f" />
      <rect x="230" y="47" width="36" height="34" rx="3" fill="#22242f" />
      <rect x="296" y="16" width="66" height="13" rx="2" fill="#22242f" />
      <rect x="296" y="72" width="66" height="34" rx="3" fill="#22242f" />
      <g fill="#e6b84c">
        {Array.from({ length: 11 }, (_, i) => (
          <rect key={i} x={298 + i * 5.8} y="106" width="3.4" height="9" />
        ))}
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x={202 + i * 6.4} y="126" width="3.6" height="9" />
        ))}
      </g>
      <g fill="#c9cdd8">
        <rect x="132" y="14" width="14" height="8" rx="1.5" />
        <rect x="152" y="14" width="14" height="8" rx="1.5" />
        <rect x="186" y="14" width="20" height="10" rx="1.5" />
      </g>
    </>
  );
}

/** Lies on the board as its own picture, so turning it redraws nothing else. */
function Fan() {
  return (
    <svg aria-hidden="true" viewBox="-42 -42 84 84" className="laptop-fan">
      {Array.from({ length: 9 }, (_, i) => (
        <path
          key={i}
          d="M0 0C4-14 14-26 24-28 22-16 16-6 0 0Z"
          transform={`rotate(${i * 40})`}
          fill="#4a4e61"
        />
      ))}
      <circle r="9" fill="#7b8094" />
    </svg>
  );
}

const ART: Record<PartId, { box: [number, number]; art: ReactNode }> = {
  case: {
    box: [380, 260],
    art: (
      <>
        <rect width="380" height="260" rx="18" fill="#c3c7d1" />
        <rect x="12" y="12" width="356" height="236" rx="10" fill="#aeb3c0" />
        <path d="M12 140h356M130 140v108M250 140v108" stroke="#9aa0af" />
        {[22, 190, 358].map((x) =>
          [22, 238].map((y) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="4.5" fill="#7f8596" />
          )),
        )}
      </>
    ),
  },
  battery: {
    box: [330, 104],
    art: (
      <>
        <rect width="330" height="104" rx="10" fill="#2b2e3b" />
        {[8, 114, 220].map((x) => (
          <rect
            key={x}
            x={x}
            y="8"
            width="102"
            height="88"
            rx="6"
            fill="#3b3f4f"
          />
        ))}
        <path d="m170 26-20 30h13l-5 22 22-31h-14l4-21Z" fill="#ffd65c" />
        <path d="M22 26h50M22 36h34M234 26h60M234 36h42" stroke="#717689" />
      </>
    ),
  },
  board: { box: [380, 138], art: <Board /> },
  keys: { box: [380, 260], art: <Keys /> },
  screen: { box: [380, 260], art: null },
};

/** Pull a laptop apart with the slider, turn it by dragging. */
export function LaptopToy() {
  const root = useRef<HTMLDivElement>(null);
  // Open in the server HTML, so the parts can be read without JavaScript.
  const [open, setOpen] = useState(1);
  const opening = useRef(0);
  const spin = useRef({ now: START_SPIN, from: START_SPIN, speed: 0, last: 0 });
  const gliding = useRef(0);

  const turn = (degrees: number) => {
    spin.current.now = degrees;
    const parts = root.current?.querySelectorAll<HTMLElement>(
      ".laptop-part, .laptop-edge, .laptop-shadow",
    );
    for (const part of parts ?? [])
      part.style.setProperty("--spin", `${degrees}deg`);
  };

  // Closed until it is scrolled into view, then it opens by itself, once.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let closed = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          closed = true;
          setOpen(0);
          return;
        }
        observer.disconnect();
        if (!closed) return;
        const start = performance.now() + 250;
        const step = (now: number) => {
          const t = Math.min(1, Math.max(0, (now - start) / 1700));
          setOpen(t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
          if (t < 1) opening.current = requestAnimationFrame(step);
        };
        opening.current = requestAnimationFrame(step);
      },
      { threshold: 0.4 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(opening.current);
      cancelAnimationFrame(gliding.current);
    };
  }, []);

  const drag = useDrag({
    onStart() {
      cancelAnimationFrame(gliding.current);
      spin.current.from = spin.current.now;
      spin.current.last = spin.current.now;
    },
    onMove(dx) {
      const next = spin.current.from - dx * 0.45;
      spin.current.speed = next - spin.current.last;
      spin.current.last = next;
      turn(next);
    },
    onEnd() {
      const glide = () => {
        spin.current.speed *= 0.94;
        turn(spin.current.now + spin.current.speed);
        if (Math.abs(spin.current.speed) > 0.05)
          gliding.current = requestAnimationFrame(glide);
      };
      glide();
    },
  });

  const percent = Math.round(open * 100);
  const moves = { "--open": open } as CSSProperties;

  return (
    <div ref={root} className="laptop">
      <div className="laptop-scene" {...drag}>
        <div className="laptop-shadow" style={moves} />
        {PARTS.map((part, i) => {
          const [w, h] = ART[part.id].box;
          return (
            <div
              key={part.id}
              className="laptop-part"
              data-part={part.id}
              style={
                {
                  ...moves,
                  "--level": i - 2,
                  "--w": w,
                  "--h": h,
                } as CSSProperties
              }
            >
              <span className="laptop-edge" />
              <span className="laptop-edge" />
              <div className="laptop-face">
                {part.id === "screen" ? (
                  <div aria-hidden="true" className="laptop-screen">
                    <span>Reinstalling</span>
                    <span className="laptop-progress" style={moves} />
                    <span>{percent}%</span>
                  </div>
                ) : (
                  <svg aria-hidden="true" viewBox={`0 0 ${w} ${h}`}>
                    {ART[part.id].art}
                  </svg>
                )}
                {part.id === "board" ? <Fan /> : null}
              </div>
            </div>
          );
        })}
      </div>
      <dl className="laptop-names">
        {PARTS.map((part, i) => (
          <div
            key={part.id}
            style={{ ...moves, "--level": i - 2 } as CSSProperties}
          >
            <dt>{part.name}</dt>
            <dd>{part.inside}</dd>
          </div>
        ))}
      </dl>
      <label className="toy-slider">
        <span>Take it apart</span>
        <input
          type="range"
          min="0"
          max="100"
          style={moves}
          value={percent}
          onChange={(event) => {
            cancelAnimationFrame(opening.current);
            setOpen(Number(event.target.value) / 100);
          }}
        />
      </label>
    </div>
  );
}
