# 12. Keep issues in the repository

Date: 2026-12-30

## Status

Accepted

## Context

Kyle asked for an issue for every known shortcut in the code. An agent reads files more reliably than a tracker
elsewhere.

## Decision

An issue is a file, `docs/issues/NNNN-title.md`, numbered in order. It says where the shortcut is, what is wrong with it
and what we want instead. The commit that fixes it deletes the file.

## Consequences

- The files are the open issues; git holds the closed ones.
- People who use a published design can still write on GitHub. What we accept from there becomes a file.
