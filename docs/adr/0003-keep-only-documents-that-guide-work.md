# 3. Keep only documents that guide work

Date: 2026-12-30

## Status

Accepted

## Context

Long design histories and status reports had to be corrected with every change, and said little that code, tests and git
did not.

## Decision

Kyle set the rule: we write a document only if it explains how to use or design something, states requirements for
durable work, or is a skill that makes later sessions productive.

## Consequences

- No status reports, handovers or backlogs in the repository.
- What passed is shown by `mise run check` and the workflow, not written down by hand.
- What a print showed is a requirement or an open point, so it goes into `docs/REQUIREMENTS.md`.
