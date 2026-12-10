# Contributing

Thank you for helping. This marketplace keeps a small number of skills that each do one job end
to end and have been used for real. Quality beats quantity.

## Ways to help

- **Report a problem** with a skill: open an issue with the plugin name and version, what you
  asked, what happened, and what you expected.
- **Improve a skill**: a fix, a clearer step, a lesson learned on a real run.
- **Propose a new skill**: open an issue first with the job it does and where it was tested, so
  we can agree on scope before you build it.

## Add a new skill

1. Copy `templates/skill-plugin` to `plugins/<your-plugin>` and rename the skill folder to the
   skill's name.
2. Fill in `.claude-plugin/plugin.json`, `README.md`, `CHANGELOG.md` and `SKILL.md`.
3. Add the plugin to `.claude-plugin/marketplace.json` (name, `./plugins/<your-plugin>` source,
   description, category, keywords; no version there) and to the catalogue table in `README.md`.
4. Run the checks below and open a pull request.

## Skill checklist

- [ ] One clear job, tested end to end on a real task; the pull request says where.
- [ ] `name` in lower case kebab-case, equal to its folder, at most 64 characters, and not starting
      with or containing reserved words such as `claude` or `anthropic`.
- [ ] The `description` says what the skill does and when to use it, with the words a user would
      type, in at most 1024 characters.
- [ ] `SKILL.md` stays under 500 lines; detail lives in `references/`, code in `scripts/`,
      templates and files in `assets/`, each referenced by a relative path one level deep.
- [ ] Scripts are self-contained, print a usage line, fail with clear messages, and never touch
      paths outside the project they are given.
- [ ] No secrets, no personal data, no absolute home paths, no telemetry.
- [ ] Third party files are allowed to be redistributed, keep their license file beside them, and
      are listed in `NOTICE`. When redistribution is unclear, install the dependency at setup
      instead of shipping it.
- [ ] English throughout. No em dashes.
- [ ] `plugin.json` has a semantic `version`, and `CHANGELOG.md` has a matching `## [x.y.z]` entry.

## Versions and releases

- Patch (`0.1.1`): fixes and wording. Minor (`0.2.0`): new steps, scripts or options that keep
  working projects working. Major (`1.0.0`): changes that break a project started with an earlier
  version.
- Bump `version` in `plugin.json` only; users receive a new copy only when it changes.
- After merging, tag the plugin with `claude plugin tag plugins/<plugin> --push` (it checks that
  `plugin.json` and the marketplace entry agree, then creates and pushes `<plugin>--v<version>`).
- Never rename a plugin; if you must, add the old name to `renames` in `marketplace.json`.

## Checks

```sh
pip install pyyaml
python3 scripts/validate.py
claude plugin validate . --strict
claude plugin validate plugins/<plugin> --strict
```

CI runs the same checks on every pull request.

## Commits and pull requests

- [Conventional Commits](https://www.conventionalcommits.org), scoped to the plugin:
  `feat(launch-film): add a square variant`, `fix(launch-film): keep the alpha in the overlay`.
- One topic per pull request. Describe what changed, why, and how you tested it.

## License of contributions

By contributing you agree that your contribution is licensed under the Apache License 2.0 of
this repository (section 5 of the license), and that the NOTICE stays as it is.
