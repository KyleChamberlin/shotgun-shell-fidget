---
name: visual-identity
description: Understand how the site looks and talks before changing what a visitor sees. Use when you add or change a screen, control, colour, font, icon, animation, sound, message or 3D object, when Kyle asks for a look of its own, or to review such a change.
---

# Follow the visual identity

A new element should look as if it had always been there. Understand first, then design, then build.

## 1. Understand

Read `docs/IDENTITY.md`, then `site/identity.css`, then the element most like yours. Look at the site itself:
`mise run dev`.

## 2. Design

Answer these before you write code. If you hand the work over or ask Kyle, include the answers.

1. **Need:** what does the visitor want at this moment, in their words?
2. **Shape:** can the part itself show it, so that no text has to?
3. **Piece:** which existing piece does this? If none, why not?
4. **Colour:** which job in the table is it? If none, use ink on paper.
5. **Rank:** is there still only one filled button?
6. **Words:** what does it say, and what does it say at a limit and after a failure?
7. **Truth:** when is this known, and how exact is it? Say "about" when it is an estimate.

Stop and ask Kyle when the answer needs a new colour, font, panel or step, or goes against a principle. Bring what you
want, what the identity offers instead, and which one you would take.

## A look of its own

When he asks for one, start with the idea, not with colours: where is the visitor, what is around them, what should it
feel like, and what should it never look like? Offer two or three directions in words. The one he picks goes to the top
of `docs/IDENTITY.md`; the principles and tokens follow from it. That is a decision, so it gets a record.

## 3. Build

- Start with a scenario in `tests/e2e`.
- Take every colour, size and corner from a token. A new token goes into `site/identity.css` and `docs/IDENTITY.md`
  together, and text on a new surface into the contrast test in `tests/identity.test.ts`.

## 4. Check

`mise run test:unit` finds loose colours, unused tokens and weak contrast. It cannot see. So look at the change:

- on a desktop (1280 px) and on a phone (390 px), by day and by night,
- with the keyboard only, and with reduced motion,
- with the longest text and the largest number it can hold.

Put a picture from before next to one from after. If the new element is the first thing you see and it is not the next
step, make it quieter.
