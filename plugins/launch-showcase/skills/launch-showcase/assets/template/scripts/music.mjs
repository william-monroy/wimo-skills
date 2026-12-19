// The showcase's music: the track named in showcase.config.json, optionally shortened by whole
// beats, normalised and padded to the film's length.
//   node scripts/music.mjs
// writes assets/showcase/music/showcase-music.wav (PCM 24 bit, 48 kHz).
//
// music.cut = [from, to] removes beats from..to-1 of the track (measure the grid first with
// tools/music.py, and check with tools/cutcheck.py that both sides of the cut share their harmony). The
// join is an equal power crossfade (music.crossfade seconds) that ends 5 ms after the downbeat,
// so the downbeat after the cut arrives at full level. Then two pass loudness normalisation to
// music.loudness LUFS integrated and music.truePeak dBTP, and silence to the film's end.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { config, filmDuration } from "./args.mjs";
import { heavy, lowPriority } from "./heavy.mjs";

const M = config.music;
const OUT = "assets/showcase/music/showcase-music.wav";
if (!existsSync(M.source)) throw new Error(`${M.source} is missing: put the licensed track there (see showcase.config.json)`);
const BEAT = 60 / M.bpm;
const t = (n) => M.phase + n * BEAT;
const XF = M.crossfade ?? 0.05;
const LEAD = 0.005;
const DURATION = filmDuration();

let graph;
if (M.cut) {
  const a = t(M.cut[0]) + LEAD;
  const b = t(M.cut[1]) - XF + LEAD;
  graph =
    `[0:a]aresample=48000,atrim=0:${a.toFixed(4)},asetpts=PTS-STARTPTS[a];` +
    `[0:a]aresample=48000,atrim=start=${b.toFixed(4)},asetpts=PTS-STARTPTS[b];` +
    `[a][b]acrossfade=d=${XF}:c1=qsin:c2=qsin,apad=whole_dur=${DURATION},atrim=0:${DURATION}`;
} else graph = `[0:a]aresample=48000,apad=whole_dur=${DURATION},atrim=0:${DURATION}`;

const I = M.loudness ?? -14;
const TP = M.truePeak ?? -1;
mkdirSync("assets/showcase/music", { recursive: true });
await heavy("music", () => {
  const [c1, a1] = lowPriority("ffmpeg", ["-hide_banner", "-nostats", "-i", M.source, "-filter_complex", `${graph},loudnorm=I=${I}:TP=${TP}:LRA=11:print_format=json`, "-f", "null", "-"]);
  const pass1 = spawnSync(c1, a1, { encoding: "utf8" });
  const json = pass1.stderr.slice(pass1.stderr.lastIndexOf("{"));
  const m = JSON.parse(json.slice(0, json.indexOf("}") + 1));
  const ln = `loudnorm=I=${I}:TP=${TP}:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
  const [c2, a2] = lowPriority("ffmpeg", ["-v", "error", "-y", "-i", M.source, "-filter_complex", `${graph},${ln},aresample=48000`, "-c:a", "pcm_s24le", OUT]);
  const r = spawnSync(c2, a2, { stdio: "inherit" });
  if (r.status !== 0) throw new Error("music edit failed");
  console.log(`music: measured ${m.input_i} LUFS, ${m.input_tp} dBTP -> ${OUT}`);
});
