# wimo-skills

Open source agent skills by [William Monroy](https://github.com/william-monroy), packaged as a
Claude Code plugin marketplace. Each skill is a tested, end to end process with the scripts,
templates and checklists it needs, versioned on its own.

The skills follow the open [Agent Skills](https://agentskills.io) format (a folder with a
`SKILL.md`), so they also work in other agents that read that format.

## Which one do I need?

| I want | Skill | Ask for it like this |
| --- | --- | --- |
| The post that launches a product or a version in Slack, Teams, email or social | [`launch-announcement`](plugins/launch-announcement) | "Write the Slack post for 2.0 from the changelog" |
| A horizontal video of a library, a design system or a platform, made of its real interface | [`launch-showcase`](plugins/launch-showcase), showcase | "Make a launch showcase of our component library" |
| A horizontal video that tells the news of a version of my app | [`launch-showcase`](plugins/launch-showcase), story | "A video to present version 2 of the app" |
| A short horizontal video about one feature | [`launch-showcase`](plugins/launch-showcase), feature short | "A short video about the new command palette" |
| A vertical film of footage and words, cut to music, for social | [`launch-film`](plugins/launch-film) | "Make a launch film for our product" |
| To stop work, mine and my other agents', and pick it up again exactly where it was left | [`pause-work`](plugins/pause-work) | "Pause the work, I'm leaving, leave everything resumable" |

The launch skills work together: make the video, then the post that carries it.

## Install

In Claude Code, add the marketplace once and install what you need:

```sh
claude plugin marketplace add william-monroy/wimo-skills
claude plugin install launch-announcement@wimo-skills
claude plugin install launch-showcase@wimo-skills
claude plugin install launch-film@wimo-skills
claude plugin install pause-work@wimo-skills
```

Restart Claude Code, then ask in your own words, in English or Spanish: each skill loads by itself
when the request matches. To call one by name, use `/<plugin>:<skill>`, for example
`/launch-announcement:launch-announcement`.

From inside a session it is `/plugin marketplace add william-monroy/wimo-skills`, then pick a plugin
in `/plugin`. On a machine without a GitHub SSH key, set `CLAUDE_CODE_PLUGIN_PREFER_HTTPS=1` first.

To receive new versions, turn on auto-update for `wimo-skills` under **Marketplaces** in
`/plugin`, or run `claude plugin marketplace update wimo-skills`, then
`claude plugin update <plugin>@wimo-skills` for each plugin, and restart Claude Code.

Without Claude Code, copy a skill folder (for example
`plugins/launch-announcement/skills/launch-announcement`) into the skills folder your agent reads.

## Catalogue

| Plugin | Version | What it does | Needs |
| --- | --- | --- | --- |
| [`launch-announcement`](plugins/launch-announcement) | 0.1.0 | The short post that launches a product, a version or a feature: a promise, one line per benefit with its emoji, a closing line and a link, checked against what is released | Nothing |
| [`launch-showcase`](plugins/launch-showcase) | 0.2.0 | A horizontal product video (1920x1080) made of the product's real React components and screens and cut to the music, in three formats: showcase (60 to 90 s), story of a new version (45 to 65 s) and feature short (20 to 35 s). Treatment, beat map, stage template, sound, span renders, review rounds | Node.js 20 or later, pnpm, ffmpeg, python3 with numpy and Pillow, React 19 components |
| [`launch-film`](plugins/launch-film) | 0.1.0 | A vertical launch film (1080x1920, 60 to 75 s) cut to music for any product: script formula, licensed footage, beat measurement, an EDL, a three stage ffmpeg and HyperFrames render, review rounds | Node.js 20 or later, pnpm, ffmpeg, python3 with numpy and Pillow |
| [`pause-work`](plugins/pause-work) | 0.1.0 | Pauses a session and the agents it coordinates and leaves the work resumable: nothing half done, locks released, what keeps running recorded with its id, a resume file per session with the exact next step, and a verified resume | Nothing |

## How it is organized

```text
.claude-plugin/marketplace.json     the catalogue Claude Code reads
plugins/<plugin>/
  .claude-plugin/plugin.json        name, version, author, license
  README.md                         what it does, requirements, usage
  CHANGELOG.md                      one entry per version
  skills/<skill>/SKILL.md           the skill, with references/, scripts/ and assets/
templates/skill-plugin/             the starting point for a new plugin
scripts/validate.py                 the checks CI runs on every change
```

Every plugin carries its own semantic version in `plugin.json`. Releases are tagged
`<plugin>--v<version>` (for example `launch-film--v0.1.0`), the convention Claude Code uses to
resolve plugin versions, and the repository gets a `vX.Y.Z` release when the catalogue changes.

## Contributing

Ideas, fixes and new skills are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md): it has the
checklist every skill must pass and the steps to add one from `templates/skill-plugin`. Run
`python3 scripts/validate.py` and `claude plugin validate . --strict` before you open a pull
request.

## License and attribution

Licensed under the [Apache License 2.0](LICENSE) with a [NOTICE](NOTICE) that must travel with
the work. You may use, change and share these skills, including commercially, as long as you keep
the copyright and NOTICE, mark the files you change, and credit the original:

> Based on wimo-skills by William Monroy (https://github.com/william-monroy/wimo-skills)

What you make with the skills (videos, documents, code) is yours, with no attribution required.
Third party parts keep their own licenses, listed in [NOTICE](NOTICE).

## Security

Skills can run scripts on your machine. Read a skill before you install it, from this or any
marketplace. To report a problem, see [SECURITY.md](SECURITY.md).
