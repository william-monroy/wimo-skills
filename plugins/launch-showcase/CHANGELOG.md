# Changelog of launch-showcase

All notable changes to this plugin. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and the plugin uses [Semantic Versioning](https://semver.org/).

## [0.2.0] - 2026-12-22

### Added

- Two more formats, each from a shipped film: the story, for a new version of an app or a tool, and
  the feature short. `references/formats.md` has when to choose each one, its arc and its words, how to
  film real app screens, how to leave room for unfinished features, and sound.
- `--open-at` and `--play` for stills, and `samecheck.py`: a frame has to be the same from a fresh
  page and after every frame before it.
- Sound effects on the beat, in `music.effects` of `showcase.config.json`.
- A stage that does not load fills the frame in red with the reason. Before, HyperFrames saved an
  empty film. `mount` may now return a promise, for scenes that wait for a 3D model.
- Notes on rendering in a server.

### Changed

- The mix takes one gain and a limiter to reach its loudness, so quiet passages stay quiet. Before,
  loudness normalization could raise them.

## [0.1.0] - 2026-12-19

### Added

- First release, generalized from a shipped 85 second showcase of a React component library: the
  beat map, the stage template (Vite, React, one scene per file with `state` and `paint`), library
  wiring from npm or a local checkout, the span renderer with a shared lock and a fair queue, the
  music grid, cut and beat checks, contact sheets, and review checklists with the traps that only
  a real render shows.
