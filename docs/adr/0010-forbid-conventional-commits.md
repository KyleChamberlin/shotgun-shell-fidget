# 10. Forbid conventional commits

Date: 2026-12-30

## Status

Accepted

## Context

Kyle does not want them. A `feat:` or `fix(cad):` prefix spends a short subject on something the diff already shows.

## Decision

Messages follow Tim Pope's [note](https://tbaggery.com/2008/04/19/a-note-about-git-commit-messages.html): a capitalised,
imperative subject of at most 50 characters, a blank line, and a body wrapped at 72 that says why. The commit-msg hook
enforces the format. Messages that git writes itself, such as merges, reverts and fixups, are exempt.

## Consequences

- Changelogs and version bumps cannot be generated from prefixes. We do not need that.
