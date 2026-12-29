# ESP32-S3 3.5-inch display case

A leaning desk case for the 3.5-inch ESP32-S3 touch display board (ES3C35P), with room for a speaker and a battery. Version 7, December 28, 2026.

**Status: not printed yet.** Print the fit test first, and measure the battery before printing the case. Have someone qualified check the design before you use it.

![The case from the front, back, underneath and above](preview.png)

## Files

| File | What it is |
|---|---|
| `fit_test_v7.3mf` | Three small test pieces for the board, battery and nut slots (about 16 g of PLA) |
| `display_case_v7.3mf` | The full case: seven parts (about 141 g of PLA) |
| `display_case_v7.step` | The assembled model, for other CAD programs |
| `source/` | The editable design (Partdown files from the claude.ai 3D Builds artifact) |

Both print files are laid out for an Ender 3 V3 SE. Print in PLA with supports off.

## Hardware

- Ten M3 × 8 mm and two M3 × 12 mm button-head screws. The 12 mm ones go only in the top of the back. In a board hole, one would come out through the front.
- Six M3 hex nuts, and a 2 mm hex key with a shaft at least 25 mm long
- Four 8 mm stick-on rubber feet
- 3 mm soft foam, two small cable ties and thin double-sided tape
- Speaker: 8 ohm, boxed, about 30 × 20 × 6 mm, with a 1.25 mm 2-pin plug
- Battery: protected 3.7 V 103450 LiPo pack, 2000 mAh, with a 1.25 mm 2-pin plug. It can be up to 53.5 × 35 × 11 mm including tape, with wires about 55 mm or longer.

## Battery warnings

- The board has no protection against reversed battery wires. Match + and − to the board's marks before plugging in, ideally with a multimeter.
- Never force the battery into the sleeve, splice its wires, or use one that is dented, punctured or puffy.
- There is no off switch. Before storing the case for weeks, charge it, then open it and unplug the battery.
- Keep the case out of hot cars and off sunny sills. PLA softens at about 55 °C.

The full assembly steps are in `source/build_it.tab.txt`.
