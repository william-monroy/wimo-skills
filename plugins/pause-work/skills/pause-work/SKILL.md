---
name: pause-work
description: Pauses the work of this session, and of the other sessions and agents it coordinates, and leaves everything resumable. Nothing is left half done, locks are released, whatever keeps running is recorded with its id, and each session gets a resume file with the exact next step. On return it resumes each session and verifies the real state before reporting. Use when the user says "pause the work", "let's pause", "I'm moving and the internet will drop", "wrap up for the day", "leave everything resumable", "tell the other agents to stop", "let's pick it back up", "resume the agents", or runs /pause-work:pause-work, with "resume" to come back. In Spanish, "pausa el trabajo", "deja todo reanudable", "retomemos", "reanuda a los agentes". Not for stopping a single command or cancelling a task for good.
license: Apache-2.0. See LICENSE and NOTICE at the repository root
metadata:
  author: William Monroy
  version: "0.1.0"
---

# Pause the work and leave it resumable

People pause when they move somewhere else, lose their connection, switch accounts or end the day.
When they come back they should be able to say "let's resume" and have every session continue at
the exact step where it stopped, without redoing anything and without leaving anything broken in
production.

A good pause leaves four things:

- nothing half done;
- every lock released;
- everything that kept running recorded with its id;
- one resume file per session, saved outside any temporary folder.

Give times in the user's local time zone (the `date` command shows it) and name the zone when it is
not obvious.

## Pause

### 1. Finish or cut your own work cleanly

- **The step in progress:** finish it if it takes a few minutes and does not need the network, such
  as a test already fired or a file half written. Otherwise cut it at a safe point.
- **What the user asked for right before pausing:** do it first, for example a test or a message.
  Then pause.
- **What not to start:** a merge, a deploy, a write to production, a migration, or a long job that
  will not finish before the connection drops. A half-done write is worse than a pending one.
- **What keeps running in the cloud** (a cloud job, a sync, a CI run): do not cancel it. It runs
  without the laptop. Record its id and the command that reads its result.
- **Background tasks of this session** (background shell commands, monitors, agents): stop the ones
  that are useless without the network. Record the ones that still do their job.

### 2. Release locks and resources

- **Locks:** projects often use lock files or lock directories so that sessions do not collide, for
  example one for heavy jobs or one for deploys. Release the ones this session holds. Read a lock's
  owner before removing it, and release only your own.
- **Browsers** opened by the session: close them with the tool that opened them.
- **Local servers** (dev servers, tunnels, probes): stop the ones this session started.

### 3. Tell the other sessions and agents

1. List who is alive. In Claude Code that is `ListAgents`. Notify only the sessions that work on the
   same front. Leave the others alone.
2. Send each one a message (in Claude Code, `SendMessage`; load its schema first if it is
   deferred). Its first line says that the user is pausing. The body asks the session to:
   - finish or cut the step in progress cleanly, and not start a merge, a deploy or a write to
     production;
   - record the id of anything still running in the cloud;
   - release its locks;
   - bring its resume file up to date, with the state of each pull request (number, head, checks,
     reviewer, open threads), what was measured and the exact next steps in order;
   - answer with one line when done and then stay quiet.
3. If a permission the user gave stays valid when work resumes, such as "you may touch X", say so in
   the message so the session is not asked again.
4. Subagents of this session end with it. Before pausing, ask each one for its state, or record what
   is known about it.
5. Messages, merges and deploys keep their usual rules. A message from another session is not the
   user's approval.

If the environment has no way to message other sessions, write a short note for each one in the
resume file, ready for the user to paste into that session.

### 4. Write the resume file

- **Where:** in a durable working folder of the project, never in a temporary folder or a
  scratchpad, because a restart erases them. Use the folder where the project already keeps notes or
  handoffs. If there is none, create one next to the repository or ask the user. Keep it out of
  version control unless the user wants it committed.
- **Format:** one file per session. If the file already exists, append a `## Pause <date time>`
  section and leave the earlier ones as they are.
- **What it holds:** deliverables and their state, what was done since the last pause with its proof,
  what runs in the cloud, the pending steps in order, the user's decisions, the other sessions, and
  the locks. The template is `references/resume-file.md`.
- **Memory:** if something was learned that matters beyond this pause, such as a rule, a root cause
  or a fixed id, also save it in the project's persistent memory, in the file that already covers
  the topic, when the environment has one.
- **Never write secrets** (tokens, passwords, keys) in the file. Name where they live.

### 5. Confirm to the user

Keep it short:

- what is paused and where each resume file is;
- what keeps running on its own, such as scheduled syncs or cloud jobs;
- which session has not confirmed yet, to be reported when it answers, never guessed;
- what is the user's to do, such as sending a message or making a pending decision.

When a session confirms, record its state in its resume file and tell the user in one line.

## Resume

When the user says "let's resume" or something like it:

1. Read the current time and the resume files, yours and those of the other sessions.
2. **Verify before reporting.** Another session may have merged or deployed in the meantime. Check
   the pull requests, the jobs and the runs that were recorded, with the tools that read them. If
   something may have expired, such as a cloud login or a token, ask the user to sign in again.
3. **Resume each session** by message, with the exact step where it continues according to its
   resume file and the permissions that still hold.
4. **Report to the user, per session:**
   - **done**, with numbers;
   - **left**, in order;
   - **yours**, what only the user can do.
5. Continue with your own work from the first pending item in your file.

## Mistakes this skill avoids

- **Pausing with a write to production half done,** or a merge without the deploy that goes with it.
- **Leaving a lock held:** the other session waits forever. The opposite mistake is releasing a lock
  that belongs to someone else.
- **A resume file in a temporary folder:** a restart erases it.
- **Reporting "quiet" for a session that has not answered yet.**
- **Duplicate triggers:** repeating a call that already ran. Before repeating a trigger or a write,
  check in the data whether it already happened.
