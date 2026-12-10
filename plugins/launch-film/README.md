# launch-film

A skill for making a vertical launch film (1080x1920, 30 fps, 60 to 75 seconds) cut to music, for
any product or topic, in one or more languages.

The film opens on a wordmark typed on cream paper, cuts licensed footage to the beats of the
track with one white serif word per beat building questions, breathes on a quiet planet, bursts
through saturated textures with small monospace labels, and closes on a card with a line that
cycles the product's integrations and the final wordmark.

The skill carries the whole process: a script formula, where to find freely licensed footage and
music, how to measure the track's beats, an edit decision list (EDL) that holds every time, a
three stage render (an ffmpeg footage bed, a transparent HyperFrames overlay, and a finish with
film look and music) and two review rounds with checklists.

## Install

```sh
claude plugin marketplace add william-monroy/wimo-skills
claude plugin install launch-film@wimo-skills
```

Then ask for a launch film, or run `/launch-film:launch-film`.

## Requirements

- ffmpeg (with libvpx-vp9 and libx264)
- Node.js 20 or later and pnpm
- python3 with numpy and Pillow
- HyperFrames 0.9.65 and GSAP, installed by the project template on `pnpm install`

Tested on macOS (Apple silicon). The heavy steps run one at a time at low priority.

## Start a project

Ask Claude to start a launch film project in a folder: the skill runs its own
`scripts/new-project.sh <dir>`. Without Claude Code, clone this repository and run:

```sh
bash plugins/launch-film/skills/launch-film/scripts/new-project.sh ../my-film
cd ../my-film
pnpm install
```

## What is inside

| Path | Contents |
| --- | --- |
| `skills/launch-film/SKILL.md` | The nine phases and the lessons that matter most |
| `skills/launch-film/references/` | Structure and script, footage and music, pipeline, review, optional techniques |
| `skills/launch-film/scripts/` | Music measurement, clip motion, EDL generator example, contact and review sheets, legibility check, project scaffold, heavy job lock |
| `skills/launch-film/assets/template/` | A ready HyperFrames project: bed, overlay and finish scripts, the overlay composition, OFL fonts and an example EDL |

No footage, music or stock images ship with the skill; each film sources its own under their
licenses, and the skill shows how.

## License

Apache-2.0 with attribution, see the repository's [LICENSE](../../LICENSE) and
[NOTICE](../../NOTICE). The fonts keep their SIL Open Font License.
