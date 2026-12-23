# Coaster Forge 3D (`coaster-maker/`)

> **Tags**: `roller-coaster`, `game`, `three.js`, `3d`, `conservation-of-energy`, `g-force`, `web-audio`, `webgl-fallback`, `mobile-responsive`, `engineering-challenges`, `firestore`, `leaderboard`
> **Last Updated**: 2026-12-23

## Purpose
Goal-driven 3D Roller Coaster Engineering Design Challenge & Sandbox (`coaster-maker/index.html`, linked from `games.html`) featuring a 6-Contract Engineering Campaign (900 pts / 18 ★ max), Free-Build Sandbox toggle, Firebase Google Sign-In + Firestore grading (`student_results/coaster_forge_3d/students/{emailPrefix}`), and a live Class Engineering Leaderboard (`coaster_forge_leaderboard/{emailPrefix}`).

## Architecture
- **12-Piece Modular 3D Track Compiler (`js/track.js`)**: Snaps level-entry/exit pieces (`liftSm +10 m`, `lift +19 m`, `dropSm −10 m`, `drop −18 m`, `hill +8 m`, `hillTall +14 m`, `loop 14.8 m`, `turnL`, `turnR`, `boost`, `trim`, `brake`; `flat` retained for legacy `CF1_` codes) from a `10 m` station (`y = 3.2 m`). Each piece carries a realistic budget `cost` (`$8k`–`$30k`), and `canAddPiece` enforces contract-banned pieces (`opts.banned`) and ground-clearance checks.
- **Physics & 6 Engineering Contracts (`js/physics.js`)**: Sub-stepped (`≤ 0.01 s`, `dt ≤ 0.05 s`) tangential gravity (`g = 10 m/s²`), normal G-force (`gN = uy + v²·curvUp / g`), safe envelope (`−1.5 G ≤ gN ≤ 5.8 G`), **Trim Brake** (`zone === 'trim'`, `−5.8 m/s²` down to `13.5 m/s` floor with removed KE logged into `eThermal`), **Brake Run derailment check** (exiting open track `> 5 m/s` without a Brake Run sets `phase = 'derailed'`), and `CONTRACTS` + `evaluateContract()` covering 6 progressive engineering contracts (`c1_staller`, `c2_gravity_loop`, `c3_airtime`, `c4_gforce_tamer`, `c5_rough_rails`, `c6_flagship`).
- **3D Park Scene & Audio (`js/scene3d.js`, `js/audio.js`)**: Vendored Three.js r160 theme park with spinning background Ferris wheel, Day/Sunset/Night lighting, 1–4 coupled cars with cheering 3D riders, color-coded track zone coils/fins (`lift` yellow, `boost` cyan, `trim` amber, `brake` red) + sparks, 4 camera modes (`orbit`, `pov`, `chase`, `side`), automatic 2D `<canvas>` fallback, and procedural Web Audio SFX.
- **Auth, Grading & Leaderboard (`js/auth.js`)**: Standard `@orangeusd.org` Google Sign-In gate + Guest mode (`?guest=1` supported), `assets/device-id.js`, roster lookup, auto-save to `student_results/coaster_forge_3d/students/{studentId}`, and schema-validated `coaster_forge_leaderboard/{studentId}` (`rank_key == engineering_points * 1000 + best_thrill`).
- **NGSS Alignment**: Interactive `HS-PS3-2`, `HS-ETS1-2`, and `HS-ETS1-3` popover badges via `../assets/partials.js`.

## Key Tuning Notes
- Entering the `14.8 m` teardrop loop (`R_bottom = 8.4 m`) after a single `Tall Lift (+19 m) → Steep Drop (−18 m)` reaches `~20.0 m/s` and pulls `5.72 G`, so `5.8 G` is the realistic safe upper ceiling while double-lift drops spike to `9.78 G` (Contract 4: 2 Trim Brakes tame `9.78 G → 5.20 G` cleanly).
- Contract Mode disables Presets and locks per-contract `friction`, `budget`, and `banned` pieces so students cannot bypass engineering trade-offs.

## Class and public builds (2026-12-23)
- `src.html` is now the source and `index.html` is built. Run `node scripts/inline-studio.js coaster-maker` after any change, and again with `--public ../physicshero` for physicshero.net.
- Class only: `js/auth.js`, `js/leaderboard.js`, the sign-in gate, the user chip and the NGSS badges. Public only: `js/save.public.js`, which keeps progress in the browser. Shared: `js/progress.js` adds up points and stars, and `auth.js` turns them into a grade.
- **Phones**: `.studio` uses `column-reverse`. With a fixed height it pushed the park and the contract off the top of the page, where they could not be scrolled to. At 960 px and below, its height is now automatic and it does not shrink.
- `tests/coasterMaker.test.js` holds a 3-star track for every contract. Do not show those answers in the game.
