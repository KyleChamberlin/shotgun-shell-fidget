# 25. Publish only what passed every test

Date: 2026-12-30

## Status

Accepted

## Context

Kyle asked for a workflow that tests and publishes to GitHub Pages. A new repository runs it before there is anything to
show.

## Decision

One job builds `dist/`. Others test exactly those files, side by side, and the deploy job needs all of them. Actions are
pinned to exact releases.

Pages is off in a new repository. The workflow then tests, says so, and publishes nothing. `mise run project:publish`
switches it on. That is the agent's choice.

## Consequences

- A broken commit on `main` leaves the last good version online.
- A new suite has to be added to the matrix, or it does not hold back a release.
- Format and lint checks stay in the hooks.
- Browser scenarios run in two parts. Raise the number of shards when they get slow.
