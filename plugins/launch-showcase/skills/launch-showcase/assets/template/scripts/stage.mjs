// Builds the stage (stage/) into assets/showcase/stage/ (stage.js and stage.css) and writes the
// film's length from FILM_DURATION in stage/src/kit.ts to assets/showcase/duration.txt.
//   node scripts/stage.mjs
// Light (about half a minute); it does not need the heavy lock.
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { lowPriority } from "./heavy.mjs";

const [cmd, args] = lowPriority("pnpm", ["exec", "vite", "build", "--config", "stage/vite.config.mjs", "--logLevel", "warn"]);
const r = spawnSync(cmd, args, { stdio: "inherit" });
if (r.status !== 0) process.exit(r.status ?? 1);
const m = /^export const FILM_DURATION = ([\d.]+);$/m.exec(readFileSync("stage/src/kit.ts", "utf8"));
if (!m) throw new Error("stage/src/kit.ts: FILM_DURATION not found");
writeFileSync("assets/showcase/duration.txt", `${m[1]}\n`);
console.log(`stage: assets/showcase/stage ready, film ${m[1]} s`);
