// Builds the stage (stage/) into assets/showcase/stage/ (stage.js and stage.css), checks the film's
// length and the scenes' windows, and writes the length to assets/showcase/duration.txt.
//   node scripts/stage.mjs
// The checks read the built bundle (loaded outside a page, where nothing is mounted):
// - FILM_DURATION (stage/src/kit.ts) is where the last scene ends (DURATION in main.tsx);
// - no scene shows again after a full frame (opaque) scene that covered it ends, such as a demo
//   that outlasts the closing card.
// If the bundle cannot load outside a page (a library touches the DOM when imported), it warns
// and reads FILM_DURATION from stage/src/kit.ts without the checks.
// Light (about half a minute); it does not need the heavy lock.
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";
import { config } from "./args.mjs";
import { lowPriority } from "./heavy.mjs";

const FPS = config.fps ?? 30;
const [cmd, args] = lowPriority("pnpm", ["exec", "vite", "build", "--config", "stage/vite.config.mjs", "--logLevel", "warn"]);
const r = spawnSync(cmd, args, { stdio: "inherit" });
if (r.status !== 0) process.exit(r.status ?? 1);

function fromKit() {
  const m = /^export const FILM_DURATION(?:: number)? = ([^;\n]+?);?\s*(?:\/\/.*)?$/m.exec(readFileSync("stage/src/kit.ts", "utf8"));
  if (!m) throw new Error("stage/src/kit.ts: export const FILM_DURATION not found");
  if (!/^\d+(\.\d+)?$/.test(m[1].trim())) {
    throw new Error(`stage/src/kit.ts: FILM_DURATION is an expression (${m[1].trim()}), which only the bundle can evaluate and the bundle did not load: write it as a number of seconds`);
  }
  return Number(m[1]);
}

function loadBundle() {
  const code = readFileSync("assets/showcase/stage/stage.js", "utf8");
  const noop = () => {};
  const media = { matches: false, media: "", addEventListener: noop, removeEventListener: noop, addListener: noop, removeListener: noop };
  const sandbox = { console, setTimeout, clearTimeout, queueMicrotask, URL, TextEncoder, TextDecoder, navigator: { userAgent: "node", language: "en-US" }, matchMedia: () => media };
  sandbox.window = sandbox.self = sandbox.globalThis = sandbox;
  return vm.runInNewContext(`${code}\n;ShowcaseStage`, sandbox, { filename: "stage.js" });
}

const sec = (x) => `${x.toFixed(3)} s`;
let film;
let stage;
try {
  stage = loadBundle();
} catch (e) {
  console.warn(`stage: warning: the bundle does not load outside a page (${e.message}), so the length and the scenes are not checked.`);
  console.warn("stage: a module of the stage or a library touches the DOM when imported; the length comes from stage/src/kit.ts.");
}
if (stage) {
  const { DURATION, FILM_DURATION, WINDOWS = [] } = stage;
  if (!(FILM_DURATION > 0)) throw new Error("stage: FILM_DURATION missing from the bundle (main.tsx exports it from kit.ts)");
  if (Math.round(DURATION * FPS) !== Math.round(FILM_DURATION * FPS)) {
    console.error(`stage: FILM_DURATION is ${FILM_DURATION} s in stage/src/kit.ts but the last scene ends at ${sec(DURATION)}.`);
    console.error("stage: make the last scene end at FILM_DURATION (statement(..., { until: FILM_DURATION }) for a closing card).");
    process.exit(1);
  }
  // Scenes are drawn in list order. A scene below a full frame one, visible before it and still
  // running after it, shows again when it ends.
  const problems = [];
  WINDOWS.forEach((top, i) => {
    if (!top.opaque) return;
    for (const below of WINDOWS.slice(0, i)) {
      if (below.from < top.from && below.to > top.to) {
        problems.push(`"${below.id}" (${sec(below.from)} to ${sec(below.to)}) shows again after "${top.id}" ends at ${sec(top.to)}`);
      }
    }
  });
  if (problems.length) {
    for (const p of problems) console.error(`stage: ${p}`);
    console.error("stage: end the scene below where the full frame scene starts, or hold the full frame scene longer.");
    process.exit(1);
  }
  film = FILM_DURATION;
} else film = fromKit();
writeFileSync("assets/showcase/duration.txt", `${film}\n`);
console.log(`stage: assets/showcase/stage ready, film ${film} s`);
