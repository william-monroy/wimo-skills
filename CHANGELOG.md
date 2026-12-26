# Changelog

Changes to the marketplace itself (catalogue, tooling, policies). Each plugin keeps its own
changelog in `plugins/<plugin>/CHANGELOG.md`. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and releases use
[Semantic Versioning](https://semver.org/).

## [0.3.0] - 2026-12-26

### Added

- `pause-work` 0.1.1 in the catalogue, the first skill that is not about launches. It was tagged at
  0.1.0 first and corrected the same day after review.

## [0.2.0] - 2026-12-22

### Added

- `launch-announcement` 0.1.0 and `launch-showcase` 0.2.0 in the catalogue.
- A "Which one do I need?" table in the README, with an example request for each skill, and what each
  plugin needs.

### Fixed

- The README's update command now updates the installed plugins too.

## [0.1.0] - 2026-12-10

### Added

- The marketplace, with its first plugin: `launch-film` 0.1.0.
- Validation (`scripts/validate.py`) and CI that also runs `claude plugin validate --strict`.
- A template for new skill plugins, contribution guide, security policy, and issue and pull
  request templates.
- Apache-2.0 license with an attribution NOTICE.
