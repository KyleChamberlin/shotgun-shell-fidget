# 9. Specify behaviour first and commit at every green

Date: 2026-12-30

## Status

Accepted

## Context

Kyle wants a top-down BDD and TDD cycle with small commits.

## Decision

A change that a visitor can notice starts with a Playwright scenario in `tests/e2e`, in the visitor's words. Unit tests
follow for the rules underneath. RED: see it fail for the expected reason. GREEN: make it pass, then commit. Refactor,
then commit again.

Scenarios run against the production build with the real CAD engine; only failures are simulated.

## Consequences

- Every commit passes the hooks, so any of them can be reverted or bisected.
- RED is never committed.
- Every scenario also fails on an uncaught error or a request to another host.
