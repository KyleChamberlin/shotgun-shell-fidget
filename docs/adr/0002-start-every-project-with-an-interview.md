# 2. Start every project with an interview

Date: 2026-12-30

## Status

Accepted

## Context

Kyle asked that an agent interviews him in the first session, and that he never has to repeat goals or ways of working
afterwards. What is only said in a chat is gone in the next session.

## Decision

The skill `start-project` holds the questions and says where each answer goes: `docs/PROJECT.md`,
`docs/REQUIREMENTS.md`, `docs/PRIOR-ART.md`, a record, or `project.json`. How it works is the agent's choice.

- An open question is the text `*Not answered yet.*` in its document. `mise run project:status` lists them.
- `stage` in `project.json` goes from `template` to `interviewed` to `modelled`. `AGENTS.md` sends an agent to the right
  skill for each.
- Once the stage is past `template`, the `project` hook step refuses open questions.

## Consequences

- An interrupted interview goes on where it stopped.
- The hook sees that an answer exists, not that it is good. The skill asks for a last reading for that.
