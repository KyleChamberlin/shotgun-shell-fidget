# Prior art

What others have made, what we learned from it, and what we do differently. We take ideas and measurements, never
someone's model. `.agents/skills/prior-art/SKILL.md` says how to look.

| Design                                                                                                                 | Licence       | What works                                              | What we do differently                         |
| ---------------------------------------------------------------------------------------------------------------------- | ------------- | ------------------------------------------------------- | ---------------------------------------------- |
| [Shotgun Shell Box Keychain](https://thangs.com/designer/Jaatinen3D/3d-model/Shotgun%20Shell%20Box%20Keychain-1146646) | Not looked up | Small lidded case for toy shells; filament as hinge pin | Two shells, held by magnets                    |
| [Customizable Battery Case](https://cults3d.com/en/3d-model/home/customizable-battery-case-magnetic)                   | Not looked up | Cylinders close together, with enough showing to grip   | Magnets hold the shells, not only the case     |
| [Flick Box](https://www.printables.com/model/1080062-flick-box-fidget-storage-to-go-magnetic-edc)                      | Not looked up | The lid itself is the fidget; opens with one hand       | The shells are a second fidget                 |
| [Parametric Magnetic Hinged Box](https://www.printables.com/model/589736-parametric-magnetic-hinged-box)               | Not looked up | Hinged lid that magnets close; they take room inside    | Room for the magnets is planned from the start |

This comes from a concept study of 29 December 2026 that Kyle brought along. Its author could not open every page, and
we have not checked them again. It compares four lids: flip-top, slide-top, clamshell and swing-top.

## Break actions and clicks

Looked at on 31 December 2026, for the hinge and what holds it shut. Only the descriptions were read, no model was
opened.

- [How a shotgun works](https://www.shootinguk.co.uk/shooting/shotgun/how-a-shotgun-works): the barrels hook over a pin
  below them, and a closed gun puts little load on that pin. We put the pin below the bores too, and let the breech
  faces take the load.
- [Break-Action Toy Shotgun Kit](https://www.printables.com/model/1879341-break-action-toy-shotgun-kit-long-gun-sawn-off)
  and
  [Break Action Shotgun Keychain](https://makerworld.com/en/models/700968-break-action-shotgun-keychain-functional-blaster):
  toys with a top lever or a latch, printed pins or M3 screws, and loose springs. Licences not looked up. Ours has no
  lever or trigger, and opens by hand.
- [Slip joint](https://www.wilora.com.au/blogs/knife-knowledge/what-is-a-slip-joint-knife-and-why-it-still-matters): a
  spring presses on flats of a pocket knife's tang and snaps it open and shut. The second stock does this with a printed
  strip that bends along its layers.
- [Pin sizes for printed hinges](https://3dcalculators.com/blog/3d-printed-hinges): 0.15 to 0.25 mm of room on each side
  where a 3 mm pin turns.
- [Strain in printed snaps](https://loftsmith.com/guides/snap-fit-3d-printing): about 2% for PETG that bends often along
  its layers, and 0.5% across them. By calculation, our strip bends 1.8%. For PLA it says 1.2%.
