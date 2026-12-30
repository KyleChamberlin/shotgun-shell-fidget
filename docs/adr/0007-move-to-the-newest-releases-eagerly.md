# 7. Move to the newest releases eagerly

Date: 2026-12-30

## Status

Accepted

## Context

Kyle wants every dependency at its newest version. Agents tend to write down the versions they were trained on.

## Decision

A version is looked up at the official source before it is written down, and pinned exactly. `newest-versions` lists the
sources. `mise run update` moves nearly everything at once, and `mise run check` decides whether an update is kept. It
sees only the configuration in this repository, so that other projects stay as they are.

If the newest version does not work here, Kyle decides.

## Consequences

- Updates stay small because they are frequent.
- pnpm holds back releases less than a day old, as protection against hijacked packages. That stays on.
- A project made from the template starts with the versions of that day. Run `mise run update` early.
