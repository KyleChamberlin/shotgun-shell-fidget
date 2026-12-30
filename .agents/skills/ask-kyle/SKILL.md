---
name: ask-kyle
description: Find the skill, task or sequence of steps that fits a situation in this repository. Use when someone asks where to start, which skill or task to use, what comes next, or whether a decision is Kyle's.
---

# Ask Kyle

You do not have to remember every skill and task. Describe the situation and get a route.

**Recommend and stop.** Answer with the steps in order, what to run or read at each one, and where Kyle has to decide.
Do not start the work.

Before you answer:

1. Run `mise run project:status` and `mise tasks`, and list `.agents/skills`. Those are complete; this page is a map and
   can be behind.
2. Read the `SKILL.md` of every skill you are about to recommend, or to recommend skipping. Where it differs from this
   page, it is right.
3. If the situation could go two ways, ask one question. If two routes look alike, say which one and why not the other.

## The life of a project

`start-project` → `prior-art` → `prototype`, as often as it takes → `change-the-cad` → the site → publish. Going back is
normal: a print that fails leads to `prototype`, and three that fail to `prior-art`.

## The main route: from idea to commit

1. **Know what was decided and what is known.** `docs/PROJECT.md`, `docs/REQUIREMENTS.md`, the records in `docs/adr`
   that touch the idea, and `docs/issues`.
2. **Settle the open questions** with Kyle, one round, facts looked up first. Record each decision that lasts:
   `mise exec -- adr new <title>`.
3. **RED.** See a test fail for the right reason. If a visitor can notice the change, that is a scenario in `tests/e2e`:
   `browser-scenarios`. A rule underneath gets a unit test, a line in `tests/designs.json` or a fit test.
4. **GREEN.** `write-without-comments` while coding. `mise run dev` shows the page.
5. **Commit** at every GREEN, and again after a refactor: `commit-messages`.
6. **Publish** after `mise run check`: push to `main`, wait for a green workflow, then `mise run test:live` if the site
   is published.

Text that no test covers, such as documents and skills, goes from step 2 to step 5.

## Ways onto the main route

Take the first row that fits.

| Situation                                      | Do first                                                            | Join at |
| ---------------------------------------------- | ------------------------------------------------------------------- | ------- |
| The stage is `template`                        | `start-project`                                                     | none    |
| A print binds, wobbles, leaks or breaks        | `prototype`: find the cause, then print two or three variants       | 2       |
| Variants or test pieces to print               | `prototype`                                                         | 2       |
| A new joint, clip, hinge or seal               | `prior-art`, then `prototype`                                       | 2       |
| A change to a shape, size or limit             | `change-the-cad`                                                    | 3       |
| Printed parts would stop fitting               | Kyle decides. `change-the-cad`                                      | 2       |
| A test fails on GitHub, in Safari or sometimes | `browser-scenarios`                                                 | 3       |
| Something is broken, or is in `docs/issues`    | Make it fail on demand. The fix deletes the issue file              | 3       |
| Tidying code, same behaviour                   | Start green, change no test, commit it apart                        | 4       |
| Adding or updating a dependency                | `newest-versions`; `mise run update` for all at once                | 5       |
| Something a visitor sees or hears              | `visual-identity`: answer its questions before writing code         | 2       |
| `lint:comments` stops your change              | `write-without-comments`                                            | 5       |
| A comment that was already committed           | `delete-comment`, in a commit of its own                            | 5       |
| A new rule for agents                          | A skill, one line in `AGENTS.md`, and a hook if a tool can check it | 5       |

## What only Kyle decides

- Goals, and anything that changes `docs/PROJECT.md`.
- Anything that makes printed parts incompatible, or weakens a joint or a check.
- Slicing for real, printing, and changes to his OrcaSlicer presets.
- Switching on the public site for the first time, and publishing anywhere else.
- A new look, or a new colour, font, panel or step on the site.
- Using an older version because the newest does not work, and another licence.
- Rewriting commits that are on GitHub.

Look facts up yourself. Bring him the choice, what each option costs, and which one you would take.

## Between two steps

Decide what to do with the session when a step is finished, not in the middle of one. Take the first that fits:

1. **Carry on**, when the next step needs the reasoning you just went through.
2. **Start fresh**, when nothing here matters to what comes next.
3. **Write a handover**, when the work moves to another tool, directory or person. Do not commit it.
4. **Delegate**, when the next step can be described completely and needs no steering.
5. **Summarise and continue**, when none of these fits.
