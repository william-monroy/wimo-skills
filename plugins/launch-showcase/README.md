# launch-showcase

A skill for making a horizontal launch showcase (1920x1080, 30 fps, 60 to 90 seconds) for a UI
product, a component library, a design system or an app, in one or more languages.

The picture is made of the product's real React components, not a screen recording: a small
React app (the stage) renders them and HyperFrames seeks it frame by frame, so every frame is a
function of the film time. Macro shots and 3D tilts over live components, a mosaic that changes
state on the beat, a typed prompt, a product screen assembling itself, theme and language swaps,
statements on the brand's dark surface, a closing count and the logo, all cut to the music.

The skill carries the whole process: the beat map, the stage and its scenes (discrete `state`
plus continuous `paint`), wiring a library from npm or from a local checkout, the music grid and
edit, span renders under a shared lock, the finish, and review rounds on real renders with the
traps that only show up there.

## Install

```sh
claude plugin marketplace add william-monroy/wimo-skills
claude plugin install launch-showcase@wimo-skills
```

Then ask for a launch showcase, or run `/launch-showcase:launch-showcase`.

## Requirements

- ffmpeg (with libx264)
- Node.js 20 or later and pnpm
- python3 with numpy and Pillow
- React 19 components (from npm or a local checkout)
- HyperFrames 0.9.65, GSAP, Vite and Tailwind CSS, installed by the project template on
  `pnpm install`

Tested on macOS (Apple silicon). The heavy steps run one at a time at low priority.

## Start a project

Ask Claude to start a launch showcase project in a folder: the skill runs its own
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
  references/           structure and beat map, the stage, review
  scripts/              new-project, music grid, music cut check, beat check, contact sheets, lock
  assets/template/      the project: stage (Vite + React), sequence page, render scripts, config
```

## License

Apache-2.0, like the rest of the repository. Music, fonts and product assets used in a showcase
keep their own licenses; the template ships none of them.
