# 13. Format everything the same way

Date: 2026-12-30

## Status

Accepted

## Context

Kyle asked for one format for all documentation: prose within a fixed width, and tables that line up as plain text.

## Decision

Code and prose are 120 characters wide. biome, ruff, rustfmt, shfmt, taplo and rumdl do the work, in the pre-commit hook
and in `mise run fix`. Nothing formats OpenSCAD; sca2d only reports.

## Consequences

- Changing one word can rewrap the rest of its paragraph.
- A table row cannot be wrapped. Keep cells short.
