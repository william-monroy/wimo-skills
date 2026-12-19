---
name: launch-showcase
description: Makes a horizontal launch showcase (1920x1080, 30 fps, 60 to 90 s) for a UI product, a component library, a design system or an app, built from the product's REAL React components rendered frame by frame inside HyperFrames and cut to the beats of the music. Macro shots and 3D tilts over live components, a mosaic that switches states on the beat, a typed prompt, product screens that assemble themselves, theme and language swaps, statements on a dark surface, a closing count and the logo. Covers the whole process, from the script and the beat map to the deterministic stage (state and paint per scene), the music edit, span renders under a shared lock, the finish and the review rounds on real renders. Use when the user asks for a launch video, a product showcase, a promo of a component library or design system, a 16:9 video made from real UI, a video like a framework or app launch, or to recreate this kind of showcase for another product.
license: Apache-2.0. See LICENSE and NOTICE at the repository root
compatibility: Needs ffmpeg, Node.js 20+ with pnpm, python3 with numpy and Pillow, React 19 components, and HyperFrames 0.9.65 (installed by the template). Tested on macOS.
metadata:
  author: William Monroy
  version: "0.1.0"
---

# Launch showcase (16:9, real components, cut to the music)

A recipe proven on a shipped 85 second showcase of a React component library. The picture is
not a screen recording and not a mockup: a small React app (the stage) renders the product's own
components, and HyperFrames seeks it frame by frame. Every frame is a function of the film time,
so any frame can be rendered, in any order, at full quality.

Paths under `scripts/`, `references/` and `assets/template/` are relative to this skill's
directory. Paths under `tools/`, `stage/`, `sequences/`, `assets/showcase/`, `renders/` and the
`pnpm run ...` commands are inside the project that `scripts/new-project.sh` creates (it copies
`assets/template/` into the project and the Python tools and `heavy.sh` into `tools/`).

## Before you start

- Read `references/structure.md` (the sections, the beat map, the copy) and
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
   fonts, logo, what never goes on screen). Only what is published today goes on screen.
2. **Music.** Instrumental, licensed for the use (read the license, record it next to the track).
   Measure the grid: `python3 -I tools/music.py <track> beats.json`. Never trust a catalogue
   BPM. To shorten it, cut whole bars between downbeats and check the join with
   `python3 -I tools/cutcheck.py <track> <bpm> <phase> <from> <to>`. The grid lives only in
   `showcase.config.json` (`music.bpm`, `music.phase`); the stage reads it from there. `phase` is
   the time in seconds of beat 0, a downbeat, in the edited track: run `music.py` on the edited
   track (`pnpm run music` writes it) and take `downbeats[0]`, the first downbeat
   (`beats[downbeatPhase]`), not `downbeatPhase`, which is an index.
3. **Beat map.** Sections in beats (`references/structure.md`): intro and logo, mosaic, a stop bar
   statement, a run of one component family per 4 beats, a break statement, the agent or workflow
   part, a full screen assembling, a break, accessibility and languages, theming, the count, the
   statements and the end. Write it as a table of beats before any code.
4. **Stage.** One file per scene in `assets/template/stage/src/scenes/` style: copy per language,
   `state(t)` for discrete states, `paint(t)` for camera and entrances, everything placed with
   `tb(beat)`. Real components only; draw by hand only what the product does not have (statements,
   the logo animation, diagrams). Patterns and traps in `references/stage.md`.
5. **Stills, then real renders.** `pnpm run stage`, `pnpm run stills <times>` for layout and copy. Then a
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
- `references/structure.md`: sections, beat map, copy and brand rules.
- `references/stage.md`: scene anatomy, library wiring, camera, traps and their fixes.
- `references/review.md`: review rounds, checklists, what only a real render shows.
- `scripts/`: `new-project.sh`, `music.py` (grid), `cutcheck.py` (music cut), `beatcheck.py`
  (cuts on the beat), `sheet.py` (contact sheets), `heavy.sh` (the lock for shell commands).
  `new-project.sh` copies the Python tools and `heavy.sh` into the project's `tools/`.
