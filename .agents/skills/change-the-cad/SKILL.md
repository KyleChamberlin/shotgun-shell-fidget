---
name: change-the-cad
description: Change the shape, size, limits or parameters of a part, or put the first real design in place of the placeholder, without breaking parts people already printed. Use before editing cad/model.scad, cad/parameters.json, core/src/design.rs or tests/designs.json.
---

# Change the CAD

## 1. Before you edit

- Does a part that is already printed stop fitting? Then Kyle decides.
- Read `docs/REQUIREMENTS.md` for what the design must do and what a print has shown.
- See a test fail first: `tests/fit.cad.ts` for how parts go together, `tests/designs.json` for limits.

## 2. Edit these together

| File                  | Holds                                                                     |
| --------------------- | ------------------------------------------------------------------------- |
| `cad/parameters.json` | Name, label, hint, default, limits and step of every size; parts; presets |
| `cad/model.scad`      | The same names, defaults and limits as Customizer lines; the shapes       |
| `core/src/design.rs`  | Rules between sizes, in words for a visitor; quantity and outer size      |
| `tests/designs.json`  | A design just inside and just outside every rule, and the extremes        |

- A choice instead of a number has `options`, `step` 1 and counts from `min`: `// [0:Round, 1:Square]`.
- An `assert` in the CAD file repeats every rule between sizes and has the last word. The planner may be stricter, never
  looser.
- Make a size a parameter when people need it to differ, or when a printer does, such as a gap. Everything else is a
  named value under `/* [Hidden] */`. Compute what follows from other sizes.
- Parts print as they lie, without supports: nothing flatter than 45 degrees, short bridges aside.
- A part that others fit into gets a test piece: small, printed first, with the real joint.
- `assembly` shows the parts as they are used. Modules such as `lid_in_place()` serve the assembly and the fit tests.
- Let shapes overlap a little where they join. Surfaces that only touch leave a mesh that is not closed.

## 3. The first real design

Replace the placeholder completely: the four files above, `tests/fit.cad.ts`, and the sizes and part names in
`tests/pieces.test.ts`, `core/src/lib.rs` and `tests/e2e`. Then set `stage` in `project.json` to `modelled`. No `tray`
or `lid` stays behind.

## 4. When the standard design comes out different

- Raise `cad_version` in `cad/parameters.json`. Keep the old one in `readable_versions` if its sizes still mean the
  same, so that saved designs open. A setting that changes its meaning gets a new name.
- Write a record that says which printed parts have to be printed again.
- `mise run cad:render --out cad/docs` if the README shows pictures.

## 5. Check

- `mise run lint:scad`, `test:core`, `test:unit` and `test:cad`, then `mise run check`.
- Parts have play. Test every fit, stop and click centred, and pushed aside by the full gap in every direction. A click
  that passes centred can still fail in print.
- `mise run cad:render`, and look: above, below and assembled.
- `mise run print:plate` slices every part without supports.
