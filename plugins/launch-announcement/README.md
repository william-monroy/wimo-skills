# launch-announcement

A skill for writing the short post that launches a product, a version or a feature: the message for
Slack, Teams, email, X or LinkedIn that makes people open it.

It gives the post one shape (a promise, 5 to 8 lines of one benefit each with its emoji, a closing
line and a link), checks every claim against what is already released, and keeps out what does not
belong in it: features that are almost done, internal limits, client names and numbers that need an
explanation. What people must know before they update goes in a separate first reply.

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

## Install

```sh
claude plugin marketplace add william-monroy/wimo-skills
claude plugin install launch-announcement@wimo-skills
```

## Use it

Ask for it in your own words from the repository of the product, or run
`/launch-announcement:launch-announcement`:

- "Write the Slack post for 2.0 from the changelog"
- "Announce this feature to the team, here is the post I used last time: ..."
- "Redacta el anuncio de la nueva versión para Slack"

Give it the changelog or your notes, who will read the post and the link. An earlier announcement of
yours works as the model: the skill keeps its shape and replaces the content.

You get the post in a block ready to paste, a first reply when there is something to know before
updating, and at most three notes on what you should decide before you post it.

## Requirements

None. It pairs well with [`launch-showcase`](../launch-showcase) and [`launch-film`](../launch-film),
which make the video that goes with the post.

## License

Apache-2.0 with attribution, see the repository's [LICENSE](../../LICENSE) and
[NOTICE](../../NOTICE). The posts you write are yours, with no attribution required.
