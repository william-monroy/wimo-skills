// Stage C of the film: the finish, ffmpeg only.
// `node scripts/film/finish.mjs [--edl <path>] [--lang es,en] [--draft] [--overlay-format webm|png]`
// lays the overlay over the bed, puts the common look over everything (gate weave, halation,
// lifted blacks and soft highlights, a light vignette, fine grain that changes every frame), cuts
// and mixes the music as the EDL says, and writes renders/film-<id>/<output>-<lang>.mp4 (output: the EDL's "output", else "film")
// (H.264 high, crf 18 capped at 20 Mb/s so the grain does not swell the file, yuv420p, AAC 256k, +faststart). --draft writes a half size, quick encode to
// renders/film/<id>-draft-<lang>.mp4 for judging the rhythm. --music-only writes only the mixed
// music, renders/film/<id>-music.wav.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { loadEdl, takeFlag } from "./edl.mjs";
import { heavy, lowPriority } from "./heavy.mjs";

const args = process.argv.slice(2);
const { edl, path: edlPath } = loadEdl(takeFlag(args, "--edl"));
const langs = (takeFlag(args, "--lang") ?? "es,en").split(",");
const ovFormat = takeFlag(args, "--overlay-format") ?? "webm";
const draft = args.includes("--draft");
const { fps, width: W, height: H, duration: D, music: M } = edl;
const n = (x) => Number(x.toFixed(6));

const bed = resolve("renders", "film", `${edl.id}-bed.mp4`);
if (!existsSync(bed)) throw new Error(`no bed at ${bed}: run scripts/film/bed.mjs first`);

function ffmpeg(argv, label) {
  const [cmd, a] = lowPriority("ffmpeg", ["-hide_banner", "-v", "error", "-y", ...argv]);
  const r = spawnSync(cmd, a, { stdio: ["ignore", "inherit", "pipe"], encoding: "utf8" });
  if (r.status !== 0) throw new Error(`${label} failed:\n${r.stderr}`);
  return r.stderr;
}

// ---------------------------------------------------------------- music
/**
 * The track cut to the film: pieces of the track (the first from film time `start`, then one per
 * edit, each a jump to another point of the track, joined by an equal power cross fade), a hush
 * (low pass and a drop, eased in and out), a duck over the end, a fade out, measured loudness.
 */
function musicGraph() {
  const pieces = [];
  let filmAt = M.start;
  let trackAt = 0;
  for (const e of M.edits ?? []) {
    pieces.push({ filmFrom: filmAt, trackFrom: trackAt, filmTo: e.at, xf: e.crossfade ?? 0.25 });
    filmAt = e.at;
    trackAt = e.from;
  }
  pieces.push({ filmFrom: filmAt, trackFrom: trackAt, filmTo: D, xf: 0 });
  const f = [];
  pieces.forEach((p, i) => {
    const half = i > 0 ? pieces[i - 1].xf / 2 : 0;
    const tail = p.xf / 2;
    const a = p.trackFrom - half;
    const len = p.filmTo - p.filmFrom + half + tail;
    f.push(`[0:a]atrim=start=${n(Math.max(0, a))}:duration=${n(len)},asetpts=PTS-STARTPTS[p${i}]`);
  });
  let last = "p0";
  for (let i = 1; i < pieces.length; i++) {
    f.push(`[${last}][p${i}]acrossfade=d=${n(pieces[i - 1].xf)}:c1=qsin:c2=qsin[j${i}]`);
    last = `j${i}`;
  }
  const lead = Math.round((M.start - (pieces.length > 1 ? 0 : 0)) * 1000);
  f.push(`[${last}]adelay=${lead}:all=1,apad,atrim=duration=${n(D)},aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo[m]`);
  // Hush: the dry track and a low passed, quieter copy, mixed by an eased weight.
  if (M.hush) {
    const { from: a, to: b, ease: e, lowpass, gain } = M.hush;
    const g = Math.pow(10, gain / 20);
    const ramp = `(if(lt(t,${a}),0,if(lt(t,${a + e}),0.5-0.5*cos(PI*(t-${a})/${e}),if(lt(t,${b - e}),1,if(lt(t,${b}),0.5+0.5*cos(PI*(t-${b - e})/${e}),0)))))`;
    f.push(`[m]asplit=2[dry][wet0]`);
    f.push(`[wet0]lowpass=f=${lowpass}:p=2,lowpass=f=${lowpass}:p=2,volume=volume='${g}*${ramp}':eval=frame[wet]`);
    f.push(`[dry]volume=volume='1-${ramp}':eval=frame[dry1]`);
    f.push(`[dry1][wet]amix=inputs=2:normalize=0[h]`);
  } else f.push(`[m]anull[h]`);
  let tailLabel = "h";
  if (M.duck) {
    const { from: a, ease: e, gain } = M.duck;
    const g = Math.pow(10, gain / 20);
    f.push(`[h]volume=volume='if(lt(t,${a}),1,if(lt(t,${a + e}),1-(1-${g})*(0.5-0.5*cos(PI*(t-${a})/${e})),${g}))':eval=frame[dk]`);
    tailLabel = "dk";
  }
  const fo = M.fadeOut ?? 0;
  f.push(`[${tailLabel}]afade=t=out:st=${n(D - fo)}:d=${n(fo)}:curve=qsin[mix]`);
  return f.join(";");
}

function music(out) {
  const file = resolve(M.file);
  const graph = musicGraph();
  const { I, TP } = M.loudness ?? { I: -14, TP: -1 };
  const measure = ffmpeg(["-v", "info", "-i", file, "-filter_complex", `${graph};[mix]loudnorm=I=${I}:TP=${TP}:LRA=11:print_format=json[o]`, "-map", "[o]", "-f", "null", "-"], "music measure");
  const js = JSON.parse(measure.slice(measure.lastIndexOf("{"), measure.lastIndexOf("}") + 1));
  const ln = `loudnorm=I=${I}:TP=${TP}:LRA=11:measured_I=${js.input_i}:measured_TP=${js.input_tp}:measured_LRA=${js.input_lra}:measured_thresh=${js.input_thresh}:offset=${js.target_offset}:linear=true:print_format=summary`;
  ffmpeg(["-i", file, "-filter_complex", `${graph};[mix]${ln},aresample=48000,atrim=duration=${n(D)}[o]`, "-map", "[o]", "-c:a", "pcm_s24le", out], "music mix");
  console.log(`music: measured ${js.input_i} LUFS, ${js.input_tp} dBTP; target ${I} LUFS, ${TP} dBTP`);
}

// ---------------------------------------------------------------- picture
/** The common look, from a composited RGB frame to the encoder's format. */
function look(input, out) {
  const s = draft ? 0.5 : 1;
  const ow = Math.round((W * s) / 2) * 2;
  const oh = Math.round((H * s) / 2) * 2;
  // Gate weave: a smooth wander of about 1.5 px, a little zoom so no edge shows.
  const wx = `(0.9*sin(in*0.37)+0.5*sin(in*1.13+1.7)+0.25*sin(in*2.9))`;
  const wy = `(0.7*sin(in*0.29+0.4)+0.4*sin(in*0.97+2.1)+0.2*sin(in*3.3))`;
  const z = 1.006;
  const X = `(W/2+${wx})`;
  const Y = `(H/2+${wy})`;
  const hw = `(W/2/${z})`;
  const hh = `(H/2/${z})`;
  const weave = `perspective=x0='${X}-${hw}':y0='${Y}-${hh}':x1='${X}+${hw}':y1='${Y}-${hh}':x2='${X}-${hw}':y2='${Y}+${hh}':x3='${X}+${hw}':y3='${Y}+${hh}':interpolation=cubic:eval=frame`;
  return [
    `[${input}]${weave},format=gbrp,split=2[base][hi0]`,
    // Halation: the highlights, blurred wide, warmed, laid back over the frame by screen.
    `[hi0]curves=all='0/0 0.93/0 1/1',gblur=sigma=${n(26 * s)},colorchannelmixer=rr=1:gg=0.55:bb=0.32[hi]`,
    `[base][hi]blend=all_mode=screen:all_opacity=0.38[hal]`,
    // Lifted blacks, soft highlights, a light vignette.
    // Then the scale and the grain: fine, temporal, a touch stronger in the luma than in the colour.
    [
      `[hal]curves=all='0/0.035 0.25/0.255 0.75/0.74 1/0.955'`,
      `vignette=angle=0.3:mode=forward`,
      `format=yuv420p`,
      `scale=${ow}:${oh}:flags=lanczos`,
      `noise=c0s=${draft ? 6 : 9}:c0f=t+u:c1s=3:c1f=t+u:c2s=3:c2f=t+u[${out}]`,
    ].join(","),
  ].join(";");
}

const outDir = draft ? resolve("renders", "film") : resolve("renders", `film-${edl.id}`);
mkdirSync(outDir, { recursive: true });
const wav = resolve("renders", "film", `${edl.id}-music.wav`);
// A mix newer than the EDL (kept with --keep) is reused.
const fresh = existsSync(wav) && existsSync(edlPath) && statSync(wav).mtimeMs > statSync(edlPath).mtimeMs;
if (!fresh) await heavy("music", () => music(wav));
if (args.includes("--music-only")) {
  console.log(`music: ${wav}`);
  process.exit(0);
}
for (const lang of langs) {
  const ovPath = resolve("renders", "film", `${edl.id}-overlay-${lang}${ovFormat === "png" ? "" : `.${ovFormat}`}`);
  if (!existsSync(ovPath)) throw new Error(`no overlay at ${ovPath}: run scripts/film/overlay.mjs first`);
  const ovIn = ovFormat === "png" ? ["-framerate", String(fps), "-i", `${ovPath}/%05d.png`] : ["-c:v", "libvpx-vp9", "-i", ovPath];
  const out = draft ? resolve(outDir, `${edl.id}-draft-${lang}.mp4`) : resolve(outDir, `${edl.output ?? "film"}-${lang}.mp4`);
  // Both streams are retimed from their frame index: the WebM stores milliseconds, so a third of
  // its frames (n/30 ending in .x667) would sit a hair after the bed's frame and be shown one frame late.
  const graph = [`[1:v]format=rgba,setpts=N/(${fps}*TB)[ov]`, `[0:v]format=rgba,setpts=N/(${fps}*TB)[bd]`, `[bd][ov]overlay=format=auto:shortest=0:eof_action=pass[comp]`, look("comp", "v")].join(";");
  const enc = draft ? ["-c:v", "libx264", "-preset", "veryfast", "-crf", "21"] : ["-c:v", "libx264", "-profile:v", "high", "-preset", "slow", "-crf", "18", "-maxrate", "20M", "-bufsize", "40M"];
  await heavy(`finish ${lang}`, () =>
    ffmpeg(["-i", bed, ...ovIn, "-i", wav, "-filter_complex", graph, "-map", "[v]", "-map", "2:a", "-frames:v", String(edl.frames), "-r", String(fps), ...enc, "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", out], `finish ${lang}`),
  );
  console.log(`finish ${lang}: ${out}`);
}
if (!args.includes("--keep")) rmSync(wav, { force: true });
