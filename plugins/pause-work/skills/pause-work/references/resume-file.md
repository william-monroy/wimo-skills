# Resume file template

One file per session, named for the session's name or id (for example `RESUME-<session>.md`), in a
durable folder of the project. Append a new `## Pause` section each time. Do not rewrite the earlier ones.

```markdown
## Pause <date and time, with the time zone>

### Deliverables
- <path or link>: how it stands and what it still needs
  (for example "point 1 waits for the final figure").

### Done since the last pause
- <what was done>, with the proof: run ids, pull request numbers, review ids, the figure.

### Running in the cloud
- <job, sync or CI run>: id, and the exact command that reads its result.

### Pending, in order
1. <the next step, exactly>. Command: `<the command that runs it>`.
2. <the step after that>.

### User decisions
- Still valid: <decisions, and permissions the user gave this session, with the date, the user's
  words and what would make them stop holding, such as a new head commit>. These are not passed on
  to other sessions.
- Still missing: <what the user has not decided yet>.

### Other sessions
- <session>: the state it reported, and where its resume file is.
- <session>: not confirmed yet.

### Locks
- Released: <lock names>. Or: still held by <owner>, because <reason>. A lock with no recorded owner
  stays as it is and is listed here.
```

## Rules for filling it in

- Write the next step so that someone with no memory of the session can run it: the command, the
  path, the id. "Continue the migration" is not a step. "Run `<command>` on `<target>`; it should
  report `<result>`" is.
- Put a number or an id on everything claimed as done, so the resuming session can verify it
  instead of trusting it.
- Record the state a pull request was left in: number, head commit, checks, reviewer, open threads.
- Keep secrets out. Say where they live, never what they are.
