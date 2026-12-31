# 32. Buy the hinge pin

Date: 2026-12-31

## Status

Accepted

## Context

Kyle said that not everything has to be printed. A common part that can be bought and works better is welcome, as the
magnets are. A printed pin of 3 mm is weak, and wears.

## Decision

The hinge turns on a dowel pin of 3 by 30 mm, stainless steel 304. Shops sell it
[in packs for shelves](https://www.amazon.com/dp/B0DWSNNRV8). It has one size for every design, so it is no parameter.
The part is the agent's choice.

- It is pressed into the stock and turns in the barrels, with 0.2 mm of room on each side.
- The knuckles are printed. A bought hinge needs screws and flat faces that this shape does not have.
- No spring plunger for now. The M5 ones found cost about 5 dollars each, and the pack on Amazon was sold out. The test
  piece has room for one.
- `cad/hardware.json` lists what to buy. The site and the kit show it with a link to the shop. A magnet of another size
  gets no link, because the listing would be wrong.

## Consequences

- Steel of grade 304 is hardly magnetic, so the pin does not pull at the magnets.
- Whoever prints the case has to buy the pin as well as the magnets.
- How tight the pin sits depends on the printer. The test piece has holes of 3.0 and 3.1 mm.
