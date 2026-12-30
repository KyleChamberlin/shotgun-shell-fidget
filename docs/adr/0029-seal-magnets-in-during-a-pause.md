# 29. Seal magnets in during a pause

Date: 2026-12-30

## Status

Accepted

## Context

The first draft put the magnets in from behind, with plugs and glue. Kyle prefers to print them in: the printer pauses
before the layer that closes the chamber, he drops the magnets in, and it prints on. At that moment he has to see which
way round each magnet goes. The magnets are not marked, and one wrong way round spoils the part for good.

## Decision

Kyle asked for the pause and for a mark inside the model. The rest is the agent's choice.

- Every chamber is closed all around. A letter beside it, open until the pause and covered by the next layer, says which
  pole faces **up on the build plate**.
- The letter is computed, never typed. It follows from the pole that has to face the partner in the assembled toy, and
  is swapped when the part is printed turned over.
- The foot of the letter points at the magnet, because OrcaSlicer may turn a part on the plate.
- All chambers on a plate close at the same height, so one pause serves them all.
- `mise run print:plate --pause <height>` sets the pause, refuses a height inside a layer, and reads the sliced file to
  see that the printer really stops there. It uses the pause command of Kyle's preset.

## Consequences

- No plug, no glue, and nothing that can come loose. A magnet cannot be replaced either.
- A chamber is 0.2 mm deeper than the magnet, so that the nozzle passes over it. That adds to the distance.
- The bed has 70 °C, and standard neodymium is
  [rated for 80 °C](https://www.kjmagnetics.com/neodymium-magnet-specifications.asp). The grade of these magnets is
  unknown. The first print shows whether they keep their pull.
- Pieces have to be printed layer by layer, not one after another.
- A magnet can jump to a steel part of the print head. Kyle's preset names a brass nozzle.
