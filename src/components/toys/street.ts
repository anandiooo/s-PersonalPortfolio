/**
 * The street of the Ngalangin toy, without the drawing: where things stand, how
 * people walk around them, and when cars brake.
 */

/** The street from top to bottom, in pixels: parking, sidewalk, road. */
export const WALK = 132;
const LINE = 218;
const ROAD = 304;
export const END = 500;
const BAY = 66;
/** Where the cars drive, and half a car. */
const LANE = [326, 400] as const;
const CAR = 84;

const CELL = 12;
const ROWS = Math.floor((END - WALK) / CELL);
/** Half a person, plus the room they like to keep. */
const BODY = 17;
export const SIZE = { bike: [104, 38], cart: [112, 64] } as const;

/** `at` is a share of the street's width and `dx` pixels from there. */
export type Spot = {
  at: number;
  dx: number;
  y: number;
  turn: number;
  parked: boolean;
};
export type Thing = Omit<Spot, "parked"> & {
  kind: keyof typeof SIZE;
  name: string;
  colour: string;
  /** Shown from this street width up. */
  from: 0 | 720 | 1100;
};

export const THINGS: Thing[] = [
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
export const HOME: Spot[] = THINGS.map(({ at, dx, y, turn }) => ({
  at,
  dx,
  y,
  turn,
  parked: false,
}));

const rowOf = (y: number) =>
  Math.min(ROWS - 1, Math.max(0, Math.floor((y - WALK) / CELL)));
const yOf = (row: number) => WALK + (row + 0.5) * CELL;

/** The free parking bay closest to `x`, a share of the street's width. */
export function park(x: number, i: number, spots: Spot[], bays: number): Spot {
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
export function plan(width: number, spots: Spot[]) {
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

export type Plan = ReturnType<typeof plan>;

/** Seconds between two moments. */
export const STEP = 0.05;

/** Everyone who moves, at one moment. */
export type Moment = {
  people: { x: number; y: number; turn: number }[];
  cars: { x: number; speed: number; waited: number }[];
};

/** People spread out along their way, and cars that are still out of sight. */
export function begin(width: number, { ys }: Plan): Moment {
  return {
    people: [0.04, 0.37, 0.7].map((at) => ({
      x: at * width,
      y: ys[Math.floor((at * width) / CELL)],
      turn: 0,
    })),
    cars: [-200, -720].map((x) => ({ x, speed: 150, waited: 0 })),
  };
}

/** The same street one `STEP` later. */
export function later({ people, cars }: Moment, { next, ys, inLane }: Plan) {
  const step = (c: number, row: number) =>
    next[Math.min(c, ys.length - 2) * ROWS + row];
  const away = (row: number) => Math.abs(yOf(row) - LINE);

  const walked = people.map((person) => {
    // Turn in time for what is ahead, but not back while still beside it.
    const c = Math.max(0, Math.floor(person.x / CELL));
    const near = step(c, rowOf(person.y));
    const far = step(c + 2, step(c + 1, near));
    const row = away(near) > away(far) ? near : far;
    // Nobody steps off the curb into the side of a car. Between the curb and a
    // car that stands still there is room for one.
    const beside = cars.filter((car) => Math.abs(person.x - car.x) < CAR + 32);
    const passing = beside.some((car) => car.speed > 5);
    const waits =
      passing && yOf(row) > ROAD - 8 && Math.abs(person.y - ROAD + 24) < 16;
    const y =
      beside.length > 0 && !passing ? Math.min(yOf(row), ROAD + 6) : yOf(row);
    const dy = Math.max(-95, Math.min(95, (y - person.y) * 3.2));
    const dx = 48 - Math.abs(dy) * 0.2;
    const turn = person.turn + (Math.atan2(dy, dx) - person.turn) * STEP * 8;
    return waits
      ? { ...person, turn, waits }
      : { x: person.x + dx * STEP, y: person.y + dy * STEP, turn, waits };
  });

  // Cars brake for whoever, or whatever, is in front. Not for people who let them
  // pass, or both would wait for each other forever.
  const driven = cars.map((car) => {
    const front = car.x + CAR;
    const gaps = [
      ...walked
        .filter(({ waits, y }) => !waits && y > ROAD - 26)
        .filter(({ x }) => x > front + 12)
        .map(({ x }) => x - 40),
      ...inLane.filter((edge) => edge > car.x),
      ...cars.filter((other) => other.x > car.x).map((other) => other.x - 106),
    ].map((edge) => edge - front);
    const want = 170 * Math.max(0, Math.min(1, (Math.min(...gaps) - 20) / 130));
    const speed = car.speed + (want - car.speed) * STEP * 5;
    const x = car.x + speed * STEP;
    return { x, speed, waited: speed < 70 && x > 0 ? car.waited + STEP : 0 };
  });

  return { people: walked, cars: driven };
}

/** Drivers honk after half a second, and then every now and then. */
export const honks = ({ waited }: Moment["cars"][number]) =>
  waited > 0.5 && waited % 2.6 < 1.6;

/** The street in between two moments. */
export function between(a: Moment, b: Moment, part: number): Moment {
  const mix = (from: number, to: number) => from + (to - from) * part;
  return {
    people: a.people.map(({ x, y, turn }, i) => ({
      x: mix(x, b.people[i].x),
      y: mix(y, b.people[i].y),
      turn: mix(turn, b.people[i].turn),
    })),
    cars: a.cars.map(({ x, speed, waited }, i) => ({
      x: mix(x, b.cars[i].x),
      speed: mix(speed, b.cars[i].speed),
      waited: mix(waited, b.cars[i].waited),
    })),
  };
}

/** Whoever left the street on the right comes back on the left. */
export function around({ people, cars }: Moment, width: number): Moment {
  const last = Math.min(...cars.map((car) => car.x));
  return {
    people: people.map((person) =>
      person.x > width + 24 ? { ...person, x: -24, y: LINE } : person,
    ),
    cars: cars.map((car) =>
      car.x > width + 200
        ? { ...car, x: Math.min(-200, last - 260) - Math.random() * 300 }
        : car,
    ),
  };
}
