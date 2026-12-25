/**
 * Plays with every toy the way a visitor does, on a phone and on a laptop, and
 * checks that it answers. Then it turns the phone. Run it after `pnpm build`.
 */
import { setTimeout as sleep } from "node:timers/promises";

import { openChrome } from "./lib/chrome.mjs";
import { projects, report } from "./lib/pages.mjs";
import { serve } from "./lib/serve.mjs";

const SCREENS = [
  { width: 390, height: 844, phone: true },
  { width: 1440, height: 900 },
];

/** What a visitor can do with one toy. `css` is always looked up inside it. */
class Visitor {
  #page;
  #root;
  #phone;

  constructor(page, root, phone) {
    this.#page = page;
    this.#root = root;
    this.#phone = phone;
  }

  /** The text of everything that matches. */
  texts(css) {
    return this.#page.run(
      (css) => [...document.querySelectorAll(css)].map((el) => el.textContent),
      `${this.#root} ${css}`,
    );
  }

  /** Scrolls to the first match, or to the toy itself. */
  lookAt(css = "") {
    return this.#page.run(
      (css) =>
        document
          .querySelector(css)
          .scrollIntoView({ block: "center", behavior: "instant" }),
      `${this.#root} ${css}`,
    );
  }

  /** Taps the middle of the first match that has this text. */
  async tap(css, text = "") {
    const spot = await this.#page.run(
      (css, text) => {
        const el = [...document.querySelectorAll(css)].find((el) =>
          el.textContent.includes(text),
        );
        if (!el) throw new Error(`There is no ${css} "${text}"`);
        el.scrollIntoView({ block: "center", behavior: "instant" });
        const { x, y, width, height } = el.getBoundingClientRect();
        return { x: x + width / 2, y: y + height / 2 };
      },
      `${this.#root} ${css}`,
      text,
    );
    if (this.#phone) {
      await this.#page.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [spot],
      });
      await this.#page.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
      return;
    }
    for (const type of ["mousePressed", "mouseReleased"])
      await this.#page.send("Input.dispatchMouseEvent", {
        ...spot,
        type,
        button: "left",
        clickCount: 1,
      });
  }

  async type(css, text) {
    await this.#page.run(
      (css) => document.querySelector(css).select(),
      `${this.#root} ${css}`,
    );
    await this.#page.send("Input.insertText", { text });
  }

  async press(css, key, windowsVirtualKeyCode) {
    await this.#page.run(
      (css) => document.querySelector(css).focus(),
      `${this.#root} ${css}`,
    );
    for (const type of ["keyDown", "keyUp"])
      await this.#page.send("Input.dispatchKeyEvent", {
        type,
        key,
        windowsVirtualKeyCode,
      });
  }

  /** Where everything that matches is on the screen. */
  places(css) {
    return this.#page.run(
      (css) =>
        [...document.querySelectorAll(css)].map((el) => {
          const { x, y } = el.getBoundingClientRect();
          return { x, y };
        }),
      `${this.#root} ${css}`,
    );
  }

  /** Is the toy still in the middle of the screen? */
  stillSeesIt() {
    return this.#page.run((css) => {
      const { top, bottom } = document
        .querySelector(css)
        .getBoundingClientRect();
      return top < innerHeight / 2 && bottom > innerHeight / 2;
    }, this.#root);
  }

  /** Waits until this is true, but not longer than a visitor would. */
  async sees(test, seconds = 3) {
    for (let i = 0; i < seconds * 10; i += 1) {
      if (await test()) return true;
      await sleep(100);
    }
    return false;
  }
}

/** For every toy, what a visitor does and what should come of it. */
const TOYS = {
  async echo(visitor) {
    const button = async () => (await visitor.texts(".toy-button"))[0];
    const [note] = await visitor.texts(".toy-note");
    await visitor.type("textarea", "Halo dunia");
    await visitor.tap(".toy-button");
    return {
      "shows what was typed": (await visitor.texts(".echo-words"))[0].includes(
        "Halo dunia",
      ),
      "lights up the words": await visitor.sees(
        async () => (await visitor.texts("[data-word=now]")).length > 0,
      ),
      "stops at the end": await visitor.sees(
        async () => (await button()) === "Play it",
        10,
      ),
      "says whose voice it was": (await visitor.texts(".toy-note"))[0] !== note,
    };
  },

  async laptop(visitor) {
    const slider = "input[type=range]";
    const shows = (percent) =>
      visitor.sees(async () => {
        const texts = await visitor.texts(".laptop-screen span");
        return texts.includes(percent);
      });
    await visitor.lookAt(slider);
    const opens = await shows("100%");
    await visitor.press(slider, "Home", 36);
    const closes = await shows("0%");
    await visitor.press(slider, "End", 35);
    return {
      "opens by itself": opens,
      "can be closed": closes,
      "can be opened": await shows("100%"),
    };
  },

  async sidewalk(visitor) {
    const bike = ".street-thing";
    const parked = `${bike}[aria-pressed=true]`;
    await visitor.tap(bike);
    const isParked = await visitor.sees(
      async () => (await visitor.texts(parked)).length === 1,
    );
    // Somebody may have to wait for a car.
    const before = await visitor.places("[data-person]");
    const walks = await visitor.sees(async () => {
      const now = await visitor.places("[data-person]");
      return now.every(({ x }, i) => Math.abs(x - before[i].x) > 5);
    }, 10);
    await visitor.tap("button", "Put them back");
    return {
      "parks a bike": isParked,
      "keeps people walking": walks,
      "puts it back": await visitor.sees(
        async () => (await visitor.texts(parked)).length === 0,
      ),
    };
  },

  async sky(visitor) {
    const jobs = new Set();
    const likes = await visitor.texts("label");
    for (const like of likes) {
      await visitor.tap("label", like);
      await sleep(200);
      jobs.add((await visitor.texts("[data-job]"))[0]);
    }
    return { "leads to another job each time": jobs.size === likes.length };
  },

  async wallet(visitor) {
    await visitor.tap("button", "Empty the wallet");
    await sleep(200);
    const empty = (await visitor.texts("[data-note]")).length === 0;
    for (const value of ["50.000", "20.000"]) {
      await visitor.tap(".money-stack button", value);
      await sleep(200);
    }
    await visitor.tap(".chat-asks button", "How much");
    return {
      "can be emptied": empty,
      "counts what is in it": await visitor.sees(
        async () =>
          (await visitor.texts(".chat-log")).join().includes("Rp70.000"),
        5,
      ),
    };
  },
};

const { check, finish } = report("toys");

/** A visitor may turn the phone to see a toy better. */
async function turnPhone(page, screen, visitor) {
  await visitor.lookAt();
  await sleep(300);
  await page.resize({ ...screen, width: screen.height, height: screen.width });
  const seen = await visitor.sees(() => visitor.stillSeesIt(), 1);
  await page.resize(screen);
  await sleep(300);
  return seen;
}

async function play(url, screen) {
  const { page, close } = await openChrome(screen);
  try {
    await page.open(url);
    await sleep(1000);
    // Echo talks out loud, also in a window that nobody sees.
    await page.run(() => {
      const { speak } = SpeechSynthesis.prototype;
      SpeechSynthesis.prototype.speak = function (voice) {
        voice.volume = 0;
        speak.call(this, voice);
      };
    });
    for (const { slug, toy } of projects) {
      // Some projects have a picture instead.
      if (!toy) continue;
      const where = `${toy} at ${screen.width}×${screen.height}`;
      const visitor = new Visitor(
        page,
        `#${slug} .project-stage`,
        screen.phone,
      );
      try {
        const results = await TOYS[toy](visitor);
        if (screen.phone)
          results["stays on the screen when the phone is turned"] =
            await turnPhone(page, screen, visitor);
        for (const [rule, ok] of Object.entries(results))
          check(where, rule, ok);
      } catch (error) {
        check(where, "can be played with", false, error.message);
      }
    }
    check(
      `${screen.width}×${screen.height}`,
      "no errors",
      page.errors.length === 0,
      page.errors.join(", "),
    );
  } finally {
    await close();
  }
}

const site = await serve();
try {
  await Promise.all(SCREENS.map((screen) => play(site.url, screen)));
} finally {
  await site.stop();
}
finish();
