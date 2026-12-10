# Security policy

Skills in this marketplace can include scripts that run on your machine when an agent uses them.
Read a skill's `SKILL.md` and its `scripts/` before you install it.

## What the skills promise

- No secrets, credentials or personal data in the repository.
- No telemetry and no network calls other than the ones a skill documents (for example,
  downloading a dependency from npm during setup, or footage from a source you choose).
- Scripts only write inside the project folder they are given.

## Reporting a vulnerability

Please do not open a public issue for a security problem. Use GitHub's private vulnerability
reporting on this repository (Security tab, "Report a vulnerability"). Include the plugin and
version, what an attacker could do, and steps to reproduce. You will get a first answer within a
week.

## Supported versions

Only the latest version of each plugin receives fixes.
