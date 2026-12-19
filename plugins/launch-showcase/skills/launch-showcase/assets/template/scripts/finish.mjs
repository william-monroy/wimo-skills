// The last step: the picture (render.mjs) and the music (music.mjs) into the delivery file.
//   node scripts/finish.mjs [--lang en]
// writes renders/<name>-<lang>.mp4: H.264 High, 1920x1080, yuv420p, CRF 18 capped at 20 Mb/s,
// BT.709, AAC 256 kb/s at 48 kHz, fast start.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { config, takeFlag } from "./args.mjs";
import { heavy, lowPriority } from "./heavy.mjs";

const args = process.argv.slice(2);
const lang = takeFlag(args, "--lang") ?? "en";
const NAME = config.name ?? "showcase";
const FPS = config.fps ?? 30;
const picture = join("renders", `${NAME}-${lang}-picture.mp4`);
const music = "assets/showcase/music/showcase-music.wav";
const out = join("renders", `${NAME}-${lang}.mp4`);
for (const f of [picture, music]) if (!existsSync(f)) throw new Error(`${f} is missing`);

await heavy(`finish ${lang}`, () => {
  const [cmd, a] = lowPriority("ffmpeg", [
    "-v", "error", "-y",
    "-i", picture, "-i", music,
    "-map", "0:v:0", "-map", "1:a:0",
    "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-maxrate", "20M", "-bufsize", "40M",
    "-pix_fmt", "yuv420p", "-profile:v", "high", "-r", String(FPS), "-g", String(FPS * 2),
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
    "-c:a", "aac", "-b:a", "256k", "-ar", "48000",
    "-shortest", "-movflags", "+faststart",
    out,
  ]);
  const r = spawnSync(cmd, a, { stdio: "inherit" });
  if (r.status !== 0) throw new Error("finish failed");
});
console.log(`finish ${lang}: ${out}`);
