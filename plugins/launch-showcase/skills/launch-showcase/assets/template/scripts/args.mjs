// Command line and project settings shared by the scripts.
import { readFileSync } from "node:fs";

/** Removes `name value` from args and returns value (undefined when absent). */
export function takeFlag(args, name) {
  const i = args.indexOf(name);
  if (i < 0) return undefined;
  const value = args[i + 1];
  args.splice(i, 2);
  return value;
}

/** showcase.config.json: the film's name, frame rate, music and its beat grid. */
export const config = JSON.parse(readFileSync("showcase.config.json", "utf8"));

/** The film's length in seconds, written by scripts/stage.mjs from the stage's FILM_DURATION. */
export function filmDuration() {
  return Number(readFileSync("assets/showcase/duration.txt", "utf8").trim());
}
