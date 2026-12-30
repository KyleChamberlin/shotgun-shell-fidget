# 15. Keep the parameters in one table

Date: 2026-12-30

## Status

Accepted

## Context

In the project before this one, every size and limit was written in Rust, in TypeScript and in the CAD file. Each change
touched all three, and they drifted apart twice. Kyle asked that a new design gets running quickly.

## Decision

`cad/parameters.json` holds name, label, hint, default, limits, parts and presets. The Rust planner reads it when it is
compiled, and the site builds its form from it. This is the agent's choice.

OpenSCAD cannot read the table, and makers want its Customizer. So the CAD file repeats defaults and limits, and a unit
test compares every line. Rules between sizes are in `core/src/design.rs`, and as an `assert` in the CAD file.
`tests/designs.json` holds designs that both have to accept or refuse.

## Consequences

- A new parameter is one entry in the table and one line in the CAD file. The site needs no change.
- A rule between sizes is protected only once it has a design on each side in `tests/designs.json`.
- A form that needs more than numbers and choices needs work on the site.
