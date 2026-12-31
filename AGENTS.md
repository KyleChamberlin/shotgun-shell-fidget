# Start here

Read `docs/PROJECT.md` and `docs/REQUIREMENTS.md` first, in every session. They hold what Kyle has already told us. Do
not ask him again for anything that is in them.

`mise run project:status` says how far the project is:

- **Stage `template`:** nobody has been interviewed yet. Whatever Kyle opens with, read
  `.agents/skills/start-project/SKILL.md` and do that first.
- **Stage `interviewed`:** the design is not in the CAD file yet; it holds a placeholder. Continue with
  `.agents/skills/prototype/SKILL.md`.
- **Stage `modelled`:** the CAD file is the real design.

## Working here

- Tools come from mise. Run `mise install`, then `mise run setup`. `mise tasks` lists the tasks and
  `mise run <task> --help` their arguments. Do not install tools globally or add npm scripts.
- Not sure where to start, or whether a decision is Kyle's? Read `.agents/skills/ask-kyle/SKILL.md`.
- Work in RED, GREEN, refactor. Start from a scenario in `tests/e2e`, phrased as what the visitor does and sees. Commit
  at every GREEN and again after a refactor.
- NEVER use conventional commits. Read `.agents/skills/commit-messages/SKILL.md` before the first commit.
- NEVER write a comment, doc comments included; `mise run lint:comments` enforces it. Read
  `.agents/skills/write-without-comments/SKILL.md` before writing code, and `.agents/skills/delete-comment/SKILL.md`
  before removing a comment that is already committed.
- ALWAYS use the newest version of every dependency and tool, looked up at its official release channel, never from
  memory. Read `.agents/skills/newest-versions/SKILL.md` before adding, updating or naming a version.
- Before you design a new shape or mechanism, read `.agents/skills/prior-art/SKILL.md`.
- Before you try a shape on the printer, read `.agents/skills/prototype/SKILL.md`. Before you change the shape, size or
  limits of a part in the CAD file, read `.agents/skills/change-the-cad/SKILL.md`.
- Before you add or change a browser test, read `.agents/skills/browser-scenarios/SKILL.md`.
- Before you change anything a visitor sees or hears, read `.agents/skills/visual-identity/SKILL.md`.
- Markdown is wrapped at 120 characters and its tables line up. `mise run fix` does both; keep table cells short.
- Python runs with `uv run`, and its packages are in `pyproject.toml`. Every function has types, and data from outside
  gets a `TypedDict` or a small class where it comes in. `mise run lint:types` checks it.
- Scripts are TypeScript; Node and mise run them as they are. No `any`, no `!`: data from outside is `unknown` until a
  function has checked it, and `sure()` in `site/typed.ts` says what is missing. `mise run lint:types` checks this too.
- Tasks are scripts in `mise/tasks/`. Declare metadata with `#MISE` and arguments with `#USAGE`; do not parse `$1`.

| When                            | Run                                         |
| ------------------------------- | ------------------------------------------- |
| Look at a shape                 | `mise run cad:render`                       |
| Something to print for Kyle     | `mise run print:plate --open`               |
| Site, script or table changed   | `mise run test:unit`                        |
| Rust changed                    | `mise run test:core`                        |
| Geometry changed                | `mise run test:cad`                         |
| One scenario                    | `mise run test:e2e --grep "saved design"`   |
| A scenario is new or changed    | `mise run test:e2e --slow --grep "title"`   |
| Safari or Firefox               | `mise run test:e2e --browser webkit`        |
| Before handing work over        | `mise run check`                            |
| After the workflow deployed     | `mise run test:live`                        |

## Where things are

| Path                  | Holds                                                               |
| --------------------- | ------------------------------------------------------------------- |
| `cad/parameters.json` | Every size a visitor can change, its limits, the parts, the presets |
| `cad/hardware.json`   | What to buy: size, number and shop, and what is still being tested  |
| `cad/model.scad`      | The only definition of the shapes                                   |
| `core/src/design.rs`  | Rules between sizes, and the outer size of every part               |
| `tests/designs.json`  | Designs that have to be accepted or refused                         |
| `project.json`        | Name, tagline and stage                                             |
| `workshop.json`       | Kyle's printer and OrcaSlicer presets                               |
| `out/`                | Drafts, prints and pictures; git ignores it                         |

The rest of `core/`, `site/` and `scripts/` works for any design. Change it only when the design needs something new.

## Working with Kyle

- Keep a detailed task list in your harness for anything with more than two steps. When he interrupts, add his request
  to it, then return to what was open.
- Answer a question in words before the next tool call. "Status?" gets: done, doing now, still to do.
- Before a wait of more than a minute, say what you are waiting for and roughly how long it takes.
- Make what he asked for and stop there. A layout is not a sliced file; "brainstorm" means options, not code.
- Push finished work to `main` without asking, and wait until the workflow is green. When the site is published, also
  run `mise run test:live`. Only then is it done.
- End with at most one question: the one that blocks the next step.
- What he sees on his printer, phone or screen is a fact. Find the cause; do not ask him to prove it.
- A rule he gives in chat that should last goes into this file or a skill in the same session. What is only in the chat
  gets lost. If it would help every project, tell him that it also belongs in the template.
- Say what he decided and what you chose yourself, in documents and in records.

## Rules that protect the person printing

- `cad/model.scad` is the only definition of the geometry. Never edit or scale an STL.
- Never hand out files of another size than the one asked for, or a partial kit after a failure.
- No backend, accounts, keys, telemetry or requests to other hosts.
- Do not weaken a joint, shorten a part to fit a printer, or relax a check to make a design pass. Explain the problem
  instead.
- A change that stops new parts from fitting ones already printed is Kyle's decision. It needs a new `cad_version` and a
  decision record.
- Do not write that something is strong, watertight, food-safe or prints without supports until a print has shown it.
  `docs/REQUIREMENTS.md` says what has been tried.
- Keep the hardware licence and notice with the CAD files, and never copy another maker's model.

## Decisions and background

Product, architecture and engineering decisions live together in `docs/adr`. Read the relevant ones before changing
direction. When you make a new one, add a record of at most 75 lines with `mise exec -- adr new <title>` and say whether
Kyle asked for it. Known shortcuts are in `docs/issues`.

Besides those, write a document only if it explains how to use or design something, states requirements for durable
work, or is a skill that makes later sessions productive. No status reports, histories, handovers or backlogs: git and
the tests hold those ([ADR 3](docs/adr/0003-keep-only-documents-that-guide-work.md)).
