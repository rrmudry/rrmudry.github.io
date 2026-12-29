# DIY dual laser photogate

A printed housing for the [DIY photogate](../../DIY_Photogate/): a small bridge that stands over Hot Wheels track, with two laser gates 100 mm apart to match the web app's default. Marbles roll through it too. Turned upside down, with the track cradle taken out, it can time a pendulum. December 29, 2026.

**Status: not printed or tested yet.** Measure your parts first. Have someone qualified check the finished gate before anyone uses it.

![The photogate from the front, underneath and above](preview.png)

## Files

| File | What it is |
|---|---|
| `photogate-plate-1.3mf`, `photogate-plate-2.3mf` | All 12 printed parts, about 206 g of PLA |
| `photogate.step` | The assembled model, for other CAD programs |
| `source/` | The editable design (Partdown files from the claude.ai 3D Builds artifact) |

The plates are laid out for an Ender 3 V3 SE. Print with supports off. The frame prints upside down, with its deck on the bed.

## Hardware

- M3 button-head screws: six 8 mm, two 10 mm, four 12 mm and eight 16 mm, plus 20 M3 hex nuts
- Seeed Studio XIAO ESP32-C3
- Two TEPT4400 phototransistors and two 10 kΩ resistors
- Two bare 6 mm red laser modules, about 10.5 mm long, **class 2, 1 mW or less**
- A round USB-C data cable, 3.5 to 4.5 mm thick, with a straight plug and sleeve up to 34 mm long together. It stays built in, so nobody plugs into the board itself
- A small cable tie, 2.5 mm wide, perfboard cut to 36 × 27 mm, and thin wire

## Measure before printing

These sizes are guesses: the laser diameter, the track width (41.5 mm), the XIAO's thickness and USB socket, and the cable's plug (12.4 × 7 mm). Print one laser swivel first and try a laser in it.

## Warnings

- **Sensor leads:** on the TEPT4400, the short lead is the collector and goes to 3.3 V. The long lead is the emitter and goes to the signal pin and resistor. This follows Vishay's datasheet. The wiring section of the DIY_Photogate README has them the other way round.
- **Firmware:** load it before wiring the sensors, since a dark sensor on D0 can block uploads.
- **Lasers:** never look along a beam. Aim with the back panel on and the gate right way up. A loose clamp may let a laser tilt 9 to 11°, and past about 8° the beam can miss the far wall.

The full assembly steps are in `source/build_it.tab.txt`.
