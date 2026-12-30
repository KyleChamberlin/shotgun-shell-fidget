---
name: start-project
description: Interview Kyle about a new project and write the answers into the repository, so that nobody has to ask again. Use in the first session of a repository made from the template, whenever `mise run project:status` says the stage is `template`, and to finish an interview that was interrupted.
---

# Start a project

The result is a repository that explains itself. Someone who has only read it can make the right prototype.

## Before you ask

1. Run `mise run project:status`. It lists what is still open. After an interruption, go on there.
2. Write down what Kyle has already said, in his opening message too. Do not ask for it again.
3. Look up what can be looked up: standard sizes, the data sheet of a part it has to fit, what his printer can do. Bring
   it as "I found X. Is that the one you have?"
4. Ways of working, tools, hooks, licences and the printer are settled. They are not questions.

## Ask in rounds

Use the question tool of your harness if it has one. Three or four questions in a round, each with the answer you would
pick and why. Write the answers down after every round, before the next one. Skip what is known, and follow up on what
surprises you.

1. **Purpose.** What is it, and what is wrong with what exists? Who prints it, who uses it, and what do they know about
   printing? How will we know that it worked? What should it not become? What is it called?
2. **The real world.** What does it touch, hold or fit? Ask for measurements, how they were taken, and a photo if there
   is one. What pulls, pushes, heats, wets or bends it? Which bought parts, such as screws or magnets, may it use? How
   often is it taken apart?
3. **Parameters.** Which sizes should people be able to change, and between which limits? Which must never change,
   because printed parts have to keep fitting? What does the standard one look like? How large may it get?
4. **Taste and prior art.** Which designs does he like or dislike, and why? How should it look?
5. **Sharing.** Does the site matter now or later, and where else will it be published? Is there a reason to leave the
   standard licences, CERN-OHL-P-2.0 for the hardware and MIT for the code?
6. **First prototype.** Which assumption would sink the design if it is wrong? Suggest the smallest print that tests it.

A vague answer gets one example to react to, not the same question again. "I don't know" is an answer: write it under
"What has not been checked", with the assumption you go on with.

## Write it down

| Answer                                     | Goes into                                              |
| ------------------------------------------ | ------------------------------------------------------ |
| Purpose, people, success, limits, sharing  | `docs/PROJECT.md`                                      |
| Musts, measurements, material, open points | `docs/REQUIREMENTS.md`                                 |
| Why a size can change, and its limits      | `docs/REQUIREMENTS.md`; the CAD table follows later    |
| Links and what he thinks of them           | `docs/PRIOR-ART.md`                                    |
| A choice that shuts out another            | A record: `mise exec -- adr new <title>`               |
| Name, slug, tagline                        | `project.json`                                         |
| Another printer, material or preset        | `workshop.json`                                        |
| A new rule for working together            | `AGENTS.md` or a skill                                 |

Replace every `*Not answered yet.*`. Keep numbers with their unit and source. Mark what is your assumption.

`cad/parameters.json` keeps the placeholder for now. It changes together with the CAD file, in `change-the-cad`.

## Finish

1. Read the documents as if you had never spoken to Kyle. Could you make the first prototype? What you would still ask,
   ask now.
2. Give him a summary of at most ten lines: what, for whom, the hard requirements, your assumptions, and the first
   prototype. Correct what he corrects.
3. Replace `README.md`. It starts with `#` and the name, and says what it is, how to run it, where things are, and the
   licences. Everything about the template goes, and so does `mise/tasks/new`.
4. Set `stage` in `project.json` to `interviewed`. The hook now refuses open questions.
5. Commit, push, and go straight on with `prototype`.
