# The three formats

All three use the same project, the same stage and the same render. They differ in what holds the
film together. The brand part of `structure.md` applies to the three; for the words, a story and a
short follow this file.

| Format | Length | Choose it when | What holds it together |
| --- | --- | --- | --- |
| **Showcase** | 60 to 90 s | The product is a catalogue: a component library, a design system, a platform with many parts | Range. Something new every 4 beats (`structure.md`) |
| **Story** | 45 to 65 s | A version of an app or a tool, whose value is what a person can now do | One person, one problem and a turn |
| **Feature short** | 20 to 35 s | One feature worth its own film | One transformation, then the feature in every state |

If the user already has a showcase and wants "something different", it is a story. If the news is one
thing, it is a short, even when the user says "video of the release".

## The treatment

One page, approved by the person who asked for the film before any code:

1. **For whom and where**: the audience, the languages, the brand, and where it will be seen. Slack and
   social play without sound, so the words and the picture have to be enough.
2. **Promise**: one line of at most six words.
3. **Thread**: the thing that runs through the film (story) or what turns into what (short).
4. **Shots**: a table with beats, seconds, what happens, words on screen, and whether it is a real screen
   or drawn. Until a track is measured, count on a grid of 120 BPM (a beat is 0.5 s) and say so; the measured
   grid replaces it, and the 105 of the template's config.
5. **Facts**: every claim and number with its source and its condition.
6. **Never on screen**, and the scenes that wait for something, each with what turns it on.
7. **Sound**: the kind of track, where it drops, where it stops, and the few effects.

Look at the product's source before you describe a screen: its real controls and words. If you cannot
see it yet, write the treatment with those shots marked "to confirm in the source", ask for access, and
do not start the stage without it. Few facts make a shorter film, never a filled one.

## Story

### The promise and the thread

- **The promise** is one line of at most six words, said to the viewer. It is the last statement of
  the film and the one people repeat. For a deploy tool with undo: "Ship it. Take it back."
- **The thread** is one thing that returns in every part, from the first shot to the last: an object that
  stands for the product (a box, a card, a cursor), drawn once and changed by every scene. In the rub it
  is there in its sad version (shared, grey, stuck). The viewer follows it, so
  the real screens arrive as things that happen to it and not as a tour.

### The arc

| Part | Share | What happens |
| --- | --- | --- |
| 1. The rub | 8% | The pain, felt and not explained: three short lines people really say, each on a beat and long enough to read, almost no music. Cut to black |
| 2. The gift | 10% | The object lands on the first hit and opens. The promise begins |
| 3. The first time | 22% | The longest scene. The main task done on the real screen, from the first key to the result. The music drops on its first beat |
| 4. More | 20% | What else it does, one idea every 2 to 4 beats, each with a verb: "Run another." "Save it." "Bring it back." |
| 5. The turn | 15% | The worst that can happen to the viewer happens: everything fails and the music stops dead. A second of nothing. One click on the real recovery, and it comes back on the drop |
| 6. Proof | 10% | One or two measured numbers, each drawn as what it means, with its condition in small type |
| 7. The door | 15% | Where it lives now, the object closes on the last hit of the track, the promise, the logo. One last wink after the music |

The turn is what makes it a story: without part 5 the film is a tour with a sad opening. Look for it
in what the product protects people from (a crash, a lost file, a wrong deploy, a long wait) and
show the real screen that solves it.

### Words

- Statements of one to five words (the promise may have six), a verb if possible, one at a time, on screen at least 0.8 s (two
  beats at 120 BPM).
- The words say what it means to the viewer and the screen shows how it works. "Be anyone." over the
  screen of test accounts, not "Test accounts with roles".
- A condition that makes a number true goes under it in small type ("second build of the same version").
  Limits, requirements and warnings ("not signed yet", "not measured", "sign in required") go in the
  post that carries the film. What cannot be shown without a warning is not in the film.
- They are said, so they may end with a period.
- The end is the promise and the logo. The link goes in the post.

## Feature short

The shares are a guide: round each part to whole bars of the track.

1. **The old way (10%)**: the plain thing people have today, alone on the dark surface, with one line.
2. **It becomes the new one (15%)**, with no cut: the same shapes turn into the feature. This shot is
   the film; spend the time here.
3. **The range (45%)**: the feature in every state or variant, one or two beats each, with its real
   name. If it has a bad state (an error, an empty result), it goes last and the music thins for it.
4. **In its place (15%)**: with no cut, it shrinks to where it lives in the product.
5. **All of it (15%)**: everything at once on the last hit, one line, the logo. A wink after the music.

If the feature is not final yet, its name in the lockup carries the label the product gives it (Beta,
Preview).

## Real screens of an app

- Render the app's own screens from their source with sample data. Replace the data layer at build
  time (the query client, the router, the clock) with one that answers in the same render from a
  local file, so no server, timer or promise is left. Never edit the product's checkout: make every
  change in the Vite config and stop the build when the text a change replaces is gone.
- Read the sample data as a stranger would: no real people, emails, clients, commit SHAs, private
  branches, addresses, tokens or paths with a user name. Change the sample, not the component.
- Draw only what has no screen: the object, a queue, a desktop around a window. Native pieces (a menu
  bar item, a system notice) are drawn too, with their exact words taken from the app's code. Drawn things never
  look like a screen of the product.
- Do not suggest a speed nobody measured. Shorten a long process by cutting between its real steps,
  without a clock on screen.
- 3D (Three.js) works, also without a GPU. Place the whole world again on every paint, wait for every
  model in `mount` (it may return a promise), and give transparent objects at the same distance a
  `renderOrder`, or their order changes between runs.

## Features that are not finished

People will ask to leave room for one. Keep the shots in one list with their lengths in beats, and put
each pending scene behind a switch, whole bars long:

```js
// stage/src/timeline.mjs, a file you add: plain JavaScript, so the stage and the scripts read the same list.
export const SLOTS = { signedInstaller: false };       // on only when it is released
const PLAN = [
  { id: "create", beats: 28 },
  { id: "installer", beats: 4, slot: "signedInstaller" },
  { id: "close", beats: 12 },
];
let at = 0;
export const SHOTS = Object.fromEntries(
  PLAN.filter((s) => !s.slot || SLOTS[s.slot]).map((s) => [s.id, { from: at, to: (at += s.beats) }]),
);
export const FILM_BEATS = at;
```

Scenes take their window from `SHOTS`, and `FILM_DURATION` in `kit.ts` from `FILM_BEATS`. A
switch changes the length, so put pending scenes in a steady stretch of the track, where whole bars can
be repeated or removed, and edit the music again when one turns on. The film is
complete with every switch off, and that is the one to deliver until the feature is out. No "coming
soon".

## Sound

- Choose the track by its map, not only its tempo: a story needs a tense start, a clear drop, and a
  last hit to close on. A track with a break is easier to cut at the turn.
- Effects sit on the action and are few: the landing, the crash, the click that recovers, the knock at
  the end. List them in `music.effects` of the project's `showcase.config.json`; the comment at the top
  of the project's `scripts/music.mjs` explains the fields.
- Stop bars and silence are written into the edit, so the mix takes a single gain: the quiet second
  has to stay quiet.
