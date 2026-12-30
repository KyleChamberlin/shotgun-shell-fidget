# 4. Write down how we work together

Date: 2026-12-30

## Status

Accepted

## Context

Rules in `AGENTS.md` or behind a hook held in earlier work. Rules that were only in the chat did not.

## Decision

`AGENTS.md` says how to work with Kyle. A lasting rule from the chat goes there, or into a skill, in the same session.
Finished work is pushed without asking. It is done when the workflow is green and, once the site is published,
`mise run test:live` passes.

## Consequences

- `AGENTS.md` costs every session its length. A rule that a hook can check moves there.
- A long session forgets. A new piece of work starts in a new one.
- A rule that helps every project also belongs in the template. Nothing carries it there by itself.
