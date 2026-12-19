// Joins the spans kept by `render.mjs --no-join` (renders/<name>-<lang>-from-<s>.mp4) into
// renders/<name>-<lang>-picture.mp4, without re-encoding.
//   node scripts/join.mjs [--lang en]
// The spans must cover the film from 0 to its end, each starting where the previous one ends;
// otherwise it stops and names the gap or the overlap (a review render left in renders/, a span
// redone with other limits). Redo a span with the grid's limits: --from 25 --to 50.
import { spawnSync } from "node:child_process";
import { readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { config, filmDuration, takeFlag } from "./args.mjs";

const args = process.argv.slice(2);
const lang = takeFlag(args, "--lang") ?? "en";
const NAME = config.name ?? "showcase";
const FPS = config.fps ?? 30;
const dir = resolve("renders");
const prefix = `${NAME}-${lang}-from-`;

/** Number of video frames of a file. */
function frames(file) {
  const r = spawnSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-count_packets", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", file], { encoding: "utf8" });
  const n = Number(r.stdout.trim());
  if (r.status !== 0 || !Number.isFinite(n) || n <= 0) throw new Error(`could not read the frames of ${file}`);
  return n;
}

const spans = readdirSync(dir)
  .filter((f) => f.startsWith(prefix) && f.endsWith(".mp4"))
  .map((f) => {
    const s = f.slice(prefix.length, -4);
    if (!/^\d+(\.\d+)?$/.test(s)) throw new Error(`${join(dir, f)}: not a span (expected ${prefix}<seconds>.mp4); move it out of ${dir}`);
    return { file: join(dir, f), start: Math.round(Number(s) * FPS) };
  })
  .sort((x, y) => x.start - y.start);
if (!spans.length) throw new Error(`no ${prefix}*.mp4 in ${dir}`);

const end = Math.round(filmDuration() * FPS);
let at = 0;
for (const s of spans) {
  if (at >= end && s.start >= end) {
    throw new Error(`${s.file} starts at ${(s.start / FPS).toFixed(2)} s, at or after the film's end at ${(end / FPS).toFixed(2)} s: remove it`);
  }
  if (s.start !== at) {
    const what = s.start > at ? "a gap" : "an overlap";
    throw new Error(`${what} at ${(Math.min(at, s.start) / FPS).toFixed(2)} s: ${s.file} starts at ${(s.start / FPS).toFixed(2)} s, the previous span ends at ${(at / FPS).toFixed(2)} s. Remove it or redo the span with the grid's limits.`);
  }
  at = s.start + frames(s.file);
}
if (at !== end) throw new Error(`the spans end at ${(at / FPS).toFixed(2)} s, the film at ${(end / FPS).toFixed(2)} s`);

const list = join(dir, `${NAME}-${lang}-list.txt`);
writeFileSync(list, spans.map((s) => `file '${s.file}'\n`).join(""));
const out = join(dir, `${NAME}-${lang}-picture.mp4`);
const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", out], { stdio: "inherit" });
rmSync(list, { force: true });
if (r.status !== 0) throw new Error("could not join the spans");
console.log(`join ${lang}: ${spans.length} spans, 0 to ${(end / FPS).toFixed(2)} s -> ${out}`);
