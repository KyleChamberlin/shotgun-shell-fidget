# 22. Try shapes in print before they enter the CAD file

Date: 2026-12-30

## Status

Accepted

## Context

A joint that passed every digital test did not hold in print in an earlier project, because the test only tried centred
parts. Small test pieces found the answer in two rounds.

## Decision

A new or failing shape is first a draft in `out/`, in two or three variants that work in different ways. Kyle prints and
judges them. What he finds goes into `docs/REQUIREMENTS.md`. Only the winner enters the CAD file, and the fault he
reported is its first test.

Fits are tested centred and pushed aside by the full gap.

## Consequences

- The CAD file never holds experiments.
- A draft is lost when `out/` is emptied. That is fine: the finding is in git.
