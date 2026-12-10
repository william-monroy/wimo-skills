// The film's edit decision list: one JSON file holds every time of a cut (shots, words, labels,
// drawn scenes, the music edit). The bed, the overlay and the finish all read it from here.
import { existsSync, readFileSync } from "node:fs";

export const DEFAULT_EDL = "assets/film/edl.json";

/** Removes `name <value>` from `args` and returns the value, or undefined. */
export function takeFlag(args, name) {
  const i = args.indexOf(name);
  if (i < 0) return undefined;
  const value = args[i + 1];
  args.splice(i, 2);
  return value;
}

/** Reads and checks the EDL at `path` (the default when missing). */
export function loadEdl(path = DEFAULT_EDL) {
  if (!existsSync(path)) throw new Error(`no EDL at ${path}`);
  const edl = JSON.parse(readFileSync(path, "utf8"));
  for (const key of ["id", "fps", "width", "height", "frames", "shots"]) {
    if (edl[key] === undefined) throw new Error(`${path}: missing "${key}"`);
  }
  const fps = edl.fps;
  let at = 0;
  for (const s of edl.shots) {
    const a = frameOf(s.start, fps);
    const b = frameOf(s.end, fps);
    if (a !== at) throw new Error(`${path}: shot ${s.id} starts at frame ${a}, expected ${at}`);
    if (b <= a) throw new Error(`${path}: shot ${s.id} is empty`);
    at = b;
  }
  if (at !== edl.frames) throw new Error(`${path}: shots end at frame ${at}, the film has ${edl.frames}`);
  return { edl, path };
}

/** The frame a time in seconds falls on. */
export function frameOf(seconds, fps) {
  return Math.round(seconds * fps);
}
