# Footage, still and music

## Shot list

- One shot per word beat of part 2 (ids `q01`..`q35`; drawn ones are marked "drawn") and one
  texture per label (`l01`..`l22`). Each with a main and an alternate.
- Every part 2 shot reads in under a second and leaves the centre of the frame calm for a small
  white word. Prefer hands, backs, objects, places, real light, camera movement, grain. No
  corporate stock (people smiling at the camera, flat office light, models, slow motion for its
  own sake).
- The shot for the emblem word (the product's metaphor) deserves the longest search.
- Part 4 textures: saturated, filling the vertical frame, each a world of colour, almost all with
  slow organic motion (ink in water, soap film, bokeh, microscope, macro flower, macro circuit,
  liquid metal, crystals, fabric, oil and water, sparks, a NASA nebula, light, caustics, paint,
  coloured smoke, moss, dunes, ocean, a city at night from above, optical fibre, a feather). The
  last one pale and low contrast, because it fades to cream.

## Sources and licenses (plain HTTP only, no browser, no personal data in requests)

- **Mixkit** (Mixkit Stock Video Free License): `https://mixkit.co/free-stock-video/<term>/`
  (`?page=2`); vertical category `.../vertical/`. Previews
  `https://assets.mixkit.co/videos/<id>/<id>-360.mp4`; the item page lists `-720`, `-1080`,
  sometimes `-2160`, or `.../active_storage/video_items/<id>/<n>/<id>-video-<res>.mp4`.
- **Coverr** (Coverr License, no attribution required): `https://coverr.co/s?q=<term>`; the HTML
  carries JSON with `https://cdn.coverr.co/videos/<slug>/1080p.mp4` and a vertical flag.
- **NASA Image and Video Library** (public domain, some items ask for credit):
  `https://images-api.nasa.gov/search?q=<term>&media_type=video|image`. A good Earth is the Apollo
  17 photograph AS17-148-22727. Some Hubble and Spitzer items ask for credit such as
  ESA/NASA/JPL-Caltech.
- **Mixkit music** (Mixkit Stock Music Free License): `https://mixkit.co/free-stock-music/<tag>/`
  (`https://assets.mixkit.co/music/<id>/<id>.mp3`).
- Check each license's current terms before use. No YouTube, no paid sources, nothing watermarked
  or behind an account. If the page says "restricted", or the clip shows a brand, a readable
  screen, a branded character, a document with data or a watermark, it is not used.
- A generic browser user agent in `curl -s -L -m 40 -A '...'`.

## Preparing each clip

1. Judge candidates on the 360p preview with a 3 frame strip (`tile=3x1`) before downloading the
   large file; about 6 candidates per shot at most.
2. Source preference: native vertical 1080x1920 or larger; otherwise landscape 2160p; landscape
   1080p only when the subject fills the crop (it is scaled 1.78x; note it).
3. Cut the most alive 4 s (not the first ones), with the horizontal offset that keeps the subject,
   `scale` with `flags=lanczos`, 30 fps, H.264 `-crf 15 -preset slow -pix_fmt yuv420p -g 1` (all
   intra, so the editor can seek), no audio, no grading, no grain.
4. Delete the source when done; never more than two sources on disk.
5. `assets/film/manifest.json`: `{ id, beat, role, file, source_page, source_file, license,
   source_width, source_height, crop, in_s, duration_s, description, palette, upscaled }`.
6. Contact sheets of the middle frame of every main and alternate (216x384, 8 per row) and a
   `SHOTS.md` with one line per shot: what it shows, why it fits the word, doubts.
7. `python3 -I scripts/motion.py assets/film/clips motion.json`: motion and brightness per clip;
   the EDL generator uses it to pick the most alive window.

## Music

- Three instrumental candidates of 70 s or more, no vocals: restrained growth, warm and hopeful
  (piano, strings or soft pulses); no trailer drums, ukulele or claps.
- Measure, do not trust the catalogue: `python3 -I scripts/music.py <track> beats.json` gives the
  tempo, the grid (a dynamic programming tracker over spectral flux), the downbeat phase (where
  the harmony changes most and the bass lands), a loudness curve every 2 s and the last sound.
  Compare the grid with a constant tempo fit; soft intros can gain or lose a beat at the start.
- **Start:** pick the track beat that lands on the first cut of the questions and compute the
  offset (`OFF = film time of the first cut - time of that beat`).
- **Breath:** during the planet, a 500 Hz lowpass mixed at -10 dB with 0.5 s cosine ramps, opening
  right on the first label.
- **Ending:** try to jump to the track's own ending at the cut to the card: with
  `--jump <cut beat> <from> <to>`, a chroma correlation of the bar before the cut against the bar
  before each candidate downbeat; if one passes 0.8, jump there with a 250 ms equal power
  crossfade. If none passes, do not jump: the track plays on, ducks 6 dB over 1 s from the card
  and fades out over the last 4 s. On the reference film the fallback won (best match 0.59).
- **Loudness:** two pass loudnorm to -14 LUFS integrated, -1 dBTP.
- Write down in the film doc which edit was applied and its numbers.
