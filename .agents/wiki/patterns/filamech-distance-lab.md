# Filamech Distance & Displacement Lab (`filamech-distance-lab/`)

> **Tags**: `distance`, `displacement`, `kinematics`, `three.js`, `filamech`, `glb`, `kit-manual-page`, `edge-tts`, `voice`, `build-phase`
> **Last Updated**: 2027-01-01

## Status
Built and redesigned in the **Kit Manual Page** aesthetic with `edge-tts` neural voice (`Andrew`/`Ava`/`Off`), fixed kit robot switcher, concise introductory **Distance → Displacement** sequence, flat CAD vectors & CAD extension-line measuring tool, and self-contained `./glb/` models. Published to **both** `rrmudry.github.io/filamech-distance-lab/` (class) and `physicshero.net/filamech-distance-lab/` (public, sanitized). Verified locally (0 console/page errors, all 5 robots cycle cleanly, 10/10 Jest tests passing, 56/56 MP3 clips generated). **In testing — NOT assigned and NOT linked in `assets/lessons-data.js`.** Live student-token verification (`npm run verify`) has **not** been run and must pass from `ryan-school` before assigning.

## Visual Style (Kit Manual Page)
- Matches `art-styles/kit-manual-page/` and the Filamech `printmytoy.app` page: warm bone paper (`#e9e6db` / `#f3f2ec`) with subtle CSS fold creases and SVG `feTurbulence` grain, near-black green-tinted ink (`#1f221e`), safety orange-red (`#ee4b2a`) for logo stripe, primary pressable CTAs (ink text on orange with `inset 0 -4px 0` edge), and **Displacement arrow**, drafting blueprint blue (`#145da0`) strictly for **Distance path**, technical green (`#1c7c54`) for `0m START`.
- Dark Mode drafting-paper variant (`#161816` / `#1f221f` / `#ff6442` / `#4eb3ff`) synced with `<meta name="color-scheme">`, plus `<html>` root font scaling (`normal`/`large`/`huge`).
- Level italic `Kanit` 900 `FILAMECH LAB` lockup + `Bricolage Grotesque` headings + `Manrope` body + `JetBrains Mono` labels, `1.5px` ink rules, `3px` corners, dotted `dl.specs` rows, and hazard stripe stamp (`FM–01`).
- Three.js renderer is **opaque (`alpha: false`)** over a **horizontal 3D folded-paper tabletop plane** (`drawPaperTable`, subtle 3-panel perspective fold creases, baked fiber grain, faint drafting mat sub-grid, matching horizon fog) with flat unlit CAD drafting vectors (`renderOrder: 1–7` over `floor1d`/`floor2d` at `-1` with `depthWrite: false`).
- **Chromebook GPU optimizations**: auto-detects `CrOS` or `hardwareConcurrency <= 4` to swap the real-time shadow pass for a soft radial contact shadow disc, cap `dpr` at `1.25` (`2.5` on desktop), disable MSAA, and reduce floor texture caps (`2048`/`1024`). Reuses unit trail geometries (zero mid-walk allocation), keeps desktop shadows at `1024×1024` `PCFShadowMap`, skips 3D rendering while hidden or covered by the Mastery Check SVG, and throttles idle scenes to `~20 fps`.
- **Units in speech & UI**: every spoken quantity in `voice-scripts.json` explicitly says `"meters"`, and table cells/slider readouts use clean non-breaking spaces before `m`.

## Robot Switcher Fix
- Root cause: `scene.js` reused the boot `onBootProgress` callback inside `loadBot()`, calling `$('load').textContent` after `#load` was removed from the DOM on boot, throwing `Cannot set properties of null` and leaving the selector disabled.
- Fix: `loadBot(name, progressCb)` only invokes `progressCb` passed on that specific call; `src.html` guards `if (el)` and re-enables the `[ ← ] [ → ]` kit buttons inside `finally`.

## Introductory Lesson Flow (6 Parts, 10 Points)
- **Step 0 — Teach: Distance (Blue Path only, 1.0 pt)**: Orange displacement arrow and legend pill are hidden.
  - 0A: Slide to `5 m East`, press Walk, count total blue distance (`5 m`).
  - 0B: Watch `4 m East, then 2 m West`, enter total distance (`6 m` — turns still add!).
- **Step 1 — Teach: Displacement (Orange Arrow, 1.5 pt)**:
  - Ungraded prediction slider on `6 m E, 2 m W`, then watch blue `8 m` vs orange `+4 m East`.
  - 2 contrast reads: Boomerang (`0 m` displacement) and Overshoot (`West (−)` displacement).
- **Step 2 — Compare & Build (1.0 pt)**: Dotted spec card + Build A (`d ≥ 6, Δx = 0`) and Build B (`d ≥ 6, d = |Δx|`).
- **Step 3 — 2D Compass Grid (1.5 pt)**: 3 walks (right triangle `a² + b² = c²`, U-path, closed rectangle).
- **Step 4 — Mission Dispatch (1.0 pt)**: 3-in-a-row hitting target distance and orange target beacon.
- **Step 5 — Mastery Check (4.0 pt)**: 5 concise Kit-Manual SVG questions (`odometer`, `net_arrow`, `loop_zero`, `diag_2d`, `rank_disp`).

## CAD Extension-Line Measuring Tool & Differentiation (Periods 1–6 vs. Period 0 Honors)
- **Standard (`Periods 1–6`, guest, public)**:
  - No Pythagorean theorem required anywhere. During Part 4 (2D Compass Grid) `'read'` phase, a flat **CAD Extension-Line Dimension Tool** (`scene.js`, both 3D raycast-dragged and 2D Canvas fallback) anchors at `START (0, 0)` with a draggable safety-orange-red crosshair at the robot end. Perpendicular hairline ink witness/extension lines automatically project outward onto the **clear side** away from the blue L-path (`pickClearNormal`), with a slim double-headed dimension line, `1 m` scale ticks, and an always-upright monospace readout plaque (redrawn only when the rounded `0.1 m` text changes) — never covered by the robot. Includes a `Reset measure` button.
  - Mastery Check Q4 (`diag_2d`) displays matching hairline CAD extension lines with an offset graduated `0–5` / `0–10` meter scale (`q.ruler === true`) so students still read the scale directly.
- **Honors (`Period 0` from `roster/{id}.class_period`)**:
  - CAD measure stays hidden; Part 4 and Mastery Check Q4 prompt `a² + b² = c²` (`q.ruler === false`).
- Periods 1–6 never see the word `"Honors"` or any tier selector. Teacher preview (`?preview` or signed-in teacher) shows a `View as` dropdown (`Standard` / `Honors`) next to `Jump…`.

## Neural Voice (`edge-tts`)
- `voice.js` copied from `truck-stop-lab/voice.js` (`Andrew` default, `Ava`, `Off` selector in `#nav`, silent during walks/look-back, `🔊 Replay` falls back to `speechSynthesis`).
- 28 short prompts per voice (`56` MP3s total, including `s3_read_h` / `q_diag_2d_h` for Honors) generated from `filamech-distance-lab/audio/voice-scripts.json` via `python3 scripts/generate-lab-voice.py filamech-distance-lab`.
- Source page: `filamech-distance-lab/src.html` → `node scripts/inline-studio.js filamech-distance-lab` (inlines 5 files: `device-id.js`, `physics.js`, `check.js`, `voice.js`, `auth.js`).
- Public build (`physicshero.net/filamech-distance-lab/`): `node scripts/inline-studio.js filamech-distance-lab --public ../physicshero` (self-contained `./glb/`, `scene.js`, `motion.js`, `favicon.svg`, `vendor/`, `audio/voice/`, `thumbnail.webp`).
- PhysicsHero card thumbnail (`../physicshero/filamech-distance-lab/thumbnail.webp`): dedicated `1280 × 720` close-up 3D hero render of the Maintenance Filamech in mid-stride beside the green start flag, royal-blue L-shaped distance path (`7 m`), and safety-orange-red diagonal displacement arrow (`5 m`), paired with a large italic `Kanit` 900 `FILAMECH LAB` display title and speed bar — zero sidebar/app UI chrome.
