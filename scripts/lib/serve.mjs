import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const NEXT = path.join("node_modules", "next", "dist", "bin", "next");

/** A port that nothing uses. Two checks on one port would test each other's site. */
async function freePort() {
  const probe = createServer().listen(0);
  await once(probe, "listening");
  const { port } = probe.address();
  probe.close();
  await once(probe, "close");
  return port;
}

/** Serves the finished build until `stop()`. `env` is added to the environment. */
export async function serve(env = {}) {
  const port = await freePort();
  const server = spawn(process.execPath, [NEXT, "start", "-p", String(port)], {
    env: { ...process.env, ...env },
    stdio: "ignore",
  });
  const url = `http://localhost:${port}`;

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
  throw new Error("The site didn't start. Run `pnpm build` first.");
}
