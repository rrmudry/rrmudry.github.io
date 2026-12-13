# Art style references

Art styles to consider for future studios, games and simulations. Each style has its own folder with:

- `README.md`: what the style is, the rules that make it read as that style, how to build it, and references.
- `index.html`: a small working demo you can open in a browser and tune.

| Style | Medium | Demo |
|---|---|---|
| [Cel shading (3D shader)](cel-shading-3d/README.md) ★ favourite (hard two-tone) | Three.js, material + post-process | [demo](cel-shading-3d/index.html) |
| [Illustrative / painterly, TF2-style (3D shader)](illustrative-3d/README.md) ★ | Three.js, material | [demo](illustrative-3d/index.html) |
| [Ligne claire (3D shader)](ligne-claire-3d/README.md) | Three.js, post-process | [demo](ligne-claire-3d/index.html) |

## Demo scenes

Every demo has a **Scene** menu with two options:
- **Mech:** a detailed walker built from primitives in [`shared/mech.js`](shared/mech.js). It has a chamfered hull, fuel tanks, pistons, hoses and toes, and it shows off hard edges and curved terminators.
- **Town:** a house, trees and a car.

To use the mech in a new style demo, load `../shared/mech.js` and call `buildMech(THREE, { hull, accent, dark, metal, glass })` with that style's materials.

## Adding a style

1. Copy an existing folder and rename it in kebab-case (`watercolour-3d`, `risograph-2d`).
2. Fill in the same sections: **Look in one sentence**, **Rules**, **Avoid**, **How to build it**, **Tuning**, **Off-the-shelf options**, **References**.
3. Add a row to the table above.
