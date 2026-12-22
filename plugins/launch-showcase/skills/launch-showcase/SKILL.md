---
name: launch-showcase
description: Makes a horizontal product video (1920x1080, 30 fps) from the product's REAL React components and screens, rendered frame by frame in HyperFrames and cut to the beats of the music. Three formats, a launch showcase of a component library, design system or platform (60 to 90 s), a story film for a new version of an app or tool with a problem, a turn and a payoff (45 to 65 s), and a short about a single feature (20 to 35 s). Covers the whole process, from choosing the format and writing the treatment to the deterministic stage, music and effects, span renders, the finish and the review on real renders. Use when the user asks for a launch video, a product video or promo, a video of the news in a release, a teaser of one feature, a demo made from real UI, a 16:9 video like a framework or app launch, or to recreate one of these for another product. In Spanish, "un video para presentar la v2", "un video de las novedades", "un video corto de esta función".
license: Apache-2.0. See LICENSE and NOTICE at the repository root
compatibility: Needs ffmpeg, Node.js 20+ with pnpm, python3 with numpy and Pillow, React 19 components, and HyperFrames 0.9.65 (installed by the template). Tested on macOS.
metadata:
  author: William Monroy
  version: "0.2.0"
---

# Launch showcase, story and feature short (16:9, real UI, cut to the music)

A recipe proven on three shipped films: an 85 second showcase of a React component library, a 61
second story about a new version of an app, and a 34 second short on one feature. The picture is not a screen recording and not a mockup: a small React app (the stage) renders the product's own
components, and HyperFrames seeks it frame by frame. Every frame is a function of the film time,
so any frame can be rendered, in any order, at full quality.

Paths under `scripts/`, `references/` and `assets/template/` are relative to this skill's
directory. Paths under `tools/`, `stage/`, `sequences/`, `assets/showcase/`, `renders/` and the
`pnpm run ...` commands are inside the project that `scripts/new-project.sh` creates (it copies
`assets/template/` into the project and the Python tools and `heavy.sh` into `tools/`).

## Choose the format first

| The user has | Format | Read |
| --- | --- | --- |
| A catalogue of parts: a library, a design system, a platform | Showcase, 60 to 90 s | `references/structure.md` |
| A new version of an app or a tool, or "a video of the news" | Story, 45 to 65 s | `references/formats.md`, Story |
| One feature | Feature short, 20 to 35 s | `references/formats.md`, Feature short |

A story is not a showcase with a sad opening: it has a promise, one object that runs through the
whole film, and a turn where things go wrong and the product brings them back.

## Before you start

- Read the format's reference, then the brand part of `references/structure.md` (and its copy
  part for a showcase), and
  `references/stage.md` (how a scene is written and what breaks determinism) in full.
- New project: `scripts/new-project.sh <dir>`, then `pnpm install` inside it. `pnpm run stage` and
  `pnpm run stills 2,6,10,14,18` render the demo scenes as they are, which proves the setup.
- Wire the library in `stage/ui.config.json` (installed from npm, or resolved from a local
  checkout's source) and `stage/src/integrations.tsx` (providers, deterministic switches).
- Machine etiquette: one heavy task at a time (a render, a snapshot, an encode), at low priority,
  with `--workers 1`. Set `FILM_HEAVY_LOCK=<dir>` when other heavy jobs share the machine; with
  `FILM_HEAVY_QUEUE=<dir>/<job>` waiting jobs take turns. Leave no servers running.

## Phases (each one leaves something on disk and a DONE / NEXT line in a progress file)

1. **Brief and facts.** Product name exactly as written, version, what it has today (counts of
   components, charts, languages, integrations), audience, languages of the film, brand (colors,
   fonts, logo, what never goes on screen). Only what is published today goes on screen. Every
   number keeps its source and its condition. Then the treatment, on one page, with the seven parts
   listed in `references/formats.md`, approved by the person who asked for the film before any code.
2. **Music.** Instrumental, licensed for the use (read the license, record it next to the track).
   Measure the grid: `python3 -I tools/music.py <track> beats.json`. Never trust a catalogue
   BPM. To shorten it, cut whole bars between downbeats and check the join with
   `python3 -I tools/cutcheck.py <track> <bpm> <phase> <from> <to>`. The grid lives only in
   `showcase.config.json` (`music.bpm`, `music.phase`); the stage reads it from there. Effects on
   the action go in `music.effects`. `phase` is
   the time in seconds of beat 0, a downbeat, in the edited track: run `music.py` on the edited
   track (`pnpm run music` writes it) and take `downbeats[0]`, the first downbeat
   (`beats[downbeatPhase]`), not `downbeatPhase`, which is an index.
3. **Beat map.** For a story or a short, the parts of `references/formats.md` in beats. For a
   showcase, the sections of `references/structure.md`: intro and logo, mosaic, a stop bar
   statement, a run of one component family per 4 beats, a break statement, the agent or workflow
   part, a full screen assembling, a break, accessibility and languages, theming, the count, the
   statements and the end. Write it as a table of beats before any code.
4. **Stage.** One file per scene in `assets/template/stage/src/scenes/` style: copy per language,
   `state(t)` for discrete states, `paint(t)` for camera and entrances, everything placed with
   `tb(beat)`. Real components only; draw by hand only what the product does not have (statements,
   the logo animation, diagrams). Patterns and traps in `references/stage.md`.
5. **Stills, then real renders.** `pnpm run stage`, `pnpm run stills <times>` for layout and copy. A
   red frame means the stage did not load, and says why. Check that frames repeat: render a time
   with `--open-at` and with `--play`, and compare both with `tools/samecheck.py` (`references/review.md`). Then a
   real span render (`pnpm run render --from a --to b --no-join`) of every part you changed: some
   faults only appear when frames are painted in sequence (see `references/review.md`).
6. **Full render and finish.** `pnpm run music`, `pnpm run render --no-join`, `pnpm run join`,
   `pnpm run finish`. Spans of 25 s on a fixed grid (0, 25, 50, ...). Redo one span with the
   grid's limits (`pnpm run render --from 25 --to 50 --no-join`) and join again; `join` refuses
   gaps and overlaps. A range off the grid is a review render and goes to `renders/review/`.
7. **Review, at least two rounds on real frames.** `references/review.md`: every text in every
   language, every component state, readability at 1080p, no ghost frames, charts whole, cuts on
   the beat (`python3 -I tools/beatcheck.py <video> <bpm> <phase>`), loudness.
8. **Other languages.** Only after the first language is approved: the copy is per scene, the
   locale goes through `integrations.tsx`, and dates, money and component labels follow it.

## Where to render

Write and take stills on the laptop; send full renders to a machine that can be busy, if there is
one. Push the branch, copy what git ignores (the built stage, the sound, licensed fonts and images),
compare checksums on both sides, and render there. No GPU is needed, WebGL included. If HyperFrames
does not find its browser on a server, the cache folder may be writable by the group: set
`HYPERFRAMES_CACHE_DIR` to a folder with mode 700, inside folders only you can write to, and run `pnpm exec hyperframes browser ensure`.

## Rules that keep it working

- Time lives in beats. A scene never reads the clock, `Date`, `performance.now` or timers.
- Discrete states are props from `state(t)`; continuous motion is `paint(t)`. Data passed to
  components keeps a stable identity (module level), or charts restart their morphs.
- CSS transitions are off on the stage; CSS animations are paused and seeked to the film time;
  JavaScript entry animations are skipped and settled (`settleMotion`).
- The film's length is `FILM_DURATION` in `stage/src/kit.ts`, and the last scene ends there; a
  closing card holds to it with `statement(..., { until: FILM_DURATION })`. `pnpm run stage`
  reads both from the bundle and stops if they differ. It also stops when a scene shows again
  after a full frame scene (`opaque: true`, as every statement) that covered it ends. If the
  bundle cannot load outside a page (a library touches the DOM when imported), it warns, takes
  the length from `kit.ts` and checks neither.
- Inactive scenes are hidden and clipped; later scenes draw above earlier ones, so a scene that
  starts early stays transparent until its beat. Prefer hard cuts on the beat to dissolves.
- Images (avatars, logos) are local files under `assets/showcase/`; the render never needs the
  network. Placeholder people get fictional names, never real clients.

## Files

- `assets/template/`: the project (stage, sequence page, scripts, config).
- `references/formats.md`: the story and the feature short, real app screens, unfinished features, sound.
- `references/structure.md`: the showcase's sections and beat map, copy and brand rules.
- `references/stage.md`: scene anatomy, library wiring, camera, traps and their fixes.
- `references/review.md`: review rounds, checklists, what only a real render shows.
- `scripts/`: `new-project.sh`, `music.py` (grid), `cutcheck.py` (music cut), `beatcheck.py`
  (cuts on the beat), `samecheck.py` (a frame is the same however it is reached), `sheet.py`
  (contact sheets), `heavy.sh` (the lock for shell commands).
  `new-project.sh` copies the Python tools and `heavy.sh` into the project's `tools/`.
