# Coaster Forge 3D (`coaster-maker/`)

> **Tags**: `roller-coaster`, `game`, `three.js`, `3d`, `conservation-of-energy`, `g-force`, `web-audio`, `webgl-fallback`, `mobile-responsive`
> **Last Updated**: 2026-12-07

## Purpose
Standalone free-build 3D roller coaster sandbox game (`coaster-maker/index.html`, linked from `games.html`) for open-ended physics fun, custom track design, Rider POV loop rides, and Engineering Challenges (`g = 10 m/s²`, no grading/Firestore writes).

## Architecture
- **Modular 3D Track Compiler (`js/track.js`)**: Snaps level-entry/exit pieces (`lift`, `drop`, `hill`, `loop`, `turnL`, `turnR`, `boost`, `brake`, `flat`) from a `10 m` station (`y = 3.2 m`). Uses an analytic clothoid/teardrop vertical loop (`R(θ) = R_avg + R_cos·cos θ`, net forward advance `π·R_cos`, smooth `3.2 m` lateral clearance, inward `U` orthogonalized to `T`) so Rider POV flips cleanly upside-down (`uy < -0.9`) with safe `≤ 5.6 G` pullouts. Includes 4 presets (`cyclone`, `hyper`, `double_loop`, `fix_me`) and `CF1_` base64 track code sharing.
- **Physics & Thrill Scoring (`js/physics.js`)**: Sub-stepped (`≤ 0.01 s`, `dt ≤ 0.05 s`) tangential gravity (`a = -g·ty`), normal G-force (`gN = uy + v²·curvUp / g`), zero-drag/zero-friction when `friction = 0`, chain lift (`7.5 m/s`), LSM boosts (capped at `20.8 m/s`), magnetic brake stops (`brake` stops cleanly -> `finished`), stall/rollback detection, 0–100 Thrill Score, and 4 Challenges (`loop_master`, `airtime_king`, `energy_purist`, `thrill_85`).
- **3D Park Scene & Audio (`js/scene3d.js`, `js/audio.js`)**: Vendored Three.js r160 theme park with spinning background Ferris wheel, Day/Sunset/Night lighting, 1–4 coupled cars with cheering 3D riders, 4 camera modes (`orbit`, `pov`, `chase`, `side`), automatic 2D `<canvas>` fallback, `ResizeObserver` `lastW`/`lastH` WebGL redraw guards, and procedural Web Audio SFX.
- **NGSS Alignment**: Interactive `HS-PS3-1` and `HS-PS3-2` popover badges via `../assets/partials.js`.
