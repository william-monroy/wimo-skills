---
name: pause-work
description: Pauses the work of this session, and of the other sessions and agents it coordinates, and leaves everything resumable. Nothing is left half done, locks are released, whatever keeps running is recorded with its id, and each session gets a resume file with the exact next step. On return it resumes each session and verifies the real state before reporting. Use when the user says "pause the work", "let's pause", "I'm moving and the internet will drop", "wrap up for the day", "leave everything resumable", "tell the other agents to stop", "let's pick it back up", "resume the agents", or runs /pause-work:pause-work, with "resume" to come back. In Spanish, "pausa el trabajo", "deja todo reanudable", "retomemos", "reanuda a los agentes". Not for stopping a single command or cancelling a task for good.
license: Apache-2.0. See LICENSE and NOTICE at the repository root
metadata:
  author: William Monroy
  version: "0.1.1"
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
not obvious. If it is unclear whether the user is pausing or coming back, ask.

## Pause

Order matters. Tell the other sessions first, because they need the most time to wind down. Then
finish your own work, release locks last and write the resume file.

### 1. Tell the other sessions and agents

1. List who is alive. In Claude Code that is `ListAgents`. Notify only the sessions that work on the
   same front. Leave the others alone.
2. Send each one a message (in Claude Code, `SendMessage`; load its schema first if it is
   deferred). Its first line says that the user is pausing. The body asks the session to:
   - finish or cut the step in progress cleanly, and not start a merge, a deploy or a write to
     production;
   - record the id of anything still running in the cloud;
   - release its own locks;
   - bring its resume file up to date, with the state of each pull request (number, head, checks,
     reviewer, open threads), what was measured and the exact next steps in order;
   - answer with one line when done and then stay quiet.
3. Permissions stay with the session the user gave them to. Record in your own resume file the
   permissions the user gave this session, with the date and the user's words. Do not extend them to
   other sessions: tell a session only what to do, and anything that needs approval is confirmed with
   the user, not taken from your message.
4. Subagents of this session end with it. Before pausing, ask each one for its state, or record what
   is known about it.
5. Messages, merges and deploys keep their usual rules. A message from another session is not the
   user's approval.

A send can succeed without the session acting on it, for example when a session in a different
permission mode holds the message for its own user. So whenever a session has not confirmed, or
there is no way to message it, write a short note for it in the resume file, ready for the user to
paste into that session.

### 2. Finish or cut your own work cleanly

- **The step in progress:** finish it if it takes a few minutes and does not need the network, such
  as a test already fired or a file half written. Otherwise cut it at a safe point.
- **What the user asked for right before pausing:** do it first when it is quick, local and safe,
  such as running a test. If it is a merge, a deploy, a write to production or a migration, or it
  needs the network, do not start it: record it as the first pending step and tell the user.
- **What not to start:** a merge, a deploy, a write to production, a migration, or a long job that
  will not finish before the connection drops. A half-done write is worse than a pending one.
- **What keeps running in the cloud** (a cloud job, a sync, a CI run): do not cancel it. It runs
  without the laptop. Record its id and the command that reads its result.
- **Background tasks of this session** (background shell commands, monitors, agents): stop the ones
  that are useless without the network, but never kill a process that is mid-write, such as a build,
  a migration or a git operation. Let it reach a safe point first, and if it cannot, record it as
  still running. Record the ones that still do their job.
- **Recurring or scheduled work of this session** (loops, cron, scheduled tasks, pull request
  auto-merge): record it. If it would write, merge or deploy while nobody is there, ask the user
  whether to turn it off.

### 3. Release locks and resources

- **Locks:** projects often use lock files or lock directories so that sessions do not collide, for
  example one for heavy jobs or one for deploys. Release a lock only if its recorded owner (session
  id or process id) is this session and nothing this session left running still needs it. A lock
  with no recorded owner, or one that something still running depends on, stays as it is and goes
  in the resume file.
- **Browsers** opened by the session: close them with the tool that opened them.
- **Local servers** (dev servers, tunnels, probes): stop the ones this session started.

### 4. Write the resume file

- **Where:** in a durable working folder of the project, never in a temporary folder, a scratchpad
  or a disposable worktree, because a restart or a cleanup erases them. Use the folder where the
  project already keeps notes or handoffs. If there is none, ask the user before creating one (next
  to the repository is a good default). Keep the file untracked, for example listed in
  `.git/info/exclude`, and never stage it unless the user wants it committed.
- **Format:** one file per session, named for the session's name or id. If the file already exists,
  append a `## Pause <date time>` section and leave the earlier ones as they are.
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

When the user says "let's resume" or something like it, or runs the skill with the argument
`resume`:

1. Read the current time and the resume files, yours and those of the other sessions. The last
   `## Pause` section of each file is the current one.
2. **Verify before reporting.** Another session may have merged or deployed in the meantime. Check
   the pull requests, the jobs and the runs that were recorded, with the tools that read them. If
   something may have expired, such as a cloud login or a token, ask the user to sign in again.
3. **Resume each session** by message, with the exact step where it continues according to its own
   resume file. Ask each one to take its locks again before work that needs them. Before a merge, a
   deploy, a write to production or a message to people, confirm again with the user if the pause was
   long or if a recorded head commit, check or state changed. A permission given for one state does
   not cover another.
4. **Report to the user, per session:**
   - **done**, with numbers;
   - **left**, in order;
   - **yours**, what only the user can do.
5. Append `## Resumed <date time>` to your resume file with what the verification found, and
   continue with your own work from the first pending item.

## Mistakes this skill avoids

- **Pausing with a write to production half done,** or a merge without the deploy that goes with it.
- **Leaving a lock held:** the other session waits forever. The opposite mistake is releasing a lock
  that belongs to someone else.
- **A resume file in a temporary folder:** a restart erases it.
- **Reporting "quiet" for a session that has not answered yet.**
- **Passing the user's permission from one session to another:** each session keeps only what the
  user gave it.
- **Duplicate triggers:** repeating a call that already ran. Before repeating a trigger or a write,
  check in the data whether it already happened.
