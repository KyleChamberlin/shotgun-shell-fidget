# Requirements

What the design must do, what we measured, and what nobody has checked. Each requirement says who set it: Kyle, or the
agent as an assumption that Kyle has not objected to.

## What it must do

Set by Kyle or Theo:

- Hold two shells side by side in a case shaped like two barrels, in basic geometry. The shells hide completely.
- Break open like a double barrel. The stock is the lid, and reaches the middle of the palm of the other hand.
- Feel rounded everywhere.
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
| Dowel pin      | 3 mm across, 30 mm long              | [Listing](https://www.amazon.com/dp/B0DWSNNRV8); not measured                                                    |
| Theo's hand    | Unknown                              | The case is tried in it                                                                                          |

## Parameters

Why a size can change, and what goes wrong outside its limits. The values are in `cad/parameters.json`.

Kyle wants visitors to change at least the size of the magnets and of the shells, because everyone has other magnets.
The first shells were 15 mm across and too small. Kyle and Theo like 18 by 44 mm. The other limits are the agent's
guess.

## Material and surroundings

Kyle prints every prototype in PLA, because he has a lot of it, and changes to PETG when the design is close to final. A
printed spring of PLA may be brittle; he accepts that. The finished case lives in a pocket and in a hand, and is dropped
now and then. The magnets are bought; Kyle has about 300. They sit on a bed of 60 °C with PLA and 70 °C with PETG while
the rest is printed; standard ones are rated for 80 °C.

## What has not been checked

- Everything but the shells and their pull. By 2026-12-31 Kyle and Theo had tried a solid shell of 18 by 44 mm, about 14
  g by calculation, over 0.8 mm of plastic, in one slot up to the head and one that hides it. Size, weight and pull are
  right, and the hidden one is better ([ADR 30](adr/0030-weigh-the-shells-with-solid-plastic.md)). All of it was PLA.
- Whether fits, weight, pull and click stay right in PETG. Every result so far is from PLA. The magnets have not been
  through the hotter bed.
- Whether shells snap home as well over a closed floor. The deep slots that were tried had two holes of 3 mm for the
  air. Tape over those holes shows it without a new print.
- The hinge: whether it swings freely, how tight the pin sits, and whether hook and stock survive a drop.
- What holds the breech shut: how many magnets, a spring, or both. By calculation the spring bends 1.8%, more than
  guides allow PLA that bends often, so a crack in it says nothing about PETG.
- Whether a stock of 45 mm reaches the middle of the palm.
- The strength of the magnets. The listing calls them refrigerator magnets; Kyle calls them rare earth.
- Whether the magnets keep their pull after printing, and whether they stay in after a drop. Until then, prototypes stay
  with an adult nearby.
- Whether the magnets of two neighbouring slots disturb each other, or a shell in a pocket.

## Test plan

What to print or try, in which order, and what would make us change the design. A result that settles a line above
replaces it.

1. **Hinge.** The breech end of the barrels, with two stocks on a steel pin. Stock 1 closes with one to three magnets on
   each side, stock 2 with a printed spring that clicks open and shut, with or without magnets. Which opening is the
   most fun? Is the stock long enough? Is the hole of 3.0 or 3.1 mm the better one for the pin?
2. **Whole case.** Barrels, stock and both shells. Do shells stay in when it is opened upside down, and come free when
   it is shaken?
3. **Hand.** Theo carries it for a week.
4. **Drop.** From a table onto a hard floor, ten times. No magnet comes loose.
5. **PETG.** Print the whole case again in PETG and repeat steps 1, 2 and 4 before it is called final.
