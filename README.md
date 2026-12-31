# Shotgun Shell Fidget

A pocket-sized double barrel that breaks open like the real thing. Two shells sit in the barrels, held by magnets. Open
it, shake a shell out, let it snap back in. Theo came up with it.

It is a plastic toy, somewhere between a shotgun shell and a battery. It is not a replica, and it cannot hold or fire
anything.

**This is a prototype.** The shells and their magnets have been printed and tried. The barrels in this shape, the stock
and the hinge have not.

**Magnets are dangerous when swallowed.** Do not give one to small children, and throw it away when a magnet comes
loose.

## What you need besides plastic

- Six magnets, 6 mm across and 2 mm thick.
- One dowel pin of stainless steel, 3 by 30 mm.

Print the shells with 100% infill, because their weight makes them shake free. The print has to pause for the magnets.

## Run it

[mise](https://mise.jdx.dev) provides every tool.

```sh
mise trust && mise install
mise run setup
mise run dev
```

`mise tasks` lists everything else, and `mise run project:status` says what comes next.

## Where things are

| Path                   | Holds                                        |
| ---------------------- | -------------------------------------------- |
| `docs/PROJECT.md`      | What we are making, for whom and why         |
| `docs/REQUIREMENTS.md` | What it must do, and what nobody has checked |
| `docs/PRIOR-ART.md`    | What others have made                        |
| `docs/adr`             | Decisions and their reasons                  |
| `cad/`                 | The shapes and their sizes                   |
| `core/`                | Which sizes work together, in Rust           |
| `site/`                | The page where people enter their own sizes  |

## Licences

The hardware design in `cad/` is under CERN-OHL-P-2.0 (`cad/LICENSE`, `cad/NOTICE`), the rest under MIT (`LICENSE`). The
site brings the OpenSCAD engine along, which is GPL-licensed; keep the link to its source on the page.
