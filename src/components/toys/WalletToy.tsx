"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";

import { Note } from "@/components/toys/art";
import { useDrag } from "@/components/toys/useDrag";

const NOTES = [
  { value: 100_000, colour: "#b3363b" },
  { value: 50_000, colour: "#2f5fb5" },
  { value: 20_000, colour: "#1c744b" },
  { value: 10_000, colour: "#754fab" },
  { value: 5_000, colour: "#8a5a21" },
];
const MAX = 9;
const LUNCH = 75_000;

/** "75.000". Doing it here saves a slow phone 50 ms of loading language data. */
const plain = (value: number) => String(value).replace(/\B(?=(\d{3})+$)/g, ".");
const rupiah = (value: number) => `Rp${plain(value)}`;
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

type Held = { id: number; value: number; colour: string };
type Message = {
  id: number;
  from: "you" | "chiro";
  /** The answer in a word or two. */
  short?: string;
  text: string;
};

const HELLO: Message[] = [
  { id: -2, from: "chiro", text: "Hi, I’m Chiro." },
  { id: -1, from: "chiro", text: "Fill the wallet, then ask me something." },
];

/** Every answer comes from the notes in the wallet, or Chiro says it can't. */
const QUESTIONS: {
  ask: string;
  answer: (total: number, notes: number) => [short: string, text: string];
}[] = [
  {
    ask: "How much money do I have?",
    answer: (total, notes) => [
      `${rupiah(total)}.`,
      notes === 0
        ? "I looked. The wallet is empty."
        : `I counted ${notes} ${notes === 1 ? "note" : "notes"}.`,
    ],
  },
  {
    ask: `Can I buy a ${rupiah(LUNCH)} lunch?`,
    answer: (total) =>
      total < LUNCH
        ? [
            "Not yet.",
            `You have ${rupiah(total)}. You need ${rupiah(LUNCH - total)} more.`,
          ]
        : [
            "Yes.",
            `You have ${rupiah(total)}, so you keep ${rupiah(total - LUNCH)}.`,
          ],
  },
  {
    ask: "Will I be rich one day?",
    answer: () => [
      "I don’t know.",
      "That’s not in the wallet, and I don’t guess.",
    ],
  },
];

function Money({
  note,
  onPay,
}: {
  note: (typeof NOTES)[number];
  onPay: (from: DOMRect) => void;
}) {
  const el = useRef<HTMLButtonElement>(null);
  const [by, setBy] = useState<[number, number] | null>(null);
  const drag = useDrag({
    onMove: (dx, dy) => setBy([dx, dy]),
    onEnd() {
      const note = el.current?.getBoundingClientRect();
      const wallet = el.current
        ?.closest(".money")
        ?.querySelector(".wallet")
        ?.getBoundingClientRect();
      setBy(null);
      if (!note || !wallet) return;
      const x = note.left + note.width / 2;
      const y = note.top + note.height / 2;
      if (
        x > wallet.left - 40 &&
        x < wallet.right + 40 &&
        y > wallet.top - 90 &&
        y < wallet.bottom + 20
      )
        onPay(note);
    },
    onTap() {
      const note = el.current?.getBoundingClientRect();
      if (note) onPay(note);
    },
  });
  return (
    <span className="money-stack">
      <Note value={plain(note.value)} colour={note.colour} />
      <button
        ref={el}
        type="button"
        // Without the dot. English voices read "50.000" as fifty point zero.
        aria-label={`Put ${note.value} rupiah in the wallet`}
        data-held={by ? "" : undefined}
        style={by ? { translate: `${by[0]}px ${by[1]}px` } : undefined}
        {...drag}
      >
        <Note value={plain(note.value)} colour={note.colour} />
      </button>
    </span>
  );
}

/** Fill the wallet and ask about it. The answers are counted, never guessed. */
export function WalletToy() {
  const [held, setHeld] = useState<Held[]>([
    { id: 1, value: 50_000, colour: NOTES[1].colour },
    { id: 2, value: 20_000, colour: NOTES[2].colour },
  ]);
  const [chat, setChat] = useState(HELLO);
  const [counting, setCounting] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const wallet = useRef<HTMLDivElement>(null);
  const flight = useRef<DOMRect | null>(null);
  const ids = useRef(2);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  // A new note flies from where it was picked up to its place in the wallet.
  useLayoutEffect(() => {
    const from = flight.current;
    flight.current = null;
    const note = wallet.current?.querySelector<HTMLElement>(
      "[data-note]:last-of-type",
    );
    if (!from || !note) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const to = note.getBoundingClientRect();
    note.animate(
      [
        {
          translate: `${from.left + from.width / 2 - to.left - to.width / 2}px ${from.top + from.height / 2 - to.top - to.height / 2}px`,
        },
        { translate: "0 -46px", offset: 0.7, easing: "ease-in" },
        { translate: "0 0" },
      ],
      { duration: 620, easing: "cubic-bezier(0.3, 0.7, 0.3, 1)" },
    );
  }, [held]);

  const pay = (value: number, colour: string, from: DOMRect) => {
    if (busy || held.length >= MAX) return;
    flight.current = from;
    ids.current += 1;
    const id = ids.current;
    setHeld((all) =>
      all.length >= MAX ? all : [...all, { id, value, colour }],
    );
  };

  const say = (message: Omit<Message, "id">) => {
    ids.current += 1;
    const id = ids.current;
    setChat((all) => [...all, { ...message, id }].slice(-4));
  };

  const ask = async ({ ask, answer }: (typeof QUESTIONS)[number]) => {
    if (busy) return;
    setBusy(true);
    say({ from: "you", text: ask });
    await wait(500);
    for (const note of held) {
      if (!alive.current) return;
      setCounting(note.id);
      await wait(230);
    }
    if (!alive.current) return;
    setCounting(null);
    const total = held.reduce((sum, note) => sum + note.value, 0);
    const [short, text] = answer(total, held.length);
    say({ from: "chiro", short, text });
    setBusy(false);
  };
  const stuck = busy || held.length === 0;

  return (
    <div className="stage money">
      <div className="money-table">
        <div className="money-notes">
          {NOTES.map((note) => (
            <Money
              key={note.value}
              note={note}
              onPay={(from) => pay(note.value, note.colour, from)}
            />
          ))}
        </div>
        <div ref={wallet} className="wallet">
          <div className="wallet-back" />
          {held.map((note, i) => (
            <div
              key={note.id}
              data-note
              data-counting={counting === note.id || undefined}
              className="wallet-note"
              style={{ "--i": i } as CSSProperties}
            >
              <Note value={plain(note.value)} colour={note.colour} />
            </div>
          ))}
          <div className="wallet-front" />
        </div>
        <p className="toy-note">
          {/* In a box of its own, so it also changes on a translated page. */}
          <span>
            {held.length >= MAX ? "It’s full." : "Tap a note, or drag it in."}
          </span>{" "}
          <button
            type="button"
            aria-disabled={stuck}
            onClick={() => (stuck ? undefined : setHeld([]))}
          >
            Empty the wallet
          </button>
        </p>
      </div>
      <div className="chat">
        <div aria-live="polite" className="chat-log">
          {chat.map(({ id, from, short, text }) => (
            <p key={id} data-from={from}>
              <span>
                {short ? <strong>{short} </strong> : null}
                {text}
              </span>
            </p>
          ))}
          {busy ? (
            <p aria-hidden="true" data-from="chiro" className="chat-dots">
              <span>
                <i />
                <i />
                <i />
              </span>
            </p>
          ) : null}
        </div>
        <div className="chat-asks">
          {QUESTIONS.map((question) => (
            <button
              key={question.ask}
              type="button"
              aria-disabled={busy}
              onClick={() => ask(question)}
            >
              {question.ask}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
