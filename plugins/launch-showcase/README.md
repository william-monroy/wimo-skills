# launch-showcase

A skill for making a horizontal product video (1920x1080, 30 fps) out of the product's own interface,
in one or more languages. It has three formats:

| Format | Length | For |
| --- | --- | --- |
| **Showcase** | 60 to 90 s | A component library, a design system, a platform: its range, something new every 4 beats |
| **Story** | 45 to 65 s | A new version of an app or a tool: a problem, the product, the moment everything breaks and how it comes back |
| **Feature short** | 20 to 35 s | One feature: the old way turns into the new one, then the feature in every state |

The picture is made of the product's real React components and screens, not a screen recording: a
small React app (the stage) renders them and HyperFrames seeks it frame by frame, so every frame is
a function of the film time and stays sharp at any zoom.

The skill carries the whole process: choosing the format and writing the treatment, the beat map, the
stage and its scenes, wiring a library or an app from npm or from a local checkout, the music and
its effects, renders in spans, and review rounds with the traps that only show up on a real render.

Want a vertical film made of footage and words instead? That is [`launch-film`](../launch-film). The
post that goes with the video is [`launch-announcement`](../launch-announcement).

## Install

```sh
claude plugin marketplace add william-monroy/wimo-skills
claude plugin install launch-showcase@wimo-skills
```

## Use it

Ask for it in your own words, or run `/launch-showcase:launch-showcase`:

- "Make a launch showcase of our component library, the checkout is in ../ui"
- "I want a video for version 2 of the app, with everything in the changelog"
- "A short video about the new command palette"
- "Un video para presentar las novedades de la v2"

Have at hand the source of the product, its changelog, the brand's fonts and logo, and what must never
appear on screen. You approve a one page treatment before any scene is written.

## Requirements

- ffmpeg (with libx264)
- Node.js 20 or later and pnpm
- python3 with numpy and Pillow
- React 19 components (from npm or a local checkout)
- HyperFrames 0.9.65, GSAP, Vite and Tailwind CSS, installed by the project template on
  `pnpm install`

The template is tested on macOS (Apple silicon). Two of the films behind this skill were also rendered in
full on a Linux server without a GPU. The heavy steps run one at a time at low priority.

## Start a project

The skill does it for you: it runs its own
`scripts/new-project.sh <dir>`. Without Claude Code, clone this repository and run:

```sh
bash plugins/launch-showcase/skills/launch-showcase/scripts/new-project.sh ../my-showcase
cd ../my-showcase
pnpm install
pnpm run stage
pnpm run stills 2,6,10,14,18
```

The template renders two demo scenes (a statement and a set of toggles) so the setup can be
checked before any product work.

## Layout

```text
skills/launch-showcase/
  SKILL.md              the process, phase by phase
  references/           the three formats, structure and beat map, the stage, review
  scripts/              new-project, music grid, music cut check, beat check, same frame check, contact sheets, lock
  assets/template/      the project: stage (Vite + React), sequence page, render scripts, config
```

## License

Apache-2.0, like the rest of the repository. Music, fonts and product assets used in a showcase
keep their own licenses; the template ships none of them.
