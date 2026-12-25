import { describe, expect, it } from "vitest";

import {
  around,
  begin,
  between,
  HOME,
  later,
  park,
  plan,
  SIZE,
  STEP,
  THINGS,
  type Moment,
  type Spot,
} from "@/components/toys/street";

/** Two minutes on the street, moment by moment. */
function watch(width: number, spots: Spot[]) {
  const route = plan(width, spots);
  const moments: Moment[] = [begin(width, route)];
  while (moments.length < 120 / STEP)
    moments.push(later(around(moments[moments.length - 1], width), route));
  return moments;
}

describe.each([320, 360, 390, 768, 1280, 1440])("%i pixels wide", (width) => {
  const things = THINGS.map((_, i) => i).filter((i) => width >= THINGS[i].from);
  const putAway = (spots: Spot[], i: number) =>
    spots.with(i, park(spots[i].at, i, spots, things.length));

  /** The street as it is, and with any one thing parked by a visitor. */
  const streets = [HOME, ...things.map((i) => putAway(HOME, i))].map(
    (spots) => ({ spots, moments: watch(width, spots) }),
  );

  it("lets nobody walk through a bike or a cart", () => {
    for (const { spots, moments } of streets)
      for (const i of things) {
        const { at, dx, y, turn } = spots[i];
        const [length, across] = SIZE[THINGS[i].kind];
        const cos = Math.cos((turn * Math.PI) / 180);
        const sin = Math.sin((turn * Math.PI) / 180);
        const inside = moments.some(({ people }) =>
          people.some((person) => {
            const px = person.x - at * width - dx;
            const py = person.y - y;
            return (
              Math.abs(px * cos + py * sin) < length / 2 &&
              Math.abs(py * cos - px * sin) < across / 2
            );
          }),
        );
        expect(inside, THINGS[i].name).toBe(false);
      }
  });

  it("lets no car touch anyone", () => {
    for (const { moments } of streets) {
      const gaps = moments.flatMap(({ people, cars }) =>
        people
          .filter((person) => person.y > 316)
          .flatMap((person) => cars.map((car) => Math.abs(person.x - car.x))),
      );
      expect(Math.min(...gaps, 999)).toBeGreaterThan(94);
    }
  });

  it("lets nobody wait forever, not even with a bike on the road", () => {
    const blocked = things.map((i) =>
      watch(width, HOME.with(i, { ...HOME[i], at: 0.55, dx: 0, y: 340 })),
    );
    for (const moments of [...streets.map((s) => s.moments), ...blocked])
      for (const i of [0, 1, 2]) {
        let since = 0;
        let longest = 0;
        moments.forEach(({ people }, k) => {
          if (k > 0 && people[i].x !== moments[k - 1].people[i].x) since = k;
          longest = Math.max(longest, (k - since) * STEP);
        });
        expect(longest).toBeLessThan(10);
      }
  });

  it("is all walkable once everything is parked", () => {
    expect(plan(width, HOME).detours).toBeGreaterThan(0);
    expect(plan(width, things.reduce(putAway, HOME))).toMatchObject({
      walkable: 100,
      detours: 0,
    });
  });
});

it("parks in the closest free bay", () => {
  const first = park(0.4, 0, HOME, 4);
  expect(first).toMatchObject({ at: 0.375, parked: true });
  expect(park(0.4, 1, HOME.with(0, first), 4).at).toBe(0.625);
});

it("starts a new plan exactly where everyone is", () => {
  const [a, b] = watch(390, HOME).slice(100);
  expect(between(a, b, 0)).toEqual(between(a, a, 0.7));
  const x = (a.people[0].x + b.people[0].x) / 2;
  expect(between(a, b, 0.5).people[0].x).toBeCloseTo(x);
});
