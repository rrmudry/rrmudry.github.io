# Ligne claire: 3D shader

**Demo:** [index.html](index.html) (Three.js r160 from `assets/vendor/three.min.js`, no build step)

## Look in one sentence

Flat, clean colour fields held together by one uniform black ink line, with almost no shading, the way a Franco-Belgian comic panel looks.

## Background

"Ligne claire" ("clear line") is the style of Hergé and the Brussels school of comics (Edgar P. Jacobs, Bob de Moor). The Dutch cartoonist Joost Swarte named it in 1977. Later artists such as Yves Chaland, Ted Benoit and Floor de Goede kept it going. Moebius is a close cousin: similar clean lines, with more hatching.

The style is useful for teaching visuals because it is very legible. Every object has a clear outline, colours stay flat, and nothing competes with the information.

## Rules (what makes it read as ligne claire)

1. **One line weight everywhere.** Silhouettes, creases and the edges between materials all use the same thickness. It does not get thinner with distance or swell at corners. This rule matters most; on its own it separates ligne claire from generic "toon".
2. **Lines are near-black** (`#1b1b1b`, not pure `#000`). Sometimes distant background lines are a dark tint of the local colour.
3. **Flat colour fills.** At most one shadow tone per colour, about 15–20% darker. Many panels use no shadow tone at all.
4. **No hatching, gradients, specular highlights, rim light, bloom or ambient occlusion.**
5. **Bright, slightly warm, mid-saturation palette** on a light, plain sky (pale blue or cream). Uses primaries and earth tones, not neon.
6. **Simple characters over detailed, realistic settings.** In 3D, make props and buildings geometrically accurate, and keep characters as simple shapes.
7. **Shadows, if used, are flat shapes** with an outline or a solid tint. They never have soft edges.

## Avoid

- **Inverted-hull outlines on their own.** The hull is offset in world space, so lines get thinner with distance and thicker up close. That breaks rule 1. Only use it if you scale the offset by view depth.
- **`MeshToonMaterial` with its default gradient.** Its bands look anime/cel, not ligne claire.
- **Crease lines on round or many-faceted meshes.** A low-poly sphere comes out covered in lines. Use smooth normals on round objects so only real edges get inked.
- **Tone mapping and sRGB conversion that shift the palette.** The demo turns colour management off, so hex colours appear exactly as written.

## How to build it (Three.js)

Two render passes and one full-screen composite:

| Pass | Writes | Purpose |
|---|---|---|
| 1. Colour | flat fill colour per pixel | the fills |
| 2. G-buffer | view-space normal (RGB) + object ID (A), plus a depth texture | where the lines go |
| 3. Composite | colour × (1 − ink) | draws the lines |

The composite shader finds an edge where any of these change between neighbouring pixels:

- **Object ID changes**: silhouettes and material boundaries (a window on a wall, a road on the ground). This is the most robust signal.
- **Normal changes** by more than about 40°: creases (box edges, roof ridges).
- **Linear depth jumps** relative to distance: an object overlapping another part of itself. The threshold is divided by the surface's facing (`normal.z`) so a ground plane seen at a shallow angle does not fill with false lines.

The neighbours are sampled at **± half the line width in pixels**, so the line width stays constant on screen at any distance (rule 1). The edge strength is a smoothstep, not a hard step, which gives slightly soft, anti-aliased lines.

The fill material is a tiny custom shader: base colour, plus an optional single hard step to a shadow tone when `dot(normal, light) < 0`.

Give every material its own object ID, not just every mesh. That way the edge between two colours on one model still gets a line, as in a comic.

## Tuning (the demo exposes these)

| Setting | Start at | Notes |
|---|---|---|
| Line width | 2 px at 1080p | Scale with `devicePixelRatio` |
| Crease angle | 0.25 (1 − cos ≈ 40°) | Lower draws more interior lines |
| Depth threshold | 0.04 (relative) | Raise if the ground plane gets false lines |
| Shadow tone | 0.82 × base | Or off |
| Ink colour | `#1b1b1b` | |
| Sky | `#cfe6ee` | |

## Suggested palette

| Role | Hex |
|---|---|
| Ink | `#1b1b1b` |
| Sky | `#cfe6ee` |
| Ground | `#c8d49a` |
| Road | `#b9b4a8` |
| Wall cream | `#f1e4c3` |
| Roof red | `#d4472c` |
| Blue accent | `#2f6db3` |
| Foliage | `#5e9f4b` |
| Trunk | `#8a5a35` |
| Car yellow | `#f2c230` |

## Off-the-shelf options

- **Toon Shader Suite** by heyheythere ([itch.io](https://heyheythere.itch.io/toon-shader-suite)). Runs in **Godot 4.3–4.7** and **Unreal 5.0–5.8**, not Three.js or the web. $10.99, often on sale, with a free sample (cel shading, outlines, ink edges and the island demo). Licensed for unlimited commercial and non-commercial games, no attribution needed, no reselling the shaders. It has screen-constant ink outlines plus depth-based ink edges, 1–8 cel bands, and 16 presets ("Comic", "Graphic Novel", "Poster" and others).
  - **To get ligne claire from it:** use 1 band or flat shade, turn rim light and highlights off, and turn off line wobble/breaks. Note that it inks outer contours **heavier** than creases. Ligne claire wants them equal, so set both widths the same if it allows.
  - The page does not mention ligne claire, and its edge method beyond "from the depth buffer" is not stated. Try the free sample before buying.
- **Three.js `OutlinePass` / `OutlineEffect`** (from the examples folder). `OutlineEffect` is an inverted hull, so the line width varies with distance. `OutlinePass` is for selection glow. Neither is a good fit; the demo's custom pass is.

## References to look at

- Hergé's albums; Edgar P. Jacobs; Joost Swarte; Yves Chaland. Study the line weight and how sparse the shading is.
- *Sable* (Shedworks, 2021). A Moebius-inspired 3D game with clean outlines and flat colour, and the closest well-known 3D example.
- Roystan's "Toon Shader" and "Outline Shader" tutorials (Unity). They explain depth/normal edge detection clearly, and the ideas carry over to Three.js.

## Notes for this site

- Students' Chromebooks handle two passes at 1× pixel ratio easily. Cap `devicePixelRatio` at 2.
- The browser pane has no WebGL, so verify demos with puppeteer (see `scratch/`).
- This style suits diagram-like 3D studios (labs, coasters, ramps), where clear edges help students read the scene.
