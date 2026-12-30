# Shotgun Shell Fidget

A small case with a lid and two shells that magnets hold in place. Open it, pop a shell out, let it snap back in. Theo
came up with it.

It is a plastic toy, somewhere between a shotgun shell and a battery. It is not a replica, and it cannot hold or fire
anything.

**This is a prototype.** Nothing has been printed yet. The CAD file and the site still show a placeholder.

**Magnets are dangerous when swallowed.** Do not give one to small children, and throw it away when a magnet comes
loose.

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
