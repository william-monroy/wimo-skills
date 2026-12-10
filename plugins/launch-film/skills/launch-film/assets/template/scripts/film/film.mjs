// The whole film in one go: `node scripts/film/film.mjs [--edl <path>] [--lang es,en]` runs the
// bed, the overlay and the finish with the same EDL and languages.
import { spawnSync } from "node:child_process";

const args = process.argv.slice(2);
for (const stage of ["bed", "overlay", "finish"]) {
  const pass = stage === "bed" ? args.filter((a, i) => a !== "--lang" && args[i - 1] !== "--lang") : args;
  const r = spawnSync("node", [`scripts/film/${stage}.mjs`, ...pass], { stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
}
