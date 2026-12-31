# 31. Shape the case like a break action

Date: 2026-12-31

## Status

Accepted

## Context

Kyle and Theo tried both heights. They like the size, the weight and the pull, and prefer the slot that hides the whole
shell. Kyle now wants a case in the basic shape of two barrels, without fine details, and a lid that works like the
stock of a double barrel: it breaks open at the breech. It should reach the middle of the palm of the other hand, and
everything should be rounded.

## Decision

Kyle chose the shape and the break action. The sizes and the way it is built are the agent's choice.

- The barrels print standing on the muzzle, as the slots did before. The bores, magnets and shells stay the same.
- Round barrels grow into one breech section, which the stock takes over without a step.
- The hinge lies below the bores, behind the breech. The stock opens past a right angle, so that shells come straight
  out.
- The stock prints on its breech face and is 45 mm long.
- The barrels have a closed floor. The case with two heights had holes in it to let air out. Kyle thinks the gap around
  the shells lets out enough, so they are gone.
- One pair of magnets at the top of the breech holds it shut. That is a stand-in: a test piece compares it with up to
  three pairs and with a spring that clicks. Kyle wants what feels best, not magnets for their own sake.

This replaces the flip-top of [ADR 28](0028-try-a-flip-top-lid-first.md).

## Consequences

- Printed shells of 18 by 44 mm still fit. The case with two heights is not used any more.
- The barrels need two pauses: at 2.8 mm and just below the breech. The stock needs the first one only.
- It looks more like a gun than the first idea did. It stays a toy without details, and cannot hold or fire anything.
- The hinge and the latch have not been printed. The CAD file changes again when the test piece has been tried.
