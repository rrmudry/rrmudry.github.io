# Roller Coaster Energy Lab (Unit 3 Day 12)

> **Tags**: `conservation-of-energy`, `roller-coaster`, `three.js`, `3d`, `webgl-fallback`, `friction`, `thermal-energy`, `differentiation`, `desmos`, `firestore`, `monitor`, `inline-build`
> **Last Updated**: 2026-12-07

## Purpose
Bridges Unit 3 Day 11 (`KE Crash Lab`) into Day 14 (`Jumpeez Pop-Up Energy Challenge`) with an interactive 3D Three.js theme-park roller coaster simulation (`Unit_3/coaster_energy_studio/`).

## Architecture
- **Source & Inline Bundle**: `Unit_3/coaster_energy_studio/src.html` builds `Unit_3/coaster_energy_studio/index.html` via `node scripts/inline-studio.js Unit_3/coaster_energy_studio`.
- **3D Engine (`js/scene3d.js`)**: Vendored `assets/vendor/three.min.js` r160 with dual tubular rails, truss support columns, illuminated A/B/C/D station portals, 2-car train, friction sparks, energy-driven stall/rollback physics, and 3 cameras (`park`, `pov`, `side`), plus automatic 2D `<canvas>` WebGL fallback.
- **HUD & Diagrams (`js/scene.js`)**: Transparent SVG telemetry + live `PE<sub>g</sub>`, `KE`, `E<sub>thermal</sub>`, and `E<sub>total</sub>` bar chart overlay, plus per-question Mastery Check SVGs.
- **Differentiation (`js/lesson.js`, `js/questions.js`)**: 5 parts (Observe, 4-Station Energy Ledger, Hills & Friction, Mass & Speed, 5-question Mastery Check). P0 Honors includes bottom/mid-hill speed derivations via `v = √(2·g·h)`; P1–3 Conceptual adds step-level scaffolds with zero tier labels.
- **NGSS Inline Guard**: `js/ngss-data.js` defines `window.NGSS_STANDARDS_DATA` before `ngss-helper.js` executes so `ngss-explorer/standards-data.js` is never double-injected (`const NGSS_STANDARDS_DATA` collision).
- **Teacher Monitor**: `admin/coaster_energy_monitor.html` (`unit3_day12_coaster_energy_studio`).
