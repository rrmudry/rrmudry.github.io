# Illustrative / painterly shading ("TF2 style")

**Demo:** [index.html](index.html) (Three.js r160 from `assets/vendor/three.min.js`, no build step)
**Related:** [Cel shading](../cel-shading-3d/README.md) uses hard tone bands. This style uses soft, painted ones.

## Look in one sentence

3D models that look like a mid-century commercial illustration: soft, compressed shading that turns warm at the shadow edge, cool dark shadows that never go black, a bright rim of sky light on the edges, and saturated characters standing out from muted scenery.

## Background

This is the look Valve published for *Team Fortress 2*: **Mitchell, Francke & Eng, "Illustrative Rendering in Team Fortress 2", NPAR 2007**. It is free to read and is the primary source; read it before building this for real. The art direction drew on early-20th-century illustrators J. C. Leyendecker, Dean Cornwell and Norman Rockwell.

It is a technique, not a franchise look, so it's fine to use with our own models and palette. Don't copy TF2's characters, art or logo.

## Rules (what makes it read as this style)

1. **Soft but compressed light falloff.** The shading is smooth, but the lit side stays bright for longer and then drops off quickly, like a painter blocking in light and shadow.
2. **Warm terminator.** Colour gets *more* saturated and warmer just where light turns to shadow (think skin and cloth). This comes from a 1D "diffuse warp" ramp.
3. **Shadows are cool and lifted,** never black. An ambient term ("ambient cube": sky colour from above, bounce colour from below) fills them.
4. **Rim light defines silhouettes** instead of ink lines. It is strongest on upward-facing edges and coloured by the sky.
5. **Broad, soft specular,** stronger at grazing angles (Fresnel). Matte cloth gets almost none.
6. **Saturated hero objects, desaturated scenery.** Characters and key props pop; the world sits back.
7. **Value gradient.** Objects get slightly darker toward the ground and lighter toward the top (head and chest on characters), drawing the eye upward.
8. **Simple, bold forms and silhouettes.** Exaggerated proportions and clear shapes do much of the work.

## Avoid

- **Rim and grazing specular on big flat floors.** They light up the horizon. The demo turns them off per material (`rim = 0` for ground and road).
- **Detailed textures.** The original paints only large, simple colour areas, with gradients rather than noise.
- **Pure black shadows, or plain grey ambient.** They flatten the warm and cool contrast.
- **Hard bands.** That's cel shading; here the warp ramp is a smooth curve.

## How to build it (Three.js)

The fill shader in the demo follows the paper's terms in simplified form:

```
hl      = dot(N, L) * 0.5 + 0.5                 // half-Lambert
diffuse = ambient(N) * 0.35 + lightColour * warp(hl)
ambient(n) = mix(groundBounce, sky, n.y * 0.5 + 0.5)   // 2-colour "ambient cube"
spec    = phong(R·V, exponent by gloss) * fresnel
rim     = sky * pow(1 - N·V, 4) * max(N.y + 0.3, 0)    // favours upward-facing edges
colour  = albedo * diffuse + spec + rim
colour *= valueGradient(worldY)
```

- **`warp(x)`** is the key to the look. Here it is built in code: cool dark → warm, saturated mid → white. For more control, paint it as a 256×1 ramp texture and sample it instead. Then art can tune it without touching code.
- **Outlines are optional.** The demo still has the ink pass from the other styles (line width 0 by default). A thin, dark-tinted line at 1 px can help on busy backgrounds.
- **Per-material settings:** `gloss` (spec strength and tightness) and `rim` (rim and grazing spec amount, also turns the value gradient on).

## Tuning (the demo exposes these)

| Setting | Start at | Notes |
|---|---|---|
| Warp ramp | dark `(0.28, 0.26, 0.40)`, warm boost `(1.25, 0.85, 0.72)` | Toggle off to compare with plain half-Lambert |
| Ambient | sky `(0.62, 0.70, 0.82)`, bounce `(0.42, 0.36, 0.30)` | Shadows are lifted by this |
| Rim | `pow(1 − N·V, 4)`, × 0.9 | 0 on floors, about 0.35 on roofs/large flat surfaces |
| Spec | exponent 8 (matte) to 48 (glossy) | Matte strength about 0.04 |
| Value gradient | 0.72 at ground → 1.0 at 2.6 m | Scale to your character height |
| Background | flat light grey-blue `#c9ced2` | Like a concept-art sheet |

## Off-the-shelf options

- **Toon Shader Suite** by heyheythere ([itch.io](https://heyheythere.itch.io/toon-shader-suite)), for Godot/Unreal. Its "Soft" and "Storybook" presets have ramp textures, rim with colour and width, and a warm band at the shadow edge. That makes it close to this style, though it isn't marketed as such. Try the free sample.
- **Three.js `MeshToonMaterial` with a smooth `gradientMap`** (`LinearFilter`, about 8 px ramp painted cool → warm → white). This gives the warp idea quickly, but not the rim or the ambient cube.
- **Source engine / Source 2** have this model built in. Not useful for web projects.

## References to look at

- The NPAR 2007 paper above, especially its figures that break the shading into terms.
- J. C. Leyendecker's illustrations: bold value structure, warm terminators, rim light.
- *Team Fortress 2* concept art and character sheets, for the art direction only.
- Pixar-adjacent "stylised PBR" games (*Overwatch*, *Fortnite*) as modern relatives.

## Notes for this site

- Good for studios with a "hero object" (a cart, a rocket, a ball) in a quieter scene. The saturation contrast tells students where to look.
- The demo uses the same render pipeline as cel shading and ligne claire, so switching a studio between them means swapping one fill shader.
