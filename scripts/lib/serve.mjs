import { spawn } from "node:child_process";
import { once } from "node:events";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const NEXT = path.join("node_modules", "next", "dist", "bin", "next");
const PORT = 3111;

/** Serves the finished build until `stop()`. `env` is added to the environment. */
export async function serve(env = {}) {
  const server = spawn(process.execPath, [NEXT, "start", "-p", String(PORT)], {
    env: { ...process.env, ...env },
    stdio: "ignore",
  });
  const url = `http://localhost:${PORT}`;

  for (let i = 0; i < 80 && server.exitCode === null; i += 1) {
    await sleep(250);
    const answer = await fetch(url, { redirect: "manual" }).catch(() => null);
    if (answer && server.exitCode === null) {
      return {
        url,
        async stop() {
          server.kill();
          await once(server, "exit");
        },
      };
    }
  }

  server.kill();
  throw new Error(`The site didn't start on port ${PORT}. Is the port in use?`);
}
