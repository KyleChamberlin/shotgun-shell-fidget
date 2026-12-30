# 6. Provide every tool through mise

Date: 2026-12-30

## Status

Accepted

## Context

Kyle requires all tools to come from mise. A project that relies on global installs cannot be built by the next person.

## Decision

`mise.toml` pins the tools to exact versions, native OpenSCAD included. The agent itself is the exception and follows
its newest release. Tasks are scripts in `mise/tasks/`: `#MISE` lines hold description and dependencies, `#USAGE` lines
define arguments, help and validation. There are no npm scripts.

OpenSCAD publishes a disk image and an AppImage, which mise does not unpack. `scripts/install-openscad.sh` does that
after the download.

## Consequences

- `mise install && mise run setup` prepares a machine; `mise tasks` lists what it can do.
- A task that reads `$1` instead of declaring `#USAGE` is a defect.
- OrcaSlicer is the exception. It is a program with a window that Kyle has installed anyway.
