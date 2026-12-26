# pause-work

A skill for stopping work in a way you can pick up again. You tell your agent you are pausing, and it
leaves the session, and the other sessions and agents it coordinates, in a state where nothing is
half done, no lock is left held, whatever keeps running is written down with its id, and each session
has a resume file with the exact next step.

When you come back, you say "let's resume": it reads the resume files, checks the real state (a pull
request may have merged while you were away, a login may have expired), tells each session where to
continue and reports what is done, what is left and what only you can do.

It is for the moments when work stops without warning: you are moving, your connection is about to
drop, you are switching accounts, or the day is over.

## Install

```sh
claude plugin marketplace add william-monroy/wimo-skills
claude plugin install pause-work@wimo-skills
```

## Use it

Ask for it in your own words, or run `/pause-work:pause-work`:

- "Pause the work, I'm leaving the office"
- "My internet is about to drop, leave everything resumable"
- "Tell the other agents to stop and write down where they are"
- "Let's resume" (when you come back)
- "Pausa el trabajo y deja todo reanudable"

You get a short answer with what is paused and where each resume file is, what keeps running on its
own, which session has not confirmed yet and what is yours to do.

## What it does and does not do

- It finishes or cuts the step in progress at a safe point, and starts no merge, deploy, production
  write or migration that could be left half done.
- It never cancels what runs in the cloud. It records the id and how to read the result.
- It releases only the locks that this session holds.
- It messages only the sessions on the same front, and never treats a message from another session
  as your approval.
- It keeps secrets out of the resume files.

## Requirements

None. Messaging other sessions uses what your environment offers (in Claude Code, `ListAgents` and
`SendMessage`). Without it, the skill writes a note for each session for you to paste.

## License

Apache-2.0 with attribution, see the repository's [LICENSE](../../LICENSE) and
[NOTICE](../../NOTICE). The resume files you write are yours, with no attribution required.
