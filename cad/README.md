# CAD

`model.scad` opens in [OpenSCAD](https://openscad.org) with sliders for every parameter. `parameters.json` holds the
same names, defaults and limits for the site and the planner; a test compares the two.

Every part is modelled in the position it prints in, without supports. Do not scale an STL to solve a fit: change the
gap and export again.

```sh
mise run cad:export --set shell_d=20
mise run cad:render
mise run print:plate --open
```
