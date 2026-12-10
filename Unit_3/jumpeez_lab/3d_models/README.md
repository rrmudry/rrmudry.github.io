# Jumpeez Lab — 3D-Printable Mystery Mass Toppers

Fourteen watertight, support-free `.stl` toppers designed for the **Jumpeez Pop-Up Energy Challenge** Mystery Popper Showdown. Each topper is radially balanced around the center axis (so Jumpeez launch straight up without wobbling) and has an exact **3.0 mm diameter cylindrical through-hole** for an unused aluminum pop rivet.

## Included Models

| File | Shape | Footprint × Height (mm) | Hub Thickness (mm) | Volume (cm³) | Est. Mass @ 100% PLA | Est. Mass @ 20% PLA* |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `01_mini_star_3g.stl` | 5-Point Mini Star | 26.4 × 27.8 × 8.8 | 8.8 | 2.64 | ~3.3 g | ~1.8 g |
| `02_hex_nut_6g.stl` | Chunky Hex Nut | 27.4 × 23.7 × 10.8 | 10.8 | 5.14 | ~6.4 g | ~3.5 g |
| `03_royal_crown_9g.stl` | 6-Point Royal Crown | 29.6 × 29.6 × 16.3 | 9.5 | 7.06 | ~8.8 g | ~4.8 g |
| `04_ufo_saucer_12g.stl` | UFO Saucer | 36.0 × 36.0 × 14.6 | 14.6 | 9.07 | ~11.2 g | ~6.2 g |
| `05_cog_gear_16g.stl` | 8-Tooth Gear | 35.8 × 35.8 × 15.4 | 15.4 | 12.07 | ~15.0 g | ~8.2 g |
| `06_stepped_pyramid_20g.stl` | 3-Tier Stepped Pyramid | 36.0 × 36.0 × 16.2 | 16.2 | 14.82 | ~18.4 g | ~10.1 g |
| `07_ninja_shuriken_4g.stl` | 4-Blade Ninja Shuriken | 32.4 × 32.4 × 8.4 | 8.4 | 2.73 | ~3.4 g | ~1.9 g |
| `08_lucky_clover_5g.stl` | 4-Leaf Lucky Clover | 27.4 × 27.4 × 8.4 | 8.4 | 3.27 | ~4.1 g | ~2.2 g |
| `09_lotus_flower_7g.stl` | 6-Petal Lotus Flower | 33.6 × 29.8 × 14.4 | 8.6 | 5.39 | ~6.7 g | ~3.7 g |
| `10_volcano_crater_10g.stl` | Ridged Volcano Crater | 38.5 × 38.5 × 15.1 | 9.4 | 8.09 | ~10.0 g | ~5.5 g |
| `11_top_hat_11g.stl` | Gentleman's Top Hat | 35.0 × 35.0 × 16.0 | 14.8 | 8.21 | ~10.2 g | ~5.6 g |
| `12_twisted_vortex_13g.stl` | Helical 6-Fin Vortex | 39.8 × 39.8 × 15.2 | 15.2 | 10.76 | ~13.3 g | ~7.3 g |
| `13_cut_diamond_15g.stl` | 12-Facet Cut Diamond | 38.0 × 38.0 × 15.4 | 15.4 | 12.23 | ~15.2 g | ~8.3 g |
| `14_castle_rook_17g.stl` | Medieval Castle Rook | 38.4 × 38.4 × 16.6 | 12.6 | 12.68 | ~15.7 g | ~8.6 g |

*\*Actual printed mass varies by filament brand, wall count, and infill. Weigh each finished topper on a digital balance before class to record your exact classroom values.*

## Recommended Slicer Settings (FDM / PLA)

- **Orientation:** Flat on the build plate (default orientation in all STLs).
- **Supports:** **None** (every overhang is ≤ 40°).
- **Infill:** **100% (solid)** recommended so the toppers span ~3 g to ~18.5 g and match the 0–4 washer calibration range cleanly. (If you want lighter toppers, drop infill to 15–25%.)
- **Layer height:** 0.20 mm (0.4 mm nozzle).
- **Color tip:** Printing each shape in a different filament color makes Mystery Popper identification effortless during the showdown.

## Adjusting Hole Fit

FDM printers typically shrink small vertical holes by ~0.1–0.3 mm, which gives a snug friction fit on a 3 mm pop rivet. If your printer runs too tight (or too loose), edit `HOLE_DIAMETER_MM` at the top of `generate_jumpeez_models.py` (for example, `3.2` or `3.3`) and re-run:

```bash
python generate_jumpeez_models.py
```
