"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

const START = "I only had to record this once.";
const MAX = 64;
/** One of these gives Indonesian away. An American voice can't read that. */
const INDONESIAN =
  /\b(aku|apa|bagus|banget|bisa|dengan|dia|dunia|gak|ini|itu|juga|kabar|kami|kamu|kasih|kita|lagi|mau|nama|nggak|pagi|saya|selamat|semua|sudah|suka|tidak|untuk|yang)\b/i;

/** `gap` is the space before the word, `end` where it stops in the text. */
type Word = { gap: string; text: string; end: number };

function wordsOf(text: string): Word[] {
  return [...text.matchAll(/(\s*)(\S+)/g)].map((match) => ({
    gap: match[1],
    text: match[2],
    end: match.index + match[0].length,
  }));
}

/** Two bars per letter, so the wave grows while you type. */
function wave(words: Word[]) {
  return words.flatMap((word, w) =>
    Array.from({ length: word.text.length * 2 }, (_, i) => {
      const code = word.text.charCodeAt(i >> 1);
      const swell = Math.sin((Math.PI * (i + 1)) / (word.text.length * 2 + 1));
      const jitter = ((code * 37 + i * 53) % 100) / 100;
      return { w, first: i === 0, height: 0.14 + swell * (0.3 + jitter * 0.5) };
    }),
  );
}

/** Type a sentence, hear it, and watch the words light up as they are read. */
export function EchoToy() {
  const [text, setText] = useState(START);
  const [at, setAt] = useState<number | null>(null);
  const [after, setAfter] = useState<"voice" | "silent" | null>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const run = useRef(0);
  const timers = useRef<number[]>([]);
  /** Some browsers lose a voice that nobody holds on to. */
  const speaking = useRef<SpeechSynthesisUtterance | null>(null);

  const words = wordsOf(text);
  const playing = at !== null;

  const clear = () => {
    for (const timer of timers.current) window.clearTimeout(timer);
    timers.current = [];
  };

  const stop = () => {
    run.current += 1;
    clear();
    window.speechSynthesis?.cancel();
    setAt(null);
  };

  useEffect(
    () => () => {
      run.current += 1;
      for (const timer of timers.current) window.clearTimeout(timer);
      window.speechSynthesis?.cancel();
    },
    [],
  );

  const play = () => {
    if (words.length === 0) {
      field.current?.focus();
      return;
    }
    stop();
    const mine = run.current;
    const mineOnly =
      <A extends unknown[]>(fn: (...args: A) => void) =>
      (...args: A) => {
        if (run.current === mine) fn(...args);
      };

    const finish = (how: "voice" | "silent") => {
      stop();
      setAfter(how);
    };
    const later = (fn: () => void, ms: number) =>
      timers.current.push(window.setTimeout(fn, ms));
    /** Light the words at reading speed. Real word timings replace this. */
    const pace = () => {
      let ms = 0;
      words.forEach((word, i) => {
        later(() => setAt(i), ms);
        ms += 150 + word.text.length * 58;
      });
      return ms;
    };
    let silent = false;
    const playSilently = () => {
      if (silent) return;
      silent = true;
      clear();
      later(() => finish("silent"), pace() + 250);
    };

    setAt(-1);
    setAfter(null);
    const synth = window.speechSynthesis;
    if (!synth) return playSilently();

    const voice = new SpeechSynthesisUtterance(text);
    speaking.current = voice;
    voice.lang = INDONESIAN.test(text) ? "id-ID" : "en-US";
    voice.rate = 0.95;
    let started = false;
    voice.onstart = mineOnly(() => {
      started = true;
      clear();
      // Not every browser says when it is done.
      window.setTimeout(
        mineOnly(() => finish("voice")),
        pace() * 2 + 3000,
      );
    });
    voice.onboundary = mineOnly((event: SpeechSynthesisEvent) => {
      if (event.name && event.name !== "word") return;
      clear();
      const i = words.findIndex((word) => event.charIndex < word.end);
      if (i >= 0) setAt(i);
    });
    voice.onend = mineOnly(() => (started ? finish("voice") : playSilently()));
    voice.onerror = mineOnly(() =>
      started ? finish("voice") : playSilently(),
    );
    synth.speak(voice);
    // No voice yet: the words go first. If it still comes, they start again.
    later(playSilently, 1200);
  };

  const state = (i: number) =>
    at === null ? undefined : i === at ? "now" : i < at ? "read" : "wait";

  return (
    <div className="stage echo">
      <div className="echo-page">
        <p aria-hidden="true" className="echo-words" data-playing={playing}>
          {words.length === 0 ? (
            <span className="echo-empty">Type something</span>
          ) : (
            words.map((word, i) => (
              <span key={i}>
                {word.gap}
                <span data-word={state(i)}>{word.text}</span>
              </span>
            ))
          )}
          {text.slice(words.at(-1)?.end ?? text.length)}
        </p>
        <textarea
          ref={field}
          value={text}
          maxLength={MAX}
          rows={1}
          spellCheck={false}
          autoComplete="off"
          aria-label="Your sentence"
          onChange={(event) => {
            if (playing) stop();
            setText(event.target.value.replace(/\n/g, " "));
          }}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            play();
          }}
        />
      </div>
      <div aria-hidden="true" className="echo-wave">
        {wave(words).map((bar, i) => (
          <span
            key={i}
            data-word={state(bar.w)}
            data-first={bar.first || undefined}
            style={{ "--h": bar.height, "--i": i } as CSSProperties}
          />
        ))}
      </div>
      <button
        type="button"
        className="toy-button"
        onClick={playing ? stop : play}
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14">
          <path
            fill="currentColor"
            d={
              playing
                ? "M3 3h10v10H3z"
                : "M4 2.2c0-.8.9-1.3 1.6-.9l8.6 5.8c.6.4.6 1.4 0 1.8l-8.6 5.8c-.7.4-1.6 0-1.6-.9V2.2Z"
            }
          />
        </svg>
        {playing ? "Stop" : "Play it"}
      </button>
      <p aria-live="polite" className="toy-note">
        {after === "voice"
          ? "That was your browser’s voice. The real app uses yours."
          : after === "silent"
            ? "No voice on this device, so only the words moved. The real app uses yours."
            : "Tap the sentence and write your own."}
      </p>
    </div>
  );
}
