// Builds the stage (stage/) into assets/showcase/stage/ (stage.js and stage.css), checks that the
// film's length (FILM_DURATION in stage/src/kit.ts) is where the last scene ends (DURATION in
// stage/src/main.tsx), both read from the built bundle, and writes it to
// assets/showcase/duration.txt.
//   node scripts/stage.mjs
// Light (about half a minute); it does not need the heavy lock.
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";
import { lowPriority } from "./heavy.mjs";

const [cmd, args] = lowPriority("pnpm", ["exec", "vite", "build", "--config", "stage/vite.config.mjs", "--logLevel", "warn"]);
const r = spawnSync(cmd, args, { stdio: "inherit" });
if (r.status !== 0) process.exit(r.status ?? 1);

// Loads the bundle without a page: the scenes are only defined, nothing is mounted.
const code = readFileSync("assets/showcase/stage/stage.js", "utf8");
const sandbox = { console, setTimeout, clearTimeout, queueMicrotask, URL, TextEncoder, TextDecoder };
sandbox.window = sandbox.self = sandbox.globalThis = sandbox;
let stage;
try {
  stage = vm.runInNewContext(`${code}\n;ShowcaseStage`, sandbox, { filename: "stage.js" });
} catch (e) {
  console.error(`stage: could not load the bundle outside a page to read its length (${e.message}).`);
  console.error("stage: keep module level code of the stage free of DOM access (do it in setup() or mount()).");
  process.exit(1);
}
const { DURATION, FILM_DURATION } = stage;
if (!(FILM_DURATION > 0)) throw new Error("stage: FILM_DURATION missing from the bundle (export it from main.tsx)");
if (Math.abs(DURATION - FILM_DURATION) > 1e-6) {
  console.error(`stage: FILM_DURATION is ${FILM_DURATION} s in stage/src/kit.ts but the last scene ends at ${DURATION} s.`);
  console.error("stage: set FILM_DURATION to where the film ends, and make the last scene end there.");
  process.exit(1);
}
writeFileSync("assets/showcase/duration.txt", `${FILM_DURATION}\n`);
console.log(`stage: assets/showcase/stage ready, film ${FILM_DURATION} s`);
