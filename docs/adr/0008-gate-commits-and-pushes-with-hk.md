# 8. Gate commits and pushes with hk

Date: 2026-12-30

## Status

Accepted

## Context

Kyle asked for quality hooks run by hk: the code builds, tests pass and lints are clean.

## Decision

`hk.pkl` is the single list of checks. Committing formats and lints staged files, runs the fast tests and checks the
message. Pushing also runs the browser scenarios and the CAD tests. `mise run check` runs all of it on every file.

hk limits a pre-push run to the pushed files. The slow checks are therefore also in a hook of their own, `acceptance`,
which `mise run check` calls.

## Consequences

- Warnings fail, so there is no backlog of tolerated findings.
- `git commit --no-verify` is not a workflow. A check that gets in the way is fixed or removed.
