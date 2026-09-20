/**
 * Bundle analysis entry point — SRS §35 / R27.5.
 *
 * R27.5 requires that Framer Motion never reaches the `/` bundle. v3.0 folded
 * the archive's chunk into `/`; v3.8 moved it back out to `/work`, so the rule
 * still gates `/` and `/work` is where the client JS actually lives now. §35
 * makes the check blocking. `next build` in Next.js 16 no longer prints
 * per-route JS sizes, so `@next/bundle-analyzer` is the only way to see them.
 *
 * This wrapper exists instead of an `ANALYZE=true next build` script because
 * that env-prefix syntax is not portable to Windows' default script shell, and
 * adding `cross-env` for one script is not worth a dependency (SRS §22).
 */
import { spawnSync } from "node:child_process";

const result = spawnSync("next", ["build"], {
  stdio: "inherit",
  // `shell` is required on Windows to resolve the `next` bin shim.
  shell: true,
  env: { ...process.env, ANALYZE: "true" },
});

process.exit(result.status ?? 1);
