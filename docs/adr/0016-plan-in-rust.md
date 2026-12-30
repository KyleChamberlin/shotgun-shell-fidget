# 16. Plan in Rust

Date: 2026-12-30

## Status

Accepted

## Context

Kyle prefers Rust. Before a part is made, something has to say whether the sizes work and how large each part will be.

## Decision

`core/` is a planner in Rust, compiled to WebAssembly. It checks the answers against the table, applies the rules in
`design.rs`, and returns the parts with quantity and outer size. The site and the tasks both use it; there is no second
planner.

## Consequences

- Everything that depends on the design is in `design.rs`. The rest works for any table.
- Building needs the Rust toolchain. mise brings it.
