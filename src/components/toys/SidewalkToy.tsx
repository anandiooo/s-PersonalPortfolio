"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";

import { Bike, Car, Cart, Person } from "@/components/toys/art";
import {
  around,
  begin,
  between,
  END,
  HOME,
  honks,
  later,
  park,
  plan,
  SIZE,
  STEP,
  THINGS,
  WALK,
  type Plan,
  type Spot,
  type Thing,
} from "@/components/toys/street";
import { useDrag } from "@/components/toys/useDrag";

const SHIRTS = ["#ffffff", "#f2b630", "#ef7d8e"];

/** Moments in one film of the street, and a few more in case the next is late. */
const LENGTH = 40;
const SPARE = 4;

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
  const newPlan = useRef<(() => void) | null>(null);

  useEffect(() => {
    live.current = route;
    newPlan.current?.();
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

  /**
   * The next moments are worked out ahead, and the browser plays them like a
   * film. Moving everyone from here on every frame kept a slow phone busy for as
   * long as the street was on screen.
   */
  useEffect(() => {
    const el = root.current;
    if (!el || width === 0 || !live.current) return;
    const people = [...el.querySelectorAll<HTMLElement>("[data-person]")];
    const cars = [...el.querySelectorAll<HTMLElement>("[data-car]")];
    for (const node of people) node.style.left = "0";

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // No movement: people stand along the way they would walk.
      const stand = () => {
        if (!live.current) return;
        const now = begin(width, live.current);
        now.people.forEach(({ x, y }, i) => {
          people[i].style.transform = `translate(${x}px, ${y}px)`;
        });
      };
      stand();
      newPlan.current = stand;
      return () => {
        newPlan.current = null;
      };
    }

    const step = STEP * 1000;
    let film = [begin(width, live.current)];
    let start = 0;
    let shown: Animation[] = [];
    let timer = 0;
    const playIn = (ms: number) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(play, ms);
    };
    const play = () => {
      if (!live.current) return;
      const now = Number(document.timeline.currentTime);

      // Go on from where everyone is by now.
      const at = Math.min(Math.max(0, now - start) / step, film.length - 1);
      const here = between(
        film[Math.floor(at)],
        film[Math.ceil(at)],
        at - Math.floor(at),
      );
      start = now;
      film = [around(here, width)];
      while (film.length <= LENGTH + SPARE)
        film.push(later(film[film.length - 1], live.current));

      // One film at a time, or the browser has to draw every frame itself.
      for (const old of shown) old.cancel();
      const show = (node: HTMLElement, transform: string[]) => {
        const animation = node.animate(
          { transform },
          { duration: (film.length - 1) * step, fill: "both" },
        );
        animation.startTime = start;
        return animation;
      };
      shown = [
        ...people.map((node, i) =>
          show(
            node,
            film.map(({ people }) => {
              const { x, y, turn } = people[i];
              return `translate(${x}px, ${y}px) rotate(${turn}rad)`;
            }),
          ),
        ),
        ...cars.map((node, i) =>
          show(
            node,
            film.map(({ cars }) => `translateX(${cars[i].x}px)`),
          ),
        ),
      ];

      // The next one starts when this one is over, or when a car honks or stops.
      const honking = film.map(({ cars }) => cars.map(honks).join());
      cars.forEach((node, i) =>
        node.toggleAttribute("data-honk", honks(film[0].cars[i])),
      );
      const other = honking.findIndex((now) => now !== honking[0]);
      const until = other > 0 ? Math.min(other, LENGTH) : LENGTH;
      playIn(until * step);
    };
    const observer = new IntersectionObserver(([entry]) => {
      window.clearTimeout(timer);
      // While something is dragged the plan changes all the time. Everyone looks
      // up five times a second.
      newPlan.current = entry.isIntersecting
        ? () => playIn(start + 200 - Number(document.timeline.currentTime))
        : null;
      if (entry.isIntersecting) play();
    });
    observer.observe(el);
    return () => {
      window.clearTimeout(timer);
      newPlan.current = null;
      observer.disconnect();
      for (const old of shown) old.cancel();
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
