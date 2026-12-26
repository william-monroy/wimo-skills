# Changelog of pause-work

All notable changes to this plugin. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and the plugin uses [Semantic Versioning](https://semver.org/).

## [0.1.1] - 2026-12-26

### Fixed

- A session no longer passes the user's permissions to other sessions: each keeps only what the user
  gave it, and a message from another session is never an approval.
- Locks are released only when this session is their recorded owner and nothing it left running still
  needs them.
- A merge, a deploy, a write to production or a migration asked for right before pausing is recorded
  as the first pending step instead of being started.

### Changed

- The other sessions are told first, so they have the most time to wind down.
- Background tasks that are mid-write are never killed, and recurring or scheduled work (loops, cron,
  pull request auto-merge) is recorded and the user is asked whether to turn it off.
- The resume file stays untracked, is never kept in a disposable worktree, and the user is asked
  before a new folder is created. Resuming reads the last `## Pause` section, appends a
  `## Resumed` note and confirms again before a merge or a deploy if the state changed.
- A note for the user to paste is written whenever a session has not confirmed, not only when there
  is no way to message it.

## [0.1.0] - 2026-12-26

### Added

- First release: how to finish or cut the work cleanly, release locks and resources, tell the other
  sessions and agents, write a resume file per session and confirm the pause, plus how to resume
  and verify the real state before reporting.
- A resume file template in `references/resume-file.md`.
