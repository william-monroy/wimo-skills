# Review

At least two rounds, always on real frames (never from memory or only on the sheet). Every fix
goes into the EDL (`tune.json`, `pos.json`) or the composition; regenerate the EDL and render only
what is needed.

## Round 0: material

- Contact sheets of main and alternate clips: brands, signs, faces, screens.
- `sheet.py <bed> bed.jpg 10 216 @edl.json`: the middle frame of every shot of the bed; rhythm of
  palettes, framings, nothing cropped too tight.

## Round 1: overlay over the bed (without rendering the film)

1. Overlay stills at the middle of every word (for the scattered word, also during its fall; for
   the huge one, before and during the tear) in every language:
   `pnpm film:overlay --lang en,es --stills <times> --stills-dir .hyperframes/stills`.
2. `wordsheet.py` to composite them over the bed and `legib.py` to measure. Every word: readable,
   centred or where it was placed, not clipped, in order, white (no inherited colour fringe).
3. Drawn parts: wordmark (in-between glyphs, centring), the opened bar with the shot inside, the
   product drawing, the planet, labels, the end line with an item in the slot, the closing
   wordmark.
4. Order of legibility fixes: in point or framing, the shot's exposure (down to -0.6), the word's
   position, a soft radial shade (at most 0.35). Never a box or an outline.

## Round 2: the whole film

1. A draft (`--draft`) or the final of one language; a 2 fps sheet
   (`ffmpeg -vf fps=2,scale=135:240,tile=14x11`) for rhythm: every cut on a beat, every word for
   its beat.
2. Stills at 1080x1920 of:
   - every bright or busy label, including its first frame (the fade and the dissolve eat the
     contrast);
   - every shot with people, shoes, clothing, vehicles, stations, screens or cities (brands, signs,
     monitors, plates, license plates);
   - the last frame of every shot with a person facing the camera (it must stay a silhouette if
     that was the decision);
   - the first frames of every shot with a flash, a blink or an overexposed start.
3. Sync: extract the frames around a word change from the overlay and from the final
   (`select='between(n,a,b)'`, tile) and compare; the word changes on the same frame as the cut.
4. Audio: `ebur128` of the final (near -14 LUFS, peak -1), the music starting on the first cut, the
   murmur on the planet, the opening on the first label, an ending with no abrupt cut.
5. Size and format: the EDL's frame count, 30 fps, yuv420p, faststart.

## Typical fixes

| Problem | Fix |
| --- | --- |
| White word over a bright area | another `in`, `exposure`, `pos` x/y, `shade` |
| Word over text in the footage (keys, digits) | move `y` to a plain area |
| Label that does not read | `L<k>` with `shade` 0.35, `exposure`, `push` and `center` to move the bright part away |
| Overexposed first frames | drop the `flash`, a later `in` |
| Readable sign or screen | `soften` with a generous box (the camera moves), a crop, or the alternate |
| A recognisable face | lower `exposure`, cut earlier, or the alternate |
| A word one frame late | the 1 ms tolerance in `draw(t)` and `setpts=N/(fps*TB)` in the finish |
| Cards with blotches or dark corners | less mottling, a softer finish vignette |
| A huge file | the bitrate cap |
| A drawn icon that reads as something else in some pose (a globe as a crosshair) | hold it near its readable pose instead of spinning it freely |

## Delivery for human review

- One language first, complete, with its sheets and stills; the rest renders once with every
  correction folded in.
- Final sheets: `review.py` with named stills (wordmark, the bar opening, the scattered word, the
  huge word, the planet, three labels, the end line with an item in the slot, the closing, plus
  one for every label or shot that was fixed).
- Version every delivery before changing it: a git tag on the code and a copy of the final in a
  versioned folder, so the reviewer can go back.
- At the end: delete intermediate `renders/film/*` and the segment cache (`--clean`), keep the
  finals and the film doc, and report paths, size, duration and loudness.
