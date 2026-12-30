---
name: prototype
description: Get from an idea or a fault to something in Kyle's hand, and from his verdict back into the design. Use for the first print of a project, when he asks for variants or test pieces, when a printed part binds, wobbles, leaks or breaks, and when a fit cannot be settled digitally.
---

# Try it in print

Small pieces, a few variants, one plate. The CAD file changes only after Kyle has held them.

Everything you need is in `docs/PROJECT.md`, `docs/REQUIREMENTS.md`, `docs/PRIOR-ART.md` and `workshop.json`. Do not ask
him for goals, sizes, printer or material again. If something is missing, take the likeliest value, say so, and write it
down as an assumption.

## 1. Choose what to find out

- **New design:** the assumption that would sink it if it is wrong. Print that alone, not the whole thing.
- **Fault:** what he reports is a fact. Find the numbers in `cad/model.scad` that explain it, and reproduce it digitally
  with `overlaps()` from `tests/cad-engine.ts`: centred, and pushed aside by the full gap in every direction. If the
  current design does not show the fault there, the check is wrong or the cause is another one.
- New mechanism? Read `prior-art` first.

Write one sentence: "This print tells us whether ...". If you cannot, it is not worth the plastic.

## 2. Make a draft

- Work in `out/draft/<name>.scad`. Git ignores that folder. Start from scratch or from a copy of the CAD file.
- Give every size a name at the top. The draft will become parametric anyway, and it makes variants cheap.
- The setting `part` picks the piece, as in the CAD file. The setting `variant` picks the variant; `0` is the current
  design if there is one. OpenSCAD reads settings in order: set `variant` before anything computed from it.
- Two or three variants that work in different ways, not one idea in three sizes. Vary only the size when the question
  is a fit.
- Notches on the outside tell the variants apart: 1, 2 or 3.
- Cut away all that the test does not need. Nothing flatter than 45 degrees, short bridges aside.

## 3. Look before printing

- `mise run cad:render --source out/draft/<name>.scad <parts>` and look at every picture, above and below.
- Moving parts: check digitally that they go in freely, stop where they should, and do both when pushed aside.
- Compare the sizes with the measurements in `docs/REQUIREMENTS.md`.

## 4. Lay out the plate

```sh
mise run print:plate --source out/draft/<name>.scad --variants 1,2 --name <name> --open <parts>
```

It makes closed files, uses the presets from `workshop.json` without changing them, slices once to see that it works,
and prints time and weight. The project opens in a window of its own, unsliced: slicing and printing are up to Kyle.
Without `--final` it prints fast, with few walls. Use `--final` when strength is the question.

If slicing fails, fix the cause. No G-code means no result.

### Magnets, nuts and other things to print in

Kyle prints magnets in instead of gluing them ([ADR 29](../../../docs/adr/0029-seal-magnets-in-during-a-pause.md)):

- Close every chamber of a plate at the same height, 0.2 mm above the magnet, and pass that height as `--pause`.
- Put a letter beside each chamber, 0.8 mm deep and open at the top until the pause: the pole that faces up
  **on the plate**. Compute it from the poles that have to meet in the assembled thing, and swap it for a part that is
  printed turned over. Its foot points at the magnet.
- Draw the layer at the pause from the G-code and look: chambers open, letters readable, all closed one layer later.
- Tell Kyle at which height it pauses, how many magnets he needs, and what the letters say.

## 5. Hand over

Say what the print tells us, what each variant does and costs, time and weight, and at most three things to try with the
pieces in his hand. Say that they are untested.

## 6. Take the result back

- Write what he found into `docs/REQUIREMENTS.md`, also when no variant works: date, sizes, material, what happened. A
  result that decides something gets a record.
- Not good enough? Change one thing and go back to step 2. Three rounds without progress mean the principle is wrong:
  back to `prior-art`.
- A variant that wins enters the CAD file through `change-the-cad`. Copy it to `out/` no longer than that: what matters
  is in git.
