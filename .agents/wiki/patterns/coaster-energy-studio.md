# Roller Coaster Energy Lab (Unit 3 Day 12)

> **Tags**: `conservation-of-energy`, `roller-coaster`, `three.js`, `3d`, `webgl-fallback`, `friction`, `thermal-energy`, `differentiation`, `desmos`, `firestore`, `monitor`, `inline-build`
> **Last Updated**: 2026-12-23

## Purpose
Bridges Unit 3 Day 11 (`KE Crash Lab`) into Day 14 (`Jumpeez Pop-Up Energy Challenge`) with an interactive 3D Three.js theme-park roller coaster simulation (`Unit_3/coaster_energy_studio/`).

## Architecture
- **Source & Inline Bundle**: `Unit_3/coaster_energy_studio/src.html` builds `Unit_3/coaster_energy_studio/index.html` via `node scripts/inline-studio.js Unit_3/coaster_energy_studio`.
- **3D Engine (`js/scene3d.js`)**: Vendored `assets/vendor/three.min.js` r160 with dual tubular rails, truss support columns, illuminated A/B/C/D station portals, 2-car train, friction sparks, energy-driven stall/rollback physics, and 3 cameras (`park`, `pov`, `side`), plus automatic 2D `<canvas>` WebGL fallback.
- **HUD & Diagrams (`js/scene.js`)**: Transparent SVG telemetry + live `PE<sub>g</sub>`, `KE`, `E<sub>thermal</sub>`, and `E<sub>total</sub>` bar chart overlay, plus per-question Mastery Check SVGs.
- **Differentiation (`js/lesson.js`, `js/questions.js`)**: 5 parts (Observe, 4-Station Energy Ledger, Hills & Friction, Mass & Speed, 5-question Mastery Check). P0 Honors includes bottom/mid-hill speed derivations via `v = √(2·g·h)`; P1–3 Conceptual adds step-level scaffolds with zero tier labels.
- **NGSS Inline Guard**: `js/ngss-data.js` defines `window.NGSS_STANDARDS_DATA` before `ngss-helper.js` executes so `ngss-explorer/standards-data.js` is never double-injected (`const NGSS_STANDARDS_DATA` collision).
- **Teacher Monitor**: `admin/coaster_energy_monitor.html` (`unit3_day12_coaster_energy_studio`).

## Pitfalls & Verified Patterns (2026-12-07)
- **Curve Parameter vs. Arc-Length Alignment (`js/scene3d.js`)**: `CatmullRomCurve3.getPointAt(u)` samples by uniform arc length, which shifts stations like Valley `B` (`u = 0.34`, `h = 0 m`) partway up steep drop slopes. Use `curve.getPoint(u)` / `curve.getTangent(u)` everywhere so stations and lead cars track `CE.trackHeight(u)` directly, and use binary search (`findTrailingU(uLead, dist)`) along `getPoint()` so trailing cars keep a constant physical coupler gap across both steep drops and flat valleys.
- **`ResizeObserver` Clearing On-Demand WebGL Canvases (`js/scene3d.js`)**: On initial layout (or viewport resize), `ResizeObserver` triggers `renderer.setSize(w, h, false)`, which clears the WebGL drawing buffer. Track `lastW` / `lastH`, ignore zero-size or no-op updates, invoke `resize(false)` at the start of `draw()`, redraw when dimensions genuinely change, listen for `resize` and `webglcontextrestored`, clean up listeners in `dispose()`, and run a one-shot `requestAnimationFrame` pass after `init()` so delayed layout reveals (e.g., post-login) still paint cleanly.
- **Persistent HUD Flags (`makeState` in `js/scene3d.js`)**: Always merge persistent simulation flags (`friction`, `loaded`, `rolling`) into every `onFrame` / `onDone` callback and `state()` call via a shared helper so the HUD never reverts to `Friction: OFF` while `E_thermal` is rising.
- **Realistic Mass Representation**: Keep Empty vs. Full coaster cars at identical physical scale (`scale = 1`), and represent added mass (`2× m`) by revealing 3D cheering riders in the open seats (`loaded = true`) instead of inflating car geometry.
- **HTML/CSS Radicals, Stacked Fractions & Cancellation Derivations (`css/style.css`, `js/text.js`, `js/app-parts.js`)**: Render equations like `v = √(2·KE / m)` with `.rad` + `.frac` (`radHTML` / `fracHTML`) and multi-row variable cancellations with `.deriv` + `.cancel` red diagonal slashes instead of inline ASCII parentheses (`√((2 × KE) ÷ m)`) or single-line compressed arrows.
- **Desmos `Engine.parseCalc` Shape (`js/physics.js`)**: `window.Engine.parseCalc` returns `{ value, nums, fns, latex }` — it does **not** set `hasOp` or `hasSqrt`. Derive `hasOp` from `fns.length > 0 || nums.length > 1` and `hasSqrt` from `fns.includes('sqrt')` (plus `^{0.5}`/`^{1/2}`), while chaining multi-line `nums`/`fns` across earlier lines whose results are reused, so the purple `📥 Use calculator answer` button works reliably.

## Public version (2026-12-23)
- Built to `physicshero/coaster-energy-studio/`. See `class-and-public-builds.md` for the shared start screen and `Site` fields. The open lab is `js/app-open.js`: three hills, seats, friction, a table of rides, and energy stacked along the track.
- **Friction near the top of hill A (`js/physics.js`)**: heat used to grow steadily with `u`, but the top of the hill is nearly flat, so a coaster with friction on could "stall" before it started down (for example a 24 m hill with a 6 m loss). `frictionFrac(u)` now ties the first drop's heat to the drop itself. Values at stations A, B, C and D did not change. `tests/coasterEnergyStudio.test.js` covers it.
