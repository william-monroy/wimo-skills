// The film's sound: the track named in showcase.config.json, optionally shortened by whole beats,
// with optional effects on the action, at the film's length and one loudness.
//   node scripts/music.mjs
// writes assets/showcase/music/showcase-music.wav (PCM 24 bit, 48 kHz).
//
// music.cut = [from, to] removes beats from..to-1 of the track (measure the grid first with
// tools/music.py, and check with tools/cutcheck.py that both sides of the cut share their harmony). The
// join is an equal power crossfade (music.crossfade seconds) that ends 5 ms after the downbeat,
// so the downbeat after the cut arrives at full level.
//
// music.effects = [{ "file": "assets/showcase/music/click.mp3", "beat": 16, "gain": -12 }] lays
// effects over the track. "beat" is the film beat where the effect is heard ("at", in seconds,
// instead, for one off the grid), "gain" is in dB, "peak" is where its attack is inside the file
// (default: "from", or 0 without it), and "from" and "to" trim the file (seconds).
//
// The whole mix takes one gain to music.loudness LUFS, so a quiet passage stays quiet, and a
// limiter holds the peaks under music.truePeak dBTP.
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
const n = (x) => x.toFixed(4);

const graph = [];
if (M.cut) {
  const a = t(M.cut[0]) + LEAD;
  const b = t(M.cut[1]) - XF + LEAD;
  graph.push(
    `[0:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:${n(a)},asetpts=PTS-STARTPTS[a]`,
    `[0:a]aresample=48000,aformat=channel_layouts=stereo,atrim=start=${n(b)},asetpts=PTS-STARTPTS[b]`,
    `[a][b]acrossfade=d=${XF}:c1=qsin:c2=qsin[music]`,
  );
} else graph.push("[0:a]aresample=48000,aformat=channel_layouts=stereo[music]");

const effects = M.effects ?? [];
effects.forEach((e, i) => {
  if (!existsSync(e.file)) throw new Error(`effect ${i}: ${e.file} is missing`);
  const heard = e.at ?? (e.beat === undefined ? NaN : t(e.beat));
  if (!(heard >= 0 && heard < DURATION)) throw new Error(`effect ${i} (${e.file}) needs a "beat" or an "at" inside the film`);
  let from = e.from ?? 0;
  let start = heard - ((e.peak ?? from) - from);
  // An attack too close to the film's start: drop the head of the effect, not its timing.
  if (start < 0) {
    from -= start;
    start = 0;
  }
  const trim = e.to === undefined ? `atrim=start=${n(from)}` : `atrim=${n(from)}:${n(e.to)}`;
  graph.push(
    `[${i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,${trim},asetpts=PTS-STARTPTS,afade=t=in:d=0.004,` +
      `volume=${e.gain ?? 0}dB,adelay=${Math.round(start * 48000)}S:all=1[e${i}]`,
  );
});
graph.push(
  `[music]${effects.map((_, i) => `[e${i}]`).join("")}amix=inputs=${effects.length + 1}:normalize=0:duration=longest,` +
    `apad=whole_dur=${DURATION},atrim=0:${DURATION}`,
);
const mix = graph.join(";");
const inputs = [M.source, ...effects.map((e) => e.file)].flatMap((f) => ["-i", f]);

const I = M.loudness ?? -14;
const TP = M.truePeak ?? -1;
mkdirSync("assets/showcase/music", { recursive: true });
await heavy("music", () => {
  const run = (args, opts) => {
    const [c, a] = lowPriority("ffmpeg", args);
    return spawnSync(c, a, opts);
  };
  const probe = `loudnorm=I=${I}:TP=${TP}:LRA=20:print_format=json`;
  const measure = (args) => {
    const r = run(["-hide_banner", "-nostats", ...args, "-f", "null", "-"], { encoding: "utf8" });
    const open = r.stderr.lastIndexOf("{");
    if (r.status !== 0 || open < 0) throw new Error(`could not measure the sound:\n${r.stderr.slice(-1500)}`);
    return JSON.parse(r.stderr.slice(open, r.stderr.indexOf("}", open) + 1));
  };
  // Half a decibel of room under the true peak, at four times the rate so it is a true peak. The
  // limiter takes a little loudness away, so the gain is corrected until the result is on target.
  const limiter = `aresample=192000,alimiter=limit=${(10 ** ((TP - 0.5) / 20)).toFixed(4)}:level=0:attack=2:release=60,aresample=48000`;
  const first = measure([...inputs, "-filter_complex", `${mix},${probe}`]);
  let gain = I - Number(first.input_i);
  if (!Number.isFinite(gain)) throw new Error("the mix is silent");
  for (let i = 0; i < 4; i++) {
    const m = measure([...inputs, "-filter_complex", `${mix},volume=${gain.toFixed(2)}dB,${limiter},${probe}`]);
    const miss = I - Number(m.input_i);
    if (Math.abs(miss) < 0.05) break;
    gain += miss;
  }
  const r = run(["-v", "error", "-y", ...inputs, "-filter_complex", `${mix},volume=${gain.toFixed(2)}dB,${limiter}`, "-c:a", "pcm_s24le", OUT], { stdio: "inherit" });
  if (r.status !== 0) throw new Error("the mix failed");
  const out = measure(["-i", OUT, "-af", probe]);
  if (Math.abs(I - Number(out.input_i)) > 0.5) console.warn(`music: ${out.input_i} LUFS, not ${I}: the peaks stop it from going louder. Use a denser track or a lower music.loudness`);
  console.log(`music: ${DURATION} s, ${effects.length} effect(s), gain ${gain.toFixed(2)} dB, ${out.input_i} LUFS, ${out.input_tp} dBTP -> ${OUT}`);
});
