# Changelog

Changes to the marketplace itself (catalogue, tooling, policies). Each plugin keeps its own
changelog in `plugins/<plugin>/CHANGELOG.md`. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and releases use
[Semantic Versioning](https://semver.org/).

## [0.1.0] - 2026-12-10

### Added

- The marketplace, with its first plugin: `launch-film` 0.1.0.
- Validation (`scripts/validate.py`) and CI that also runs `claude plugin validate --strict`.
- A template for new skill plugins, contribution guide, security policy, and issue and pull
  request templates.
- Apache-2.0 license with an attribution NOTICE.
