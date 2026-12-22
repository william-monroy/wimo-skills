# Review

## Stills are not enough

`pnpm run stills <times>` jumps from one time to the next in one page. It is the fastest way to check layout and
copy, but it never shows what builds up when frames are painted in order: ghosts of earlier
scenes, animations stuck at their start, a span frozen by an exception, a crossfade between dark
and light. Every round ends on a real render of the parts that changed:

```sh
pnpm run render --from 20 --to 45 --no-join
ffmpeg -i renders/review/<name>-en-from-20.00.mp4 -vf "fps=3,scale=320:180,tile=10x8:padding=4" -frames:v 1 sheet.jpg
```

A range off the span grid (25 s by default: 0, 25, 50, ...) is a review render: it goes to
`renders/review/` and never into the film. To fix part of the film, redo whole spans with the
grid's limits (`--from 25 --to 50 --no-join`), then `pnpm run join` (it stops on a gap or an
overlap) and `pnpm run finish`. A `--no-join` render of the whole film removes the old spans
first.

Before a full render, check that a frame does not depend on how it was reached. Take the times of
the riskiest scenes (3D, typing, morphs) two ways and compare:

```sh
pnpm run stills 13 --open-at 13 --stills-dir renders/same/fresh-13
pnpm run stills 13 --play --stills-dir renders/same/played-13
python3 -I tools/samecheck.py renders/same/fresh-13 renders/same/played-13
```

One time per comparison: only the first still of a command comes from a fresh page. Give each time its
own folder, because every run empties the one it writes to.

`DIFF` means something in the scene keeps state between frames or reads a clock.

Look at the sheet, then at full size frames of every scene (`ffmpeg -ss <t> -i <file> -frames:v 1`).

## Checklist per round

- Every text in every language: spelling, the product name exactly as written, numbers true today.
- Every component state reached on its beat (selected, typed, moved, approved, dark).
- Readable at 1080p: nothing important under 14 px after the camera's scale; labels in front of
  moving tiles.
- Every card sized to its content: no card more than a third empty.
- Charts whole: axes, labels and legends inside their cards, every series drawn, in the brand's
  colors.
- No ghost frames, no gray dissolves, no empty frames at scene starts (3 fps sheet of the render).
- Cuts on the beat: `python3 -I tools/beatcheck.py <video> <bpm> <phase>` (in the project); within one frame is
  on the beat, two or three frames early still reads as on it, late does not.
- A story: the promise is said, the object is there from the first shot to the last, the turn is felt
  with the sound off, no warning or requirement is on screen, and nothing unreleased is in it.
- Sound: `ffmpeg -i <final> -af ebur128=peak=true -f null -` gives about -14 LUFS and a peak
  under -0.5 dBFS.
- The delivery file: 1920x1080, the planned fps and duration, H.264 High yuv420p, AAC 48 kHz.

## Rounds

At least two rounds on real frames before showing it. Keep each round's sheets and stills in a
dated folder, so the next round compares against them. Apply the review of the first language
to the others before rendering them.
