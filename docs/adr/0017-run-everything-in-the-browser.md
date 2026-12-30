# 17. Run everything in the browser

Date: 2026-12-30

## Status

Accepted

## Context

Kyle asked for a lightweight static web app without a backend.

## Decision

The site is static files. Planning, CAD, preview and packaging run on the visitor's device. There are no accounts, keys,
telemetry or requests to other hosts.

The CAD engine is the WebAssembly build that OpenSCAD publishes, pinned with its checksum. Each part gets a fresh
engine, because it keeps its state in globals and is written to run once.

## Consequences

- It can be hosted anywhere, and measurements stay private.
- The engine is GPL-licensed. The page links to the source of exactly this version, and a test holds the link to it.
- The version is a release candidate, because no stable release has a WebAssembly build yet.
