# 19. Check meshes against native OpenSCAD

Date: 2026-12-30

## Status

Accepted

## Context

The engine in the browser is another build, with another geometry backend, than the desktop program.

## Decision

`mise run test:cad:native` makes every accepted design in `tests/designs.json` with both. Each part must be one closed
solid, with the same bounds within 0.01 mm and the same volume within 0.1%. The native one stays at its newest stable
release, which shares less code with the other and is the better witness.

## Consequences

- We compare shape, not bytes.
- A slow design slows this down. Keep the extremes, and drop what adds nothing.
