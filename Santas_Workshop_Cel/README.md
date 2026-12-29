# Santa's Workshop: Cel-Shaded Edition

A copy of [Santa's Workshop: Siege of Krampus](../Santas_Workshop/README.md) (v1.4) drawn in the hard two-tone style from [`art-styles/cel-shading-3d`](../art-styles/cel-shading-3d/README.md). Maps, towers, enemies, prices and scoring are the same as the original. Both versions share one Top 10 board and one saved best score.

**Play:** https://rrmudry.github.io/Santas_Workshop_Cel/

## How the style works

| File | What it does |
|---|---|
| `src/scene/CelShading.js` | Replaces Three.js's lighting code for every lit material with one hard step between lit and shadow. Also holds the banded sky, banded haze and flat-decal helper. |
| `src/entities/RoundShapes.js` | Gives spheres, posts and cones more sides, because a hard shadow line shows every facet. Fast mode keeps the original counts. |
| `src/scene/WorldBuilder.js` | One key light, flat cobblestones, brighter trees, round snowflakes. |
| `src/game/Config.js` | Only `groundColor` differs: each map has its own snow tint. |

Settings to adjust are in `CEL` at the top of `CelShading.js`: shadow edge, shadow brightness, shadow tint and paint brightness.

New models pick up the style automatically if they use `MeshLambertMaterial` or `MeshStandardMaterial`. Glowing or flat effects can stay `MeshBasicMaterial`.

## Build

```bash
npm install
npm run build
```

The site serves `dist/`, so build and commit `dist/` after any change. Changes to the original game do not carry over by themselves.
