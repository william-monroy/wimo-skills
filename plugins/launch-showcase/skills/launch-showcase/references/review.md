# Review

## Stills are not enough

`pnpm run stills <times>` loads a fresh page for each time. It is the fastest way to check layout and
copy, but it never shows what builds up when frames are painted in order: ghosts of earlier
scenes, animations stuck at their start, a span frozen by an exception, a crossfade between dark
and light. Every round ends on a real render of the parts that changed:

```sh
pnpm run render --from 20 --to 45 --no-join
ffmpeg -i renders/<name>-en-from-20.00.mp4 -vf "fps=3,scale=320:180,tile=10x8:padding=4" -frames:v 1 sheet.jpg
```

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
- Cuts on the beat: `python3 -I scripts/beatcheck.py <video> <bpm> <phase>`; within one frame is
  on the beat, two or three frames early still reads as on it, late does not.
- Sound: `ffmpeg -i <final> -af ebur128=peak=true -f null -` gives about -14 LUFS and a peak
  under -0.5 dBFS.
- The delivery file: 1920x1080, the planned fps and duration, H.264 High yuv420p, AAC 48 kHz.

## Rounds

At least two rounds on real frames before showing it. Keep each round's sheets and stills in a
dated folder, so the next round compares against them. Apply the review of the first language
to the others before rendering them.
