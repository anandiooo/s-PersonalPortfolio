import { spawn } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const CHROME = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
].find((file) => file && fs.existsSync(file));

/** Talks to one page over the DevTools Protocol, which Node can do by itself. */
class Page {
  #socket;
  #next = 1;
  #waiting = new Map();
  /** Whatever the page logs as an error. */
  errors = [];

  constructor(socket) {
    this.#socket = socket;
    socket.addEventListener("message", ({ data }) => {
      const { id, method, params, result, error } = JSON.parse(data);
      if (method === "Runtime.exceptionThrown")
        this.errors.push(params.exceptionDetails.exception?.description ?? "?");
      if (method === "Log.entryAdded" && params.entry.level === "error")
        this.errors.push(`${params.entry.text} ${params.entry.url ?? ""}`);
      const answer = this.#waiting.get(id ?? method);
      if (!answer) return;
      this.#waiting.delete(id ?? method);
      if (error) answer.reject(new Error(error.message));
      else answer.resolve(result ?? params);
    });
  }

  #wait(key) {
    return new Promise((resolve, reject) =>
      this.#waiting.set(key, { resolve, reject }),
    );
  }

  send(method, params = {}) {
    const id = this.#next++;
    this.#socket.send(JSON.stringify({ id, method, params }));
    return this.#wait(id);
  }

  resize({ width, height, phone = false }) {
    return this.send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: phone,
    });
  }

  async open(url) {
    const loaded = this.#wait("Page.loadEventFired");
    await this.send("Page.navigate", { url });
    await loaded;
  }

  /** Runs a function in the page and returns what it returns. */
  async run(fn, ...args) {
    const { result, exceptionDetails } = await this.send("Runtime.evaluate", {
      expression: `(${fn})(...${JSON.stringify(args)})`,
      awaitPromise: true,
      returnByValue: true,
    });
    if (exceptionDetails)
      throw new Error(exceptionDetails.exception?.description);
    return result.value;
  }
}

/** Opens a window of this size. A phone gets a touch screen. */
export async function openChrome(screen) {
  if (!CHROME)
    throw new Error(
      "Chrome was not found. Put its path in the CHROME variable.",
    );

  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "portfolio-chrome-"));
  const chrome = spawn(CHROME, [
    "--headless=new",
    "--hide-scrollbars",
    "--no-first-run",
    "--remote-debugging-port=0",
    `--user-data-dir=${profile}`,
    "about:blank",
  ]);

  // Chrome says on which port it can be reached.
  let said = "";
  while (!/listening on ws:\S+/.test(said)) {
    const [part] = await once(chrome.stderr, "data");
    said += part;
  }
  const { host } = new URL(said.match(/listening on (ws:\S+)/)[1]);
  const tabs = await (await fetch(`http://${host}/json/list`)).json();
  const tab = tabs.find(({ type }) => type === "page");
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  await once(socket, "open");

  const page = new Page(socket);
  for (const domain of ["Page", "Runtime", "Log"])
    await page.send(`${domain}.enable`);
  await page.resize(screen);
  await page.send("Emulation.setTouchEmulationEnabled", {
    enabled: Boolean(screen.phone),
  });

  return {
    page,
    async close() {
      chrome.kill();
      await once(chrome, "exit");
      fs.rmSync(profile, { recursive: true, force: true, maxRetries: 10 });
    },
  };
}
