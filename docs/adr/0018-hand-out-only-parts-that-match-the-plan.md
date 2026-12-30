# 18. Hand out only parts that match the plan

Date: 2026-12-30

## Status

Accepted

## Context

Someone who prints a wrong part loses hours and plastic.

## Decision

A kit is released only once every part has been made, has a closed surface, and is within 0.01 mm of the planned size.
One bad part fails the whole kit. An edit that changes a size withdraws files made before. We do not repair meshes: a
repair guesses at the shape.

## Consequences

- A failed or cancelled run yields nothing.
- The check is about the file. A printer adds errors of its own that are far larger; test pieces are for those.
