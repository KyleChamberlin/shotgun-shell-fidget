# 27. Give the site one visual identity

Date: 2026-12-30

## Status

Accepted

## Context

Without one, every new element brings its own colours and sizes, and the page falls apart.

## Decision

`site/identity.css` holds the values and `docs/IDENTITY.md` says what each is for. A test refuses loose values, unused
tokens and weak contrast. The template has a plain look, chosen by the agent. A project gets its own when Kyle asks for
one.

## Consequences

- A new element is mostly a choice between existing pieces.
- The test cannot judge taste. `visual-identity` asks for a look at the result.
