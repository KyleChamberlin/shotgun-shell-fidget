# Template for a 3D printed design

A new project starts with everything around the design already working: the tools, the checks, the pipeline, a site
where people enter their own sizes and download the files, and an agent that knows how we work.

## Start a project

**[Create a repository from this template](https://github.com/new?template_owner=KyleChamberlin&template_name=3dprint-project-template&visibility=public)**,
then, in a clone of it:

```sh
mise trust && mise install && mise run setup
```

Or do all of it from a clone of this template, with [mise](https://mise.jdx.dev) and the GitHub CLI:

```sh
mise run new cable-clip
```

Then open a coding agent in the new folder and say what you want to make.

1. **Interview.** The agent asks about purpose, people, measurements, parameters and sharing, and writes the answers
   into the repository. Later sessions read them there, so nobody has to repeat them.
2. **Prototype.** It looks at what others have made, tries the riskiest part first, and opens an OrcaSlicer project with
   your own presets.
3. **Design.** What works in print goes into the CAD file. The site follows from it.
4. **Publish.** `mise run project:publish` switches on GitHub Pages. From then on every push that passes all tests goes
   live.

`mise run project:status` tells where a project is and what is still open.

## What is in it

- **Ways of working:** `AGENTS.md`, the skills in `.agents/skills`, and hooks for format, types, comments, commit
  messages, decision records and tests.
- **Modelling:** OpenSCAD with one table of parameters, a Rust planner that explains which sizes do not work, digital
  fit tests, pictures, and `mise run print:plate` for OrcaSlicer on a Mac.
- **Site:** static, with the CAD engine in the browser. No server, no account.
- **Decisions:** 27 records in [docs/adr](docs/adr) with the reasons. A project continues the numbering with its own.

The tray with a lid is a placeholder. It keeps every check running until the first real part takes its place.

## Work on it

```sh
mise tasks      # everything there is to run
mise run dev    # the site, with hot reload
mise run check  # all that the git hooks enforce
mise run update # move every tool and dependency to its newest release
```

`workshop.json` names the printer and presets that prototypes are laid out for. Change them there once, and every new
project uses them.

## Licences

The hardware design in `cad/` is under CERN-OHL-P-2.0 (`cad/LICENSE`, `cad/NOTICE`), the rest under MIT (`LICENSE`). The
site brings the OpenSCAD engine along, which is GPL-licensed; keep the link to its source on the page.
