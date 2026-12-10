# Structure, script and look

## The idea

A short vertical brand film that feels shot for the product: cinematic footage (hands, backs,
details, natural light, grain), one white serif word at a time building questions, cuts on the
music, and cream paper cards with a wordmark that types itself as if someone were at a keyboard.
It does not explain the product: it asks the question the product answers and ends with a line
that resolves it.

## The six parts (timings of the 73 s film at 85 BPM; at another tempo, count in beats)

| Part | What happens | Length |
| --- | --- | --- |
| 1 Opening wordmark | Cream paper with grain, dust and a vignette. The wordmark appears letter by letter ahead of a bar (a cursor) that it pushes along; each letter spends 2 frames on one or two odd glyphs before it settles. The bar stretches, opens, the first shot shows INSIDE the bar and the camera goes through it. | up to the first strong chord (5.6 s) |
| 2 Questions | About 37 shots of 0.5 to 2 beats. One word or short group per beat, white, serif, centred or nearly. 11 questions, 44 beats. One word assembles from letters that fall in scattered; another comes out huge, blurred with a red and blue fringe, and tears sideways into the next shot. A couple of whips and a couple of one frame flashes. | 44 beats |
| 3 Breath | A small planet alone among stars, almost still, no text. The music drops to a filtered murmur. | 6 to 8 beats (so part 4 opens on a downbeat) |
| 4 Texture rush | 22 saturated textures (macro, abstract, cosmic), one per beat, joined by alternating iris or lens dissolves (fade, circleopen, radial, zoomin, 5 frames). On each, a small monospace label between two marks (`/ label /`). The last one lasts 3 beats, brightens and fades to cream. | 24 beats |
| 5 End line | Cream card. Line 1 types and stays. Line 2 types up to a slot that opens; in the slot the product's integrations cycle (half a beat each), then the slot closes on the serif words that complete the idea. Both lines fade on the last half beat. | 3 bars |
| 6 Closing wordmark | The wordmark assembles again and holds, and two small mono lines appear under it (name and address). In the last second only the grain and the tail of the music move. | 2 bars and the pause |

Always cut on a beat or a half beat. The total length comes from the bars; never force it.

## The script formula (for any product or topic)

1. **The mother question.** "Can X do Y?", where Y are the concrete, everyday tasks the product
   handles. Write 11 short questions, each of 3 beats (verb / complement / object?), except the
   first, which introduces the subject in 5 beats ("Can / an agent / renew / the / passport?").
2. **The curve of the questions.** The first ones are physical, visual tasks (paperwork, travel,
   money); in the middle they move to human qualities (remembering, keeping a secret, typing like a
   person, learning by watching, knowing when to ask); the last one is the product's name or
   metaphor ("Wait / its / turn?"). Every word must be illustrated by a shot that reads in under a
   second.
3. **Two special treatments.** A long, concrete word whose letters fall in scattered (the fifth
   word of the film); a short, punchy word that comes out huge and tears (the last word of the
   second question, on a shot with strong motion).
4. **Labels (22).** Names of things the product does or keeps, in machine form (kebab-case, lower
   case, no accents where the language does not need them): `renew-passport`, `monthly-invoices`.
   No real institution or company.
5. **End line.** Line 1 closes the past ("It was always your turn."); line 2 opens the present
   with a slot where what the product works with cycles, then settles on the script's words
   ("Now it's / your agent's."). Plain names by default; marks only for real, verified
   integrations and only when the product's owner asks (see `techniques.md`).
6. **Languages.** Same number of beats and same shots in every language; adapt, do not translate
   word by word (in Spanish the question opens with an inverted question mark on its first word).
7. **Never in the script or on screen:** promises of what the product does not do yet, evasion or
   stealth words (stealth, bypass, evade, "never gets blocked"), "alternative to", names of people,
   cities or places, real secrets or codes, third party logos in the shots (the end line marks are
   the only exception, when asked for).

## Wordmark

The product's own, in a heavy grotesque (Archivo 800, `semi-expanded`, 150 px), dark ink
`#1E1D1A` on cream `#E6E2D3`, followed by a solid bar as tall as the capitals (0.45 of that height
wide). It assembles by typing: first the first letter and the bar, then each new letter arrives
ahead of the bar and pushes it, spending 2 frames on each in-between glyph. The in-betweens are
real glyphs of the font, rotated or mirrored, that resemble the letter (U = C turned -90 and then
V; R = R mirrored; N = Z turned 90 and then N mirrored; O = * and then Q turned 180). The line
slides left as each letter arrives so it stays optically centred. The last letter settles on the
first downbeat.

## Look

- **Card:** cream `#E6E2D3`, very soft mottling, a warm vignette, dust that changes every 3
  frames, a fibre now and then, a 1 to 2 px gate weave in the finish.
- **Word over footage:** Newsreader 500 (opsz 18), white, 76 px at 1080 wide, a very soft dark
  glow (`0 0 26px rgba(0,0,0,.42), 0 1px 4px rgba(0,0,0,.34)`). One at a time.
- **Huge word:** 330 px, 1.4 px blur, a red and blue fringe offset 5 px, tears into 9 bands that
  stretch, skew and blur sideways in 0.4 s.
- **Label:** JetBrains Mono 600, 39 px, white, 0.04em tracking, between `/ /`, two frame fades, a
  wide radial shade when the texture is bright.
- **Names in the slot:** Archivo 700, 30 px, capitals, 0.12em tracking.
- **Footage:** filmic, shallow depth of field, natural light, people shown by hands, backs and
  details; palettes that change from shot to shot (at least two black and white, some warm, some
  cold, several macro). A slow 1.5 to 3% push on shots longer than a beat.
- **Common look (finish):** gate weave, halation of highlights only (above 93%, so the cards stay
  flat), lifted blacks and soft highs (`curves 0/0.035 0.25/0.255 0.75/0.74 1/0.955`), vignette
  0.3, fine temporal grain (c0s 9).
- **Drawn shots:** the "an agent" shot is a halftone pointer (11 px hexagonal dots, a thermal
  palette, breathing) on near black; the breath is a NASA Earth (public domain) at 9% of the width
  with seeded stars. Replace both with the product's own icon or object.

## Variants

- **Another length or tempo:** change the beats per part in the EDL generator; nothing else.
- **Landscape or square:** the pipeline takes width and height from the EDL, but the composition
  assumes 1080x1920 (the `W` and `H` constants and positions); adjust them and check type sizes.
- **One language:** `--lang en` on the overlay and the finish.
