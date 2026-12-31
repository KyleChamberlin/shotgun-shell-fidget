# Requirements

What the design must do, what we measured, and what nobody has checked. Each requirement says who set it: Kyle, or the
agent as an assumption that Kyle has not objected to.

## What it must do

Set by Kyle or Theo:

- Hold two shells side by side in a case that is longer than wide, under a lid.
- Hold each shell with a pair of magnets, one in the shell and one in the bottom of the case. A small, sudden pull frees
  it.
- The magnet holds a shell against gravity, but shaking the case throws it free. Kyle set this after the first print.
- Feel satisfying to open and close, and to pop the shells out and in.
- Fit in Theo's hand. Kyle compares it to an AirPods case.

Assumed by the agent, nobody has objected:

- Both shells fit both slots, with the same pull.
- Magnets are locked in behind plastic and cannot come out in use or after a drop. Swallowed magnets are dangerous for
  children. Kyle asked to seal them in while printing ([ADR 29](adr/0029-seal-magnets-in-during-a-pause.md)).
- Every magnet chamber has a mark that shows, during the pause, which pole faces up on the plate.
- The top of a shell can be gripped with two fingers while it sits in its slot.

## Measurements

Real things the design has to fit. Say how each was measured and how exact it is.

| Thing          | Size                                 | Source                                                                                                           |
| -------------- | ------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| Magnets        | 6 mm across, 2 mm thick              | [Listing](https://www.amazon.com/dp/B07KJ9H31P); not measured                                                    |
| 12 gauge shell | 20.55 mm at the base, 69.85 mm long  | [Lindcott Armory](https://lindcottarmory.com/cartridge/12-gauge), largest allowed                                |
| AA battery     | 14.5 mm across, 50.5 mm long         | Common standard size; not looked up                                                                              |
| AAA battery    | 10.5 mm across, 44.5 mm long, 11.5 g | [Size](https://www.europeanbatteries.com/battery-sizes), [weight](https://data.energizer.com/pdfs/E92NA0425.pdf) |
| Theo's hand    | Unknown                              | The case is tried in it                                                                                          |

## Parameters

Why a size can change, and what goes wrong outside its limits. The values are in `cad/parameters.json`.

Kyle wants visitors to change at least the size of the magnets and of the shells, because everyone has other magnets.
The limits follow from the prototypes. The first shells were 15 mm across; Theo wants them larger, and maybe a little
longer.

## Material and surroundings

PETG on Kyle's printer, in a pocket and in a hand, dropped now and then. The magnets are bought; Kyle has about 300.
They sit on a bed of 70 °C while the rest is printed; standard ones are rated for 80 °C.

## What has not been checked

- Everything but the first print of one shell and three slots. Kyle tried it by 2026-12-31: the shell of 15 by 39 mm,
  about 4 g by calculation, was too light. With 10 g of coins on it, the slot with 0.8 mm of plastic between the magnets
  was right ([ADR 30](adr/0030-weigh-the-shells-with-solid-plastic.md)).
- Whether a shell of 18 by 44 mm, about 14 g of solid PETG, behaves the same in a deep slot.
- The strength of the magnets. The listing calls them refrigerator magnets; Kyle calls them rare earth.
- Whether the magnets keep their pull after printing, and whether they stay in after a drop. Until then, prototypes stay
  with an adult nearby.
- Whether a shell of 18 mm is large enough. Theo found 15 mm too small.
- Whether the magnets of two neighbouring slots disturb each other, or a shell in a lid or pocket.

## Test plan

What to print or try, in which order, and what would make us change the design. A result that settles a line above
replaces it.

1. **Two heights.** Both shells in one case: one slot ends at the collar, the other hides the whole shell. Which one is
   better to play with? Do the shells snap home by themselves, stay when the case is upside down, and come free when it
   is shaken?
2. **Lid.** A flip-top on that case. Does it snap shut and stay open? If not satisfying, try a slide-top.
3. **Hand.** Theo carries it for a week.
4. **Drop.** From a table onto a hard floor, ten times. No magnet comes loose.
