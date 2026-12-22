---
name: launch-announcement
description: Writes the short post that launches a product, a version or a feature in Slack, Teams, email, X or LinkedIn. One promise, one line per benefit with its emoji, a closing line and a link, ready to paste, with every claim checked against what is already released. Use when the user asks for a launch announcement, a release post, a message to present a new version to the team, "write the Slack post for v2", "introduce X to the company", a post to go with a launch video, or gives an earlier announcement as the model for a new one. In Spanish, "redacta el anuncio", "un mensaje para presentar la nueva versión", "un script para presentar la v2". Not for changelogs, release notes or press releases.
license: Apache-2.0. See LICENSE and NOTICE at the repository root
metadata:
  author: William Monroy
  version: "0.1.0"
---

# Launch announcement

The post makes people want to open the product. The changelog tells them everything that changed.
This skill writes the first.

## 1. Collect the facts

Read the changelog (or the release notes, whichever tells more), the README and whatever notes the
user has. Sort every fact into one of three:

| Goes in | What |
| --- | --- |
| **The post** | What is released today and a reader can use, and numbers somebody measured |
| **The first reply** | What a reader must do or know before updating: a breaking change, a new sign-in, an unsigned installer, where to get access |
| **Nowhere** | Whatever is unreleased or "almost done", internal limits, names of clients or colleagues, incidents, how the thing was built |

A number goes in with the words that make it true ("a change reaches open pages in under a
second", not "instant everywhere"). One that needs a paragraph to be fair stays out. "Found" is
not "freed", a dry run is not a result, and a slow first run on a busy machine is not a "before".

"Released" means in a dated version of the changelog or a published release, not merged or described in
the README. The post covers what its readers have not been told yet: a 2.1 can include what came in
2.0 if nobody announced it. Something released that takes work to get (build it yourself, ask for access)
is in the post, and how to get it is in the first reply.

If a version brings fewer than four things worth a line, say so and offer two ways out: a post about
its one big thing, with three lines, or one that gathers the versions since the last announcement and is
titled with the product and the theme, not the number. If you cannot tell what was announced before, write the
post for this version and ask.

If the user gives an earlier announcement as the model, keep its skeleton, its emoji style and its
sign-off, and replace only the content.

## 2. Write the post

```text
Introducing <Product> <version> :fire:

<The promise: what the reader can do now, in one or two short sentences.> <Who it is for.>

:emoji: <Area> → <benefit, benefit & benefit>
:emoji: <Area> → <...>
(5 to 8 lines, the strongest first; those for agents or developers go last)

<The promise again in under ten words> :rocket:

take a look: <one link>
```

- 80 to 140 words in all. It is read on a phone, between two other messages.
- **The promise is about the reader**, not about the release: "Take any change back in a
  click", not "3.0 is our biggest update yet".
- **Area** is one or two plain words (Dashboard, Desktop app, Performance, Recovery, AI). What
  follows the arrow is a fragment of at most 15 words, with the real names of things and no final
  period. One line per area: merge two that say the same.
- **A fix** gets a line only if most readers suffered the problem. The rest are for the changelog.
- **The emoji** shows the area, one per line, none repeated. Slack shortcodes (`:zap:`) in Slack,
  Unicode emoji everywhere else.
- **The closing line** is the one people will quote. If there is a video, use its last line.
- **One link**, to where the reader opens the product or its docs, and it opens for the people who will
  read it. The changelog only when there is nothing better.

## 3. Write the first reply, if there is something for it

Two to four short lines for the user to post as the first reply in the thread, with the facts from the second row
of the table. Without such facts there is no reply.

## 4. Check, then deliver

- Every claim of the post points to a line in the changelog or the notes. Remove the ones that do not.
- Nothing from the third row of the table is in the post or in the reply.
- No em dashes, no "excited to announce", "game-changing", "seamless" or "10x".

Deliver the post in a code block, so it pastes as it is, then the first reply in another. After them,
at most three bullets for the person who posts it: only what they must decide or fix, such as a link
that part of the audience cannot open. Offer the other languages or channels in one line.
The user posts it: never send it to a channel yourself unless they ask.

If the user wants it on the clipboard on macOS, set the encoding or the arrows and accents break:
`LC_ALL=en_US.UTF-8 pbcopy < post.txt`, and compare with `LC_ALL=en_US.UTF-8 pbpaste`.

## Example

The facts of a feature flag service, from its changelog and the engineer's notes:

- 3.0.0, released: a page per flag with who sees it, since when and why; saved audiences by person,
  team or percentage; a history with one button to undo; a new dashboard with light and dark modes and
  search with ⌘K; an MCP server that creates and checks flags.
- Measured: a change reaches open pages in 0.8 s at the 95th percentile.
- The SDK requires Node 22. Flags from 2.x keep working. Access is requested in #platform.
- Unreleased: scheduled rollouts. Notes: "tested by the Acme team", "max 200 flags per project for now".

```text
Introducing Lantern 3 :fire:

Turn any feature on for one person, one team or everyone, and take it back in a click. For everyone who ships, and for the agents that ship with you

:bulb: Flags → A page per flag with who sees it, since when and why
:busts_in_silhouette: Audiences → By person, team or percentage, saved & reusable
:rewind: Undo → Every change has its own history and one button to go back
:zap: Speed → A change reaches open pages in under a second
:art: Dashboard → Brand new, light & dark, search with ⌘K
:robot_face: AI → MCP Server, so your agents can create and check flags

Ship it dark. Light it up when you want :rocket:

take a look: https://lantern.example.com/docs
```

First reply:

```text
Before you update: the SDK now needs Node 22, and flags created in 2.x keep working as they are.
No access yet? Ask in #platform
```

The scheduled rollouts, the Acme team and the limit of 200 are in neither.

## Other channels

The shape stays. `references/channels.md` has what changes in Teams, email, X, LinkedIn and GitHub
releases, and in Spanish.
