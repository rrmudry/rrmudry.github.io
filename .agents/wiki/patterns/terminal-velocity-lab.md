# Terminal Velocity Lab (`skydiving-game/`)

> **Tags**: `terminal-velocity`, `air-drag`, `free-body-diagram`, `investigation`, `data-table`, `graphing`, `differentiation`, `svg`, `desmos`, `firestore`, `inline-build`
> **Last Updated**: 2026-12-01

Code: `skydiving-game/` (edit `src.html`, `css/style.css`, `js/*.js`; `index.html` is built via `node scripts/inline-studio.js skydiving-game`), tests in `tests/terminalVelocityLab.test.js`.
Assignment ID: `terminal_velocity_lab`. Built on the `Unit_3/tradeoff_lab/` single-page 4-card inline-studio shell (`1 Setup`, `2 Simulation`, `3 My Data`, `4 What It Shows` + `🤔 Think about your data` overlay).

## The teaching goal
Students investigate how mass (`m`) and drag area (`C<sub>d</sub>·A`) control terminal velocity (`v<sub>t</sub>`) when upward air drag (`F<sub>drag</sub> = k · v²`) balances downward gravity (`F<sub>g</sub> = m · g`, with `g = 10 m/s²` and `ρ = 1.2 kg/m³`). Students read analog instruments with 2.5× magnifying loupes, record checked tables, watch live `v–t`, `F–t`, and `a–t` motion graphs alongside side-by-side pictorial + Free-Body Diagrams, analyze their own `v<sub>t</sub> vs m` / `v<sub>t</sub>² vs m` / `v<sub>t</sub> vs Area` curves, predict and test an untested mass in the simulator, and complete a 4-question Mastery Check.

## Physics & Simulation (`js/physics.js`, `js/scene.js`, `js/graphs.js`)
- **RK4 Sub-Stepping (`stepSim`)**: Integrates `dv/dt = g − (k/m)v²` with `dt ≤ 0.02 s` from `4000 m` altitude, smoothly deploying canopy area over ~0.55 s when **Pull Chute** is pressed mid-air so the upward `F<sub>drag</sub> > F<sub>g</sub>` deceleration spike renders cleanly on `F–t` and `a–t` graphs.
- **Per-Student Kit (`newRig`)**: Unique `cdABase` (`0.35–0.58 m²`) and locked `baseMass` (`60–90 kg`) per student so neighboring tables do not match.
- **CAST Analog Instruments**: Airspeed Dial (`0–100 m/s`, `1 m/s` loupe ticks) and Drag Force Gauge (`0–1800 N`, `10 N` loupe ticks). Periods 1–3 (`conceptual`) also see a green digital readout beneath the loupe once latched.
- **Diagnostic Instrument Checks**: `checkVt`, `checkDrag`, and `checkFgTyped` catch common errors (entering mass, `F<sub>g</sub>`, or `0 N` net force instead of `F<sub>drag</sub>`, or using `g = 9.8`) without giving away the answer.

## Differentiation by Period (10 points total: 3.5 Data + 2.5 Analysis/Predict + 4.0 Mastery)
- **Periods 1–3 (`conceptual`)**: Encourages a `4×` mass pair (`40 & 160 kg` or `30 & 120 kg`) so the `4× mass → 2× v<sub>t</sub>` pattern sits in their table; predicts an untested mass from their curve with no square roots; qualitative `F<sub>net</sub> = m · a` Mastery Check.
- **Periods 4–6 (`cp`)**: Collects 4 spread masses + 3 postures, computes `k = F<sub>g</sub> ÷ v<sub>t</sub>²` in Desmos, predicts and tests `v<sub>t</sub> = √((m × 10) ÷ k)`, and solves quantitative Mastery Check items.
- **Period 0 (`honors`)**: Linearizes `v<sub>t</sub>² vs m`, clicks two points `≥ 60 kg` apart on their own graph, computes slope `Δ(v<sub>t</sub>²) ÷ Δm` and `k = 10 ÷ slope`, predicts and tests an untested mass, designs a safe landing canopy (`C<sub>d</sub>·A`), and solves a Mars gravity (`g = 3.7 m/s²`) Mastery item.

## Inline Build & Preview
- Build: `node scripts/inline-studio.js skydiving-game`
- Preview without saving: `skydiving-game/index.html?preview&view=conceptual` (or `cp`, `honors`), plus `?teacher` on localhost.
