---
name: launch-film
description: Makes a vertical launch film (1080x1920, 30 fps, 60 to 75 s) in the style of a brand cinema spot, for any product or topic, in one or more languages. It opens on a wordmark typed on cream paper, cuts a montage of licensed footage to the beats of the music with one white serif word per beat building questions, breathes on a quiet planet, bursts through textures with small monospace labels, and ends on a cream card with a line that cycles the product's integrations and the final wordmark. Covers the whole process, from the script and licensed footage to measuring the music, the edit decision list, the three stage render (ffmpeg bed, transparent HyperFrames overlay, finish with look and music) and the review rounds. Use when the user asks for a launch film, a brand manifesto video, a vertical film cut to music, words over footage, a teaser for a product launch, or to recreate this kind of film for another product.
license: Apache-2.0. See LICENSE and NOTICE at the repository root
compatibility: Needs ffmpeg, Node.js 20+ with pnpm, python3 with numpy and Pillow, and HyperFrames 0.9.65 (installed by the template). Tested on macOS.
metadata:
  author: William Monroy
  version: "0.1.0"
---

# Launch film (vertical, cut to the music)

A recipe proven on a shipped 73 second launch film. Everything needed to repeat it for another
product or topic is here: the structure and the script, the footage and the music, the code
(in `assets/template/`) and the review. Time lives in one file only, the EDL (edit decision
list); the code knows nothing about seconds.

All paths below are relative to this skill's directory.

## Before you start

- Read `references/structure-and-script.md` in full: it is the creative core.
- New project: `scripts/new-project.sh <dir>`, then `pnpm install` inside it (installs
  HyperFrames 0.9.65 and GSAP, and copies GSAP into `assets/vendor/`). You also need ffmpeg and
  python3 with numpy and Pillow. In an existing HyperFrames repository, copy `assets/template/`
  in and adjust paths.
- Machine etiquette: one heavy task at a time (an ffmpeg encode, a HyperFrames render or
  snapshot), at low priority, with `--workers 1`. When other heavy jobs share the machine, set
  `FILM_HEAVY_LOCK=<dir>`: `heavy.mjs` and `scripts/heavy.sh` take that lock and check free memory
  (at least 25%), load (under 20) and disk (at least 4 GB). Leave no servers or previews running.
  Prefer `pnpm exec` over `npx`.

## Phases (each one leaves something on disk and a DONE / NEXT line in a progress file)

1. **Brief and script.** Product, promise, audience, languages, what cycles in the end line,
   wordmark. Write the script with the formula in `references/structure-and-script.md`: 11
   questions over 44 beats, 22 labels, line 1 and line 2 with a slot. Run it through the "never on
   screen" filter and fact check every name and claim (only what the product does today).
2. **Shot list.** One shot per word beat (q01..q35) and one texture per label (l01..l22), each with
   a main and an alternate. Criteria in `references/footage-and-music.md`.
3. **Footage, still and music.** Freely licensed sources, vertical 1080x1920 crops of 4 s, all
   intra, a manifest with the license of every clip, contact sheets. Three instrumental music
   candidates. See `references/footage-and-music.md`.
4. **Measure the music.** `python3 -I scripts/music.py <track> beats.json --jump <beat> <from> <to>`:
   tempo, beat grid, downbeats, loudness curve, last sound and the test for a jump to the track's
   own ending. Never trust a catalogue BPM; compare the grid with a constant tempo fit at the start
   and the end of the track.
5. **EDL.** Copy `scripts/plan_example.py` into the project and adapt it (word table, clips, beats,
   scenes, music). `tune.json` adjusts each shot, `pos.json` each word and label. It writes
   `assets/film/edl.json`. Full schema in `references/pipeline.md`.
6. **Composition.** In `compositions/film.html` edit only the blocks marked `EDIT`: `COPY` per
   language, `AGENTS` (what cycles in the slot), `SUB` (two lines under the wordmark), `LETTERS`
   and `BETWEEN` (the wordmark and its in-between glyphs), and if you like the drawing in
   `drawAgent`. Optional touches (marks instead of names, a letter that turns into the product's
   icon) are in `references/techniques.md`.
7. **Render.** `pnpm film:bed`, `pnpm film:overlay --lang en,es`, `pnpm film:finish --lang en,es`
   (or `pnpm film`). Fast draft: `pnpm film:finish --draft --lang en`. Details and known traps in
   `references/pipeline.md`.
8. **Review, at least two rounds on real frames.** Checklist in `references/review.md`: every word
   in every language, every label, every shot at full resolution looking for brands, signs, screens
   and faces, rhythm on a contact sheet, frame exact sync. Fix in the EDL (`tune.json`,
   `pos.json`) and render again only what changed (the bed caches per shot).
9. **Delivery.** When someone reviews it, deliver one language first with its sheets, then the rest
   with every correction folded in. Final sheets at 3 fps (6x5 of 270x480) and named stills, a film
   doc (how to rebuild, licenses and credits, the music edit with numbers, deviations from the
   brief, alternate clips used), and cleanup of intermediates. Keep each delivered version (a git
   tag and a copy of the file) before changing it.

## What matters most (learned the hard way)

- **Words must read** on every shot: first try another in point or framing, then pull the shot's
  exposure, then move the word, and only last a very soft radial shade (at most 0.35). Never a box,
  an outline or a hard shadow.
- **Labels last about 13 frames**: monospace 600 at 39 px, two frame fades, and a wide radial shade
  on bright or busy textures.
- **Never on screen**: a readable brand or logo, a sign of a real place, a readable screen, a
  child's face, a face looking at the camera, a license plate, a person's name, a city. Check at
  1080x1920, not on the sheet. If it shows: another framing, another window, `soften` in the EDL,
  or the alternate.
- **Frame exact sync**: the overlay compares every boundary with the frame's time plus 1 ms, and
  the finish retimes the bed and the overlay by frame index (the WebM stores milliseconds).
  Without this, words land one or two frames late.
- **The huge word's colour fringe must not leak** into the next words (reset `textShadow`).
- **Bitrate**: moving grain swells the file; final x264 crf 18 capped at 20 Mb/s (about 180 MB for
  73 s).

## References

- `references/structure-and-script.md`: the six parts, timings, the script formula, type and look.
- `references/footage-and-music.md`: finding, cropping and licensing footage, stills and music;
  measuring and editing the track.
- `references/pipeline.md`: the EDL, the three stages, commands, tools and known traps.
- `references/review.md`: rounds, sheets, checklists and the order of fixes.
- `references/techniques.md`: optional touches (integration marks, the turning letter).
- `assets/template/`: a ready HyperFrames project (scripts, composition, sequence, kit, OFL fonts,
  the example EDL of a shipped film).
- `scripts/`: `new-project.sh`, `music.py`, `motion.py`, `plan_example.py` (with example `tune`
  and `pos`), `sheet.py`, `wordsheet.py`, `legib.py`, `review.py`, `heavy.sh`.
