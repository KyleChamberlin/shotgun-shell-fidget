# 24. Give every script types

Date: 2026-12-30

## Status

Accepted

## Context

Kyle asked for TypeScript with as little `any` as possible, and for Python with uv, ruff and ty.

## Decision

Every script is TypeScript, and Node runs it as it is. `any` and `!` are forbidden; what comes from outside is `unknown`
until a function has checked it. Python is one project with one lockfile, and ty has every rule on.

## Consequences

- `mise run lint:types` checks both, before every commit.
- A cast is only for data this project made itself.
- No enums, namespaces or parameter properties: Node removes types, it does not compile.
