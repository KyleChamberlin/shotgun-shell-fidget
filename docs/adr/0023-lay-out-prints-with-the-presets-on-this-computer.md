# 23. Lay out prints with the presets on this computer

Date: 2026-12-30

## Status

Accepted

## Context

Kyle prints with OrcaSlicer and has presets of his own. A prototype should not need him to name printer, material or
settings again. He wants the layout, not a sliced file.

## Decision

`workshop.json` names his presets and the few settings that decide fit and strength. `mise run print:plate` fills them
up from his installation of OrcaSlicer, writes a project, and slices it once to see that it works. How it works is the
agent's choice.

- His presets are read and never changed.
- The project lists what differs from the presets, so OrcaSlicer shows it.
- The network address of the printer stays out of the file, because a project may be shared.

## Consequences

- It runs on a Mac with OrcaSlicer in `/Applications`. Elsewhere, `mise run cad:export` makes STL files.
- A renamed preset stops the task with its name, until `workshop.json` is corrected.
- An update of OrcaSlicer can change its command line.
