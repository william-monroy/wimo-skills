// Joins the spans kept by `render.mjs --no-join` (renders/<name>-<lang>-from-<s>.mp4, in order of
// their start) into renders/<name>-<lang>-picture.mp4, without re-encoding.
//   node scripts/join.mjs [--lang en]
import { spawnSync } from "node:child_process";
import { readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { config, takeFlag } from "./args.mjs";

const args = process.argv.slice(2);
const lang = takeFlag(args, "--lang") ?? "en";
const NAME = config.name ?? "showcase";
const dir = resolve("renders");
const prefix = `${NAME}-${lang}-from-`;
const spans = readdirSync(dir)
  .filter((f) => f.startsWith(prefix) && f.endsWith(".mp4"))
  .sort((x, y) => Number(x.slice(prefix.length, -4)) - Number(y.slice(prefix.length, -4)));
if (!spans.length) throw new Error(`no ${prefix}*.mp4 in ${dir}`);
const list = join(dir, `${NAME}-${lang}-list.txt`);
writeFileSync(list, spans.map((f) => `file '${join(dir, f)}'\n`).join(""));
const out = join(dir, `${NAME}-${lang}-picture.mp4`);
const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", out], { stdio: "inherit" });
rmSync(list, { force: true });
if (r.status !== 0) throw new Error("could not join the spans");
console.log(`join ${lang}: ${spans.length} spans -> ${out}`);
