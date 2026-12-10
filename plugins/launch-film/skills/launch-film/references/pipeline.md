# Pipeline: the EDL and three stages

```
assets/film/edl.json --> A bed.mjs -----> renders/film/<id>-bed.mp4             (footage only, ffmpeg)
                     +-> B overlay.mjs -> renders/film/<id>-overlay-<lang>.webm (transparent, HyperFrames)
                     +-> C finish.mjs --> renders/film-<id>/<output>-<lang>.mp4 (look and music)
```

Every script takes `--edl <path>` and names its outputs after the EDL's `id`: another cut is
another EDL with the same code.

## Commands

```sh
pnpm film:bed
pnpm film:bed --clean
pnpm film:overlay --lang en,es
pnpm film:overlay --lang en --stills 6.2,9.1 --stills-dir .hyperframes/stills
pnpm film:finish --lang en,es
pnpm film:finish --draft --lang en
pnpm film:finish --music-only
pnpm film:finish --keep --lang en
pnpm film
```

In order: A, caching one segment per group of shots; A, deleting the cache after joining; B, in
spans of 25 s (`--span`); overlay PNG stills; C final (x264 high crf 18, capped at 20 Mb/s, AAC
256k); C at 540x960, fast, into `renders/film/<id>-draft-en.mp4`; the music mix only,
`renders/film/<id>-music.wav`; keep the mix, which is reused while it is newer than the EDL; all
three stages.

With other heavy jobs on the machine, set `FILM_HEAVY_LOCK=<dir>` and optionally
`FILM_PROGRESS_LOG=<md>` before the command. Reference times on an Apple M3: a full bed about 15
min (incremental, seconds to a few minutes), the overlay about 10 to 60 min per language depending
on load, the finish about 25 min per language, a draft 6 min.

## The EDL

```jsonc
{
  "id": "turn", "output": "launch-film", "fps": 30, "width": 1080, "height": 1920,
  "frames": 2201, "duration": 73.3667,
  "shots": [   // contiguous from 0 to frames, in frame exact seconds
    { "id": "p2-05", "src": "q05", "start": 8.4433, "end": 9.8667,
      "in": 0.8, "speed": 1.0,             // seconds into the clip; 0.8 to 1.25x
      "push": [1.0, 1.03], "center": [0, 0], "drift": [0, 0],   // subpixel zoom, output px
      "exposure": -0.4,                    // stops
      "whip": { "out": 3, "dir": 1 },      // horizontal blur over the last (or first) frames
      "flash": [0, 1],                     // frames with a white flash
      "xfade": { "type": "circleopen", "frames": 5 },   // dissolve INTO this shot
      "fadeTo": { "color": "#E6E2D3", "from": 55.4, "to": 57.8 },
      "soften": [[380, 690, 560, 440, 16, 70]] },        // [x, y, w, h, sigma, feather]: a sign or screen
    { "id": "earth", "src": null, "start": 36.6667, "end": 40.9 }   // black: the overlay is opaque there
  ],
  "words": [ { "key": "1.5", "start": 8.4433, "end": 9.8667, "x": 0.5, "y": 0.42, "shade": 0.3,
               "fx": "scatter", "fxFrom": 8.09 }, { "key": "2.3", "fx": "huge" } ],
  "labels": [ { "key": 0, "start": 41.03, "end": 41.5, "shade": 0.35 } ],
  "scenes": {
    "wordmarkIn": { "start": 0, "letters": [0.4, 1.4, 2.09, 2.78, 3.49], "settle": 4.19,
                    "stretch": 4.19, "open": 4.9, "push": 5.25, "end": 5.6 },
    "agent": { "start": 6.31, "end": 7.37 }, "earth": { "start": 36.67, "end": 40.9 },
    "card": { "start": 57.47, "full": 57.83 },
    "endLine": { "line1": [57.47, 59.07], "line2": 60.67, "names": [61.0, 61.37, 61.7, 62.07, 62.4],
                 "settle": 62.77, "fade": [65.93, 66.3] },
    "wordmarkOut": { "letters": [], "settle": 0, "line1": 0, "line2": 0 }
  },
  "music": { "file": "assets/film/music/cand-1.mp3", "title": "", "artist": "", "license": "",
             "start": 0.149, "edits": [], "hush": { "from": 36.67, "to": 40.9, "ease": 0.5, "lowpass": 500, "gain": -10 },
             "duck": { "from": 57.83, "ease": 1, "gain": -6 }, "fadeOut": 4,
             "loudness": { "I": -14, "TP": -1 }, "grid": { "bpm": 84.955, "filmBeats": [] } }
}
```

`edits` (a jump to another part of the track): `[{ "at": <film s>, "from": <track s>, "crossfade": 0.25 }]`;
at film time `at` the track continues from `from`, with an equal power crossfade. A generator
writes the EDL (`scripts/plan_example.py`); do not edit it by hand except to experiment.

## Stage A: the bed (`scripts/film/bed.mjs`)

Per shot: `-ss in -t` of the clip, `setpts` for speed, `fps`, padding and trimming to the exact
length, `perspective` with `eval=frame` (subpixel push and drift; its variables are `W`, `H`,
`in`), then `exposure`, the whip (`dblur` per frame), `flash` (drawbox), `soften` (split, gblur
and a soft edged mask built with `geq`), `fadeTo`. Shots with `xfade` chain into a group. Each
group is encoded as a segment (crf 14) named after the hash of its content, and all of them join
with concat without re-encoding.

Traps:
- Every segment needs the same time base (`-video_track_timescale 15360`) and bt709 tags
  (`setparams`), or concat resets the filter and decoders renumber frames.
- Raising `VERSION` in `bed.mjs` invalidates the whole cache; adding a new option does not need it.
- Homebrew's ffmpeg may lack `drawtext`: the sheets are drawn with PIL.

## Stage B: the overlay (`scripts/film/overlay.mjs` and `compositions/film.html`)

It mounts a temporary project in `.hyperframes/mount/film-<id>/` with the sequence (duration
adjusted), the composition, GSAP, the kit with its `const LANG = "<lang>";` line rewritten, the
fonts, a small Earth (512 px, optional) and `assets/film/edl.js` with `FILM_EDL` and `FILM_SPAN`.
It renders each span with `pnpm exec hyperframes render <mount> --format webm --workers 1
--quality looks` and joins them without re-encoding. HyperFrames' `--start/--end` only work for
MP4, which is why spans are separate mounts. Any new asset folder the composition loads (icons,
images) must be copied into the mount too.

The composition is a single `draw(t)` function registered as the painter of a paused GSAP
timeline (`Film.timeline([painter])`, `Film.register("film", tl, [painter])`); every frame is
drawn from scratch from the EDL, deterministically (fixed seeds, no `Math.random`).

Traps:
- WebM VP9 with alpha: decode with `-c:v libvpx-vp9` or the alpha is lost. About 5 MB per language.
- Compare boundaries with `t + 0.001`: EDL times are rounded to 0.1 ms and a frame's time can fall
  just short of a boundary.
- Reset `wordEl.style.textShadow` on normal words; the huge word leaves its colour fringe behind.
- `hyperframes snapshot` sometimes exits with code 1 on its first run even though it saved the
  PNGs; if so, run it again.
- The composition assumes 1080x1920; fonts load with `document.fonts.load` before any measuring.

## Stage C: the finish (`scripts/film/finish.mjs`)

Music: pieces of the track with `adelay`, the murmur (a dry and a filtered mix with a cosine
ramp), the duck, `afade`, two pass loudnorm (the measuring pass needs `-v info`). Picture: the bed
and the overlay retimed by index (`setpts=N/(30*TB)`; the WebM stores milliseconds and a third of
its frames would otherwise land a frame late), the overlay on top, the look (gate weave with
`perspective` and the variable `in`, halation of highlights above 93%, curves, a 0.3 vignette,
lanczos scaling, temporal noise) and the encode.

Traps:
- Filter chains join with `,` inside a chain and `;` between chains; one `;` too many leaves
  inputs unconnected ("Error binding filtergraph inputs/outputs").
- `perspective` has no `n`: use `in`.
- Without a bitrate cap, moving grain swells the final to about 670 MB; with crf 18 and
  `-maxrate 20M -bufsize 40M` it stays near 187 MB.

## Tools (`scripts/`)

- `music.py`: measures the track (see `footage-and-music.md`).
- `motion.py`: motion and brightness per clip, to pick windows.
- `plan_example.py` with `tune.example.json` and `pos.example.json`: the EDL generator of the
  reference film.
- `sheet.py <video> <out.jpg> <cols> <w> <frames...|@edl.json|every:N>`: a contact sheet.
- `wordsheet.py <bed> <stills dir> <out.jpg> <w> <cols> <times>`: composites the overlay PNGs over
  bed frames (check words without rendering the film).
- `legib.py <edl> <bed> <copy.json> [lang]`: luminance behind every word, flags FIX.
- `review.py <final.mp4> <lang> <dir> name=seconds ...`: sheets at 3 fps (6x5 of 270x480,
  `<lang>-01.jpg`...) and full resolution stills.
- `heavy.sh <command>`: the shared lock and the memory, load and disk checks.
- `new-project.sh <dir>`: a new project from `assets/template/`.

## The film doc (a deliverable)

`docs/FILM-<ID>.md`: how to rebuild, sources and licenses from the manifest (with credits such as
ESA/NASA/JPL-Caltech), the music edit with numbers, what differs from the brief and why, the
alternate clips used and why.
