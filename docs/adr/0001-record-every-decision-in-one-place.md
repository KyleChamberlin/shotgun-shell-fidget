# 1. Record every decision in one place

Date: 2026-12-30

## Status

Accepted

## Context

Later contributors, human or agent, have to know what was decided, why, and by whom. Product, architecture and
engineering decisions depend on each other, so splitting them hides the reasons.

## Decision

We record all of them here, one per file, with [adr-tools](https://github.com/npryce/adr-tools):
`mise exec -- adr new <title>`. A record has at most 75 lines; the `adrs` hook step enforces it. Each says whether Kyle
asked for it.

Records 1 to 27 came with the template. They were made in an earlier project and hold for every one that follows.

## Consequences

- An accepted record is not rewritten when we change our minds. A new one supersedes it: `adr new -s <number>`.
- A project that needs something else than the template supersedes that record too.
