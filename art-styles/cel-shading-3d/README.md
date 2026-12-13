# Cel shading: 3D shader

**Demo:** [index.html](index.html) (Three.js r160 from `assets/vendor/three.min.js`, no build step)
**Related:** [Ligne claire](../ligne-claire-3d/README.md) is a strict kind of cel shading: one line weight and almost no tones.

## Look in one sentence

3D models lit like a cartoon: light falls off in a few hard-edged tone bands instead of a smooth gradient, usually with an ink outline.

## Preferred look: hard two-tone (the demo's default preset)

Reference: a ZBrush before/after of a mech sculpt. Smooth, gradual Lambert shading on the left becomes **one hard step** on the right. That was done by turning the Diffuse curve into a single vertical step.

- **Exactly two tones:** lit and shadow, with no mid-tone.
- **Razor-sharp terminator** (step softness 0). The hard edge between light and shadow is what makes the forms read as crisp and machined.
- **The shadow edge sits a bit past the halfway point** (threshold about 0.55), so slightly more of each form falls into shadow. This gives bold, graphic shapes.
- **Shadow value about 0.55 of the lit colour,** neutral (no tint), so the base colour still reads in shadow.
- **No outlines and no highlight needed.** The hard terminator alone gives sharp edges.
- **Use a side key light** so about half of each form is in shadow. With a front light everything is lit and the effect disappears.

Pick **"Classic 3-tone + ink"** in the demo to compare it with the softer anime/game variant.

## Rules (what makes it read as cel shading)

1. **2–3 tones per colour**: lit, shadow, and sometimes a deep shadow. Four or more starts to look like smooth shading again.
2. **Hard band edges.** A tiny bit of softness (a few pixels) hides aliasing. A lot of softness is a "soft toon" look, which is a choice, not a mistake.
3. **Shadow tones are tinted, not grey.** Shift them toward blue-violet (or warm for sunset scenes). Plain darkening looks muddy.
4. **Outlines on silhouettes.** Crease lines are optional; many cel styles keep only the outer contour.
5. **Highlights are a single hard spot,** and only on shiny materials (glass, paint, metal). Matte things get none.
6. **Rim light is optional.** It suits anime-style characters and is usually wrong for scenery.
7. **Flat colours and simple textures.** Painted detail fights the bands.

## Avoid

- **Faceted low-poly meshes with smooth-looking bands.** Every facet gets its own tone, which looks noisy. Use smooth normals on round objects.
- **Too many lights.** Each light adds its own bands. Use one key light and keep everything else flat ambient.
- **Plain Lambert shading in the dark tone.** Back faces go almost black. Use half-Lambert (`dot(N,L) * 0.5 + 0.5`) so the shadow side stays readable.

## How it maps to ZBrush (Maxon's NPR "Cell Shading" guide)

[ZBrush guide](https://help.maxon.net/zbr/en-us/Content/html/user-guide/materials-lights-rendering/rendering/npr/cell-shading/cell-shading.html). ZBrush builds the look in the material, not as a filter:

| ZBrush step | What it does | In this demo |
|---|---|---|
| Diffuse Curve turned into a stair-step | Each step is one tone band; more steps add more tones | `steps()` in the fill shader; **Tones** slider |
| Slanting the vertical steps | Softens the edges between bands | **Step softness** slider |
| Specular Curve stair-stepped | Hard-edged highlight | **Highlight** (one hard step, shiny materials only) |
| Focal Shift / Strength in the curve | Contrast inside each step | Shadow-tone multiplier in the shader |
| Mixer › Outline slider + Cavity colour | Adds an outline and sets its colour | Post-process ink pass; **Line width**, ink colour |
| Shadows set to Flat, then BPR render | Cast shadows as flat shapes | Not in the demo yet (see below) |

The guide says MatCap materials do not work for this and suggests starting from SkinShade4.

## How to build it (Three.js)

The demo reuses the ligne claire pipeline. It has three parts:

1. **Fill material** (custom `ShaderMaterial`):
   - `ndl = dot(N, L) * 0.5 + 0.5`
   - `lv = steps(ndl, tones, softness)`: floor into bands, with a `smoothstep` at each band edge to slant the step.
   - `colour = mix(shadowTint * base, base, lv)`
   - Hard specular: `step(threshold, dot(N, H))`, only on materials marked glossy.
   - Optional hard rim: `step(0.72, 1 - dot(N, V))` on the lit side.
2. **G-buffer pass**: normals, object ID and depth.
3. **Composite**: an outline drawn where the ID or depth changes, at a constant pixel width. Crease lines are off by default for cel shading.

**Quick option:** `THREE.MeshToonMaterial` with a 3-pixel `gradientMap` (`DataTexture`, `NearestFilter`) gets 80% of the look in one line. It uses Three's lights and shadow maps, so you get cast shadows for free. You can't easily tint the shadows or slant the steps.

**Flat cast shadows (next step):** use `MeshToonMaterial`, or add Three's `<shadowmap_pars_fragment>` chunks to the fill shader and run the shadow term through the same `step()`. Then cast shadows land exactly on the shadow tone. Set `renderer.shadowMap.type = THREE.BasicShadowMap` for hard edges.

## Tuning (the demo exposes these)

| Setting | Hard two-tone (preferred) | Classic 3-tone + ink | Notes |
|---|---|---|---|
| Tones | 2 | 3 | |
| Shadow edge | 0.55 | 0.5 | Half-Lambert value where shadow starts; higher = more shadow |
| Shadow value | 0.55 | 0.55 | Shadow brightness as a fraction of the lit colour |
| Step softness | 0 | 0.04 | 0 = razor edge, 0.3+ = soft toon |
| Cool shadows | off | on | On tints shadows × (0.91, 1.0, 1.42) |
| Highlight | off | on, glossy materials only | |
| Rim | off | off | Turn on for anime characters |
| Line width | 0 | 2 px | Silhouettes only |
| Key light | from the side | any | |

## Off-the-shelf options

- **Toon Shader Suite** by heyheythere ([itch.io](https://heyheythere.itch.io/toon-shader-suite)), for **Godot 4.3–4.7** and **Unreal 5.0–5.8** (not web/Three.js). $10.99 with a free sample. Unlimited commercial use and no attribution, but you can't resell the shaders.
  - Cel features: 1–8 hard bands per light, adjustable band softness or a ramp texture (6 included), and a tinted shade colour. It also has a warm band at the shadow edge, rim light with its own colour and width, and a highlight with a soft halo. Outlines stay the same width on screen, and depth-based ink edges inked heavier on outer contours. There are 16 presets ("Anime", "Cartoon", "Soft", "Comic"…).
  - `Toon.convert(level)` converts a whole level's standard materials at once.
  - It's the fastest route if a future project is in Godot.
- **ZBrush NPR** (see above) for stills and turntables of sculpts, not real-time apps.
- **`MeshToonMaterial`** in Three.js (see above).

## References to look at

- *The Legend of Zelda: The Wind Waker*, *Jet Set Radio*, *Borderlands* (heavy ink lines), *Hi-Fi Rush*, *Genshin Impact* (anime cel with rim light).
- Roystan's Unity "Toon Shader" tutorial clearly walks through bands, specular and rim one step at a time. The maths carries straight over to GLSL.

## Notes for this site

- Fits physics studios well: the tone bands make lighting direction and surface shape easy to read.
- Cap `devicePixelRatio` at 2. The browser pane has no WebGL, so verify with puppeteer.
