"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";

import { Bike, Car, Cart, Person } from "@/components/toys/art";
import { useDrag } from "@/components/toys/useDrag";

/** The street from top to bottom, in pixels: parking, sidewalk, road. */
const WALK = 132;
const LINE = 218;
const ROAD = 304;
const END = 500;
const BAY = 66;
/** Where the cars drive, and half a car. */
const LANE = [326, 400] as const;
const CAR = 84;

const CELL = 12;
const ROWS = Math.floor((END - WALK) / CELL);
/** Half a person, plus the room they like to keep. */
const BODY = 17;
const SIZE = { bike: [104, 38], cart: [112, 64] } as const;

/** `at` is a share of the street's width and `dx` pixels from there. */
type Spot = {
  at: number;
  dx: number;
  y: number;
  turn: number;
  parked: boolean;
};
type Thing = Omit<Spot, "parked"> & {
  kind: keyof typeof SIZE;
  name: string;
  colour: string;
  /** Shown from this street width up. */
  from: 0 | 720 | 1100;
};

const THINGS: Thing[] = [
  {
    kind: "bike",
    name: "Red motorbike",
    colour: "#d8433b",
    at: 0.21,
    dx: -26,
    y: 180,
    turn: 97,
    from: 0,
  },
  {
    kind: "bike",
    name: "Blue motorbike",
    colour: "#2f62d9",
    at: 0.21,
    dx: 28,
    y: 254,
    turn: 81,
    from: 0,
  },
  {
    kind: "cart",
    name: "Green food cart",
    colour: "#1f8a70",
    at: 0.68,
    dx: -18,
    y: 188,
    turn: 5,
    from: 0,
  },
  {
    kind: "bike",
    name: "White motorbike",
    colour: "#f3f3f6",
    at: 0.68,
    dx: 32,
    y: 254,
    turn: 95,
    from: 0,
  },
  {
    kind: "bike",
    name: "Grey motorbike",
    colour: "#3a3d4d",
    at: 0.44,
    dx: -30,
    y: 180,
    turn: 84,
    from: 720,
  },
  {
    kind: "cart",
    name: "Orange food cart",
    colour: "#e0762e",
    at: 0.44,
    dx: 22,
    y: 256,
    turn: -5,
    from: 720,
  },
  {
    kind: "bike",
    name: "Purple motorbike",
    colour: "#8a5bd6",
    at: 0.9,
    dx: -28,
    y: 178,
    turn: 101,
    from: 1100,
  },
  {
    kind: "bike",
    name: "Dark red motorbike",
    colour: "#9e2a3a",
    at: 0.9,
    dx: 24,
    y: 252,
    turn: 86,
    from: 1100,
  },
];
const HOME: Spot[] = THINGS.map(({ at, dx, y, turn }) => ({
  at,
  dx,
  y,
  turn,
  parked: false,
}));

const SHIRTS = ["#ffffff", "#f2b630", "#ef7d8e"];
const rowOf = (y: number) =>
  Math.min(ROWS - 1, Math.max(0, Math.floor((y - WALK) / CELL)));
const yOf = (row: number) => WALK + (row + 0.5) * CELL;

/** The free parking bay closest to `x`, a share of the street's width. */
function park(x: number, i: number, spots: Spot[], bays: number): Spot {
  const taken = new Set(
    spots
      .filter((spot, j) => j !== i && spot.parked)
      .map((spot) => Math.floor(spot.at * bays)),
  );
  const free = Array.from({ length: bays }, (_, bay) => bay)
    .filter((bay) => !taken.has(bay))
    .map((bay) => (bay + 0.5) / bays)
    .sort((a, b) => Math.abs(a - x) - Math.abs(b - x));
  return { at: free[0] ?? x, dx: 0, y: BAY, turn: 90, parked: true };
}

/**
 * The cheapest way along the street, left to right. Walking on the road costs
 * seven times more than on the sidewalk, so people only do it when they must.
 * `next` says which row to step to from every cell.
 */
function plan(width: number, spots: Spot[]) {
  const cols = Math.ceil(width / CELL) + 1;
  const cost = new Float32Array(cols * ROWS);
  for (let c = 0; c < cols; c += 1)
    for (let r = 0; r < ROWS; r += 1) {
      const y = yOf(r);
      cost[c * ROWS + r] =
        y > ROAD - 8 ? 7 + (y - ROAD) / 90 : 1 + Math.abs(y - LINE) / 130;
    }

  /** Where something left on the road starts, for the cars. */
  const inLane: number[] = [];
  THINGS.forEach((thing, i) => {
    if (width < thing.from) return;
    const spot = spots[i];
    const [length, across] = SIZE[thing.kind];
    const angle = (spot.turn * Math.PI) / 180;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const cx = spot.at * width + spot.dx;
    const half = (Math.abs(sin) * length + Math.abs(cos) * across) / 2;
    if (spot.y + half > LANE[0] && spot.y - half < LANE[1])
      inLane.push(cx - (Math.abs(cos) * length + Math.abs(sin) * across) / 2);
    const reach = length / 2 + BODY;
    const first = Math.max(0, Math.floor((cx - reach) / CELL));
    const last = Math.min(cols - 1, Math.ceil((cx + reach) / CELL));
    for (let c = first; c <= last; c += 1)
      for (let r = 0; r < ROWS; r += 1) {
        const px = (c + 0.5) * CELL - cx;
        const py = yOf(r) - spot.y;
        const along = Math.abs(px * cos + py * sin);
        const aside = Math.abs(py * cos - px * sin);
        if (along < reach && aside < across / 2 + BODY)
          cost[c * ROWS + r] += 1000;
      }
  });

  const total = cost.slice();
  const next = new Int8Array(cols * ROWS);
  for (let c = cols - 2; c >= 0; c -= 1)
    for (let r = 0; r < ROWS; r += 1) {
      let best = Infinity;
      for (let d = -2; d <= 2; d += 1) {
        const to = r + d;
        if (to < 0 || to >= ROWS) continue;
        const here = total[(c + 1) * ROWS + to] + Math.abs(d) * 0.8;
        if (here < best) {
          best = here;
          next[c * ROWS + r] = to;
        }
      }
      total[c * ROWS + r] += best;
    }

  // The walk itself, softened so it turns like a person and not like a grid.
  const rows: number[] = [];
  let row = rowOf(LINE);
  for (let c = 0; c < cols; c += 1) {
    rows.push(yOf(row));
    row = next[c * ROWS + row];
  }
  const ys = rows.map((_, i) => {
    const near = rows.slice(Math.max(0, i - 2), i + 3);
    return near.reduce((sum, y) => sum + y, 0) / near.length;
  });

  let safe = "";
  let unsafe = "";
  let detours = 0;
  let onRoad = 0;
  ys.forEach((y, i) => {
    if (i === 0) return;
    const step = `M${(i - 0.5) * CELL} ${ys[i - 1].toFixed(1)}L${(i + 0.5) * CELL} ${y.toFixed(1)}`;
    if (y > ROAD) {
      unsafe += step;
      onRoad += 1;
      if (ys[i - 1] <= ROAD) detours += 1;
    } else safe += step;
  });

  return {
    next,
    ys,
    inLane,
    safe,
    unsafe,
    detours,
    walkable: Math.round(100 * (1 - onRoad / (ys.length - 1))),
  };
}

type Plan = ReturnType<typeof plan>;

function Obstacle({
  thing,
  spot,
  onChange,
  onPark,
  onTap,
}: {
  thing: Thing;
  spot: Spot;
  onChange: (spot: Spot) => void;
  onPark: () => void;
  onTap: () => void;
}) {
  const [held, setHeld] = useState(false);
  const from = useRef(spot);
  const drag = useDrag({
    onStart() {
      from.current = spot;
      setHeld(true);
    },
    onMove(dx, dy) {
      onChange({
        ...from.current,
        dx: from.current.dx + dx,
        y: Math.min(END - 40, Math.max(48, from.current.y + dy)),
        parked: false,
      });
    },
    onEnd() {
      setHeld(false);
      // Dropped in the parking area: line it up.
      if (spot.y < WALK - 8) onPark();
    },
    onTap,
  });
  const [length, across] = SIZE[thing.kind];

  return (
    <button
      type="button"
      className="street-thing"
      data-from={thing.from}
      data-held={held || undefined}
      aria-pressed={spot.parked}
      aria-label={`${thing.name}, parked off the sidewalk`}
      style={
        {
          left: `calc(${spot.at * 100}% + ${spot.dx}px)`,
          top: spot.y,
          width: length,
          height: across,
          "--turn": `${spot.turn}deg`,
        } as CSSProperties
      }
      {...drag}
    >
      {thing.kind === "bike" ? (
        <Bike colour={thing.colour} />
      ) : (
        <Cart colour={thing.colour} />
      )}
    </button>
  );
}

/** Drag the motorbikes and carts away, and people stop walking in traffic. */
export function SidewalkToy() {
  const root = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [spots, setSpots] = useState(HOME);
  const route = useMemo(
    () => (width > 0 ? plan(width, spots) : null),
    [width, spots],
  );
  const live = useRef<Plan | null>(null);

  useEffect(() => {
    live.current = route;
  }, [route]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.round(entry.contentRect.width)),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // People follow the plan. Cars brake for whoever, or whatever, is in front.
  useEffect(() => {
    const el = root.current;
    if (!el || width === 0) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const people = [...el.querySelectorAll<HTMLElement>("[data-person]")].map(
      (node, i) => ({ node, x: width * (0.04 + i * 0.33), y: LINE, turn: 0 }),
    );
    const cars = [...el.querySelectorAll<HTMLElement>("[data-car]")].map(
      (node, i) => ({ node, x: -200 - i * 520, speed: 150, waited: 0 }),
    );

    let placed = false;
    const move = (dt: number) => {
      const now = live.current;
      if (!now) return;
      if (!placed) {
        placed = true;
        for (const person of people)
          person.y = now.ys[Math.floor(person.x / CELL)] ?? LINE;
      }
      for (const person of people) {
        const c = Math.max(0, Math.floor(person.x / CELL));
        let row = rowOf(person.y);
        for (let k = 0; k < 3; k += 1)
          row = now.next[Math.min(c + k, now.ys.length - 2) * ROWS + row];
        const dy = Math.max(-95, Math.min(95, (yOf(row) - person.y) * 3.2));
        const dx = 48 - Math.abs(dy) * 0.2;
        // Nobody steps off the curb into the side of a car.
        const waits =
          yOf(row) > ROAD - 8 &&
          Math.abs(person.y - ROAD + 24) < 16 &&
          cars.some((car) => Math.abs(person.x - car.x) < CAR + 32);
        if (!waits) {
          person.x += dx * dt;
          person.y += dy * dt;
        }
        person.turn += (Math.atan2(dy, dx) - person.turn) * Math.min(1, dt * 8);
        if (person.x > width + 24) {
          person.x = -24;
          person.y = LINE;
        }
        person.node.style.transform = `translate(${person.x}px, ${person.y}px) rotate(${person.turn}rad)`;
      }
      for (const car of cars) {
        let gap = Infinity;
        const front = car.x + CAR;
        for (const person of people)
          if (person.y > ROAD - 26 && person.x > front + 12)
            gap = Math.min(gap, person.x - front - 40);
        for (const edge of now.inLane)
          if (edge > car.x) gap = Math.min(gap, edge - front);
        for (const other of cars)
          if (other !== car && other.x > car.x)
            gap = Math.min(gap, other.x - front - 106);
        const want = 170 * Math.max(0, Math.min(1, (gap - 20) / 130));
        car.speed += (want - car.speed) * Math.min(1, dt * 5);
        car.x += car.speed * dt;
        car.waited = car.speed < 70 && car.x > 0 ? car.waited + dt : 0;
        car.node.toggleAttribute(
          "data-honk",
          car.waited > 0.5 && car.waited % 2.6 < 1.6,
        );
        if (car.x > width + 200) {
          const back = Math.min(...cars.map((other) => other.x));
          car.x = Math.min(-200, back - 260) - Math.random() * 300;
        }
        car.node.style.transform = `translateX(${car.x}px)`;
      }
    };

    for (const { node } of people) node.style.left = "0";
    if (still) {
      // No movement: people stand along the way they would walk.
      const place = () => {
        const now = live.current;
        for (const person of people) {
          const c = Math.floor(person.x / CELL);
          person.y = now?.ys[c] ?? LINE;
          person.node.style.transform = `translate(${person.x}px, ${person.y}px)`;
        }
      };
      place();
      const timer = window.setInterval(place, 400);
      return () => window.clearInterval(timer);
    }

    let frame = 0;
    let before = 0;
    const loop = (now: number) => {
      move(Math.min(0.05, (now - before) / 1000));
      before = now;
      frame = requestAnimationFrame(loop);
    };
    move(0);
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting) return;
      before = performance.now();
      frame = requestAnimationFrame(loop);
    });
    observer.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [width]);

  const change = (i: number, spot: Spot) =>
    setSpots((all) => all.map((old, j) => (j === i ? spot : old)));
  const putAway = (i: number) => {
    const bays = THINGS.filter((thing) => width >= thing.from).length;
    const { at, dx } = spots[i];
    change(i, park(at + dx / Math.max(1, width), i, spots, bays));
  };
  const moved = spots.some((spot, i) => spot !== HOME[i]);
  const detours = route?.detours ?? 0;

  return (
    <div ref={root} className="stage street">
      <div className="street-parking" />
      <div className="street-walk" />
      <div className="street-road" />
      {route ? (
        <svg
          aria-hidden="true"
          className="street-route"
          width={width}
          height={END}
        >
          <path d={route.safe} stroke="#ffffff" />
          <path d={route.unsafe} stroke="#ff6b57" />
        </svg>
      ) : null}
      {[
        { colour: "#4fb3cf", van: true },
        { colour: "#eceef3", van: false },
      ].map((car) => (
        <div
          key={car.colour}
          aria-hidden="true"
          data-car
          className="street-car"
        >
          <Car {...car} />
          <span>tin tin!</span>
        </div>
      ))}
      {SHIRTS.map((shirt, i) => (
        <div
          key={shirt}
          aria-hidden="true"
          data-person
          className="street-person"
          style={{ left: `${10 + i * 36}%` }}
        >
          <Person shirt={shirt} />
        </div>
      ))}
      {THINGS.map((thing, i) => (
        <Obstacle
          key={i}
          thing={thing}
          spot={spots[i]}
          onChange={(spot) => change(i, spot)}
          onPark={() => putAway(i)}
          onTap={() => (spots[i].parked ? change(i, HOME[i]) : putAway(i))}
        />
      ))}
      <div className="street-score">
        <p aria-live="polite">
          {/* One text. In two pieces it stops changing on a translated page. */}
          <strong>{`${route?.walkable ?? 73}% walkable.`}</strong>{" "}
          <span>
            {!moved
              ? "Drag the bikes and carts up to the parking."
              : detours > 0
                ? `People step into traffic ${detours} ${detours === 1 ? "time" : "times"}.`
                : "Nobody has to step into traffic."}
          </span>
        </p>
        {moved ? (
          <button
            type="button"
            onClick={({ detail }) => {
              setSpots(HOME);
              // This button goes away, so a keyboard goes on at the first bike.
              if (detail === 0) root.current?.querySelector("button")?.focus();
            }}
          >
            Put them back
          </button>
        ) : null}
      </div>
    </div>
  );
}
