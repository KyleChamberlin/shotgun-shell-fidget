# 14. Define the shapes in one CAD file

Date: 2026-12-30

## Status

Accepted

## Context

A second implementation of the geometry would drift from the first, and kernels in other languages are unproven for our
shapes.

## Decision

`cad/model.scad` defines every solid. The site, the tasks and the tests run that same file, and pass only checked
numbers to it. No other code builds or scales geometry, and nobody edits an STL by hand.

sca2d checks the file for unknown and unused names at every commit. Any finding fails.

## Consequences

- Makers can open the model in desktop OpenSCAD.
- User text never becomes CAD code.
