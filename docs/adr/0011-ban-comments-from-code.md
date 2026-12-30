# 11. Ban comments from code

Date: 2026-12-30

## Status

Accepted

## Context

Kyle asked for a ban. A comment repeats the code, outlives it, or keeps a decision where nobody looks for it.

## Decision

Code has no comments, doc comments included. What it does goes in a name, how it behaves in a test, why it is so in a
decision record, and what is wrong with it in an issue.

`mise run lint:comments` counts comments by syntax. `comment-baseline.json` holds how many each file may have. It is
empty, which is a full ban, and tightening never raises a number.

These are not comments: shebangs, `#MISE`, `#USAGE`, lint directives, licence lines, printed help, and the groups,
ranges and labels of the OpenSCAD Customizer.

## Consequences

- The tool cannot parse OpenSCAD, TOML or Pkl. The ban holds there, but only review enforces it.
