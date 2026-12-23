# Staircase Mechanical Power Lab — Paper + Live Data & Calculation Audit (Unit 3)

> **Tags**: `power`, `work`, `staircase`, `data-audit`, `self-correction`, `worksheet`, `svg`, `firestore`, `monitor`, `inline-build`
> **Last Updated**: 2026-12-23

Code: `Unit_3/staircase_power_lab/` (edit `src.html`, `js/`, `css/`; `index.html` is built), printable 1-page lab sheet at `Unit_3/worksheets/Staircase_Power_Lab.{html,pdf}`, monitor at `admin/staircase_power_lab_monitor.html` (built from `admin/staircase_power_lab_monitor.src.html`), 3D dash entry in `admin/sprint_progress_3d.html`, tests in `tests/staircasePowerLab.test.js`.
Assignment ID: `unit3_staircase_power_lab`.

## The teaching goal
Students gather real physical measurements on a staircase using the 1-page paper lab sheet (`Staircase_Power_Lab.pdf`) — mass `m` (or `60.0 kg` privacy card), 1 step riser `h<sub>step</sub>` in meters, total steps `N`, and 3 timed climb paces (Slow, Normal, Fast) — and perform their calculations (`F<sub>g</sub>`, `h<sub>total</sub>`, `W`, `P`, `hp`, LED bulbs) on paper. Then they enter their measurements and calculations into the **Staircase Power Lab Audit** webpage, which immediately flags unphysical data and calculation mistakes so students self-correct both their paper and online records before submitting.

## Real-time audit checks (zero auto-fill)
- **Part 1 (3.5 pts):** Flags pounds entered as kg (`> 150`), too-low mass (`< 25`), `g = 9.8` instead of `10 m/s²`, step riser entered in cm (`5–35`) or mm (`> 35`), non-integer or unrealistic step counts (`< 4` or `> 60`), `N + h<sub>step</sub>` addition errors, and `W = m × h` (forgetting `g`) or 1-step-only work.
- **Table 1 (4.0 pts):** Enforces constant vertical work `W` across all 3 paces, realistic climb times (`0.8–180 s`), vertical speed cap (`≤ 3.5 m/s`), Slow > Normal > Fast pace ordering, `P = W ÷ t` (catching `t ÷ W`, `W × t`, or copied `W`), and `hp = P ÷ 746` (catching `× 746`, `746 ÷ P`, or copied watts).
- **Part 2 (2.5 pts):** Structured Work-vs-Power comparison + written explanation check + 10 W LED bulb calculation (`P<sub>3</sub> ÷ 10`). Period 0 (`tier === 'honors'`) also verifies `v<sub>y</sub> = h<sub>total</sub> ÷ t<sub>3</sub>` and `P = F<sub>g</sub> × v<sub>y</sub>` (never labeled "Honors" for Periods 1–6).
- **Live SVG Visualizer:** Plots the student's verified Slow, Normal, and Fast wattage bars against the `300 W` kitchen blender and `746 W` (1 hp) benchmarks.

## Inline build & preview
`node scripts/inline-studio.js Unit_3/staircase_power_lab` and `node scripts/inline-studio.js admin/staircase_power_lab_monitor.src.html`.
Preview without saving: `Unit_3/staircase_power_lab/index.html?preview&view=cp` (or `honors`). Monitor sample view: `admin/staircase_power_lab_monitor.html?demo` (localhost only).

## Status (as of 2026-11-29)
- Printable 1-page PDF (`Staircase_Power_Lab.pdf`) verified at `Pages: 1` with zero bottom clipping.
- Verified with Jest (`tests/staircasePowerLab.test.js`, 5/5 passed), headless Chrome E2E (catches lbs/cm flags, passes 10.0/10 with sample data, floating Desmos calculator verified live, monitor `?demo` renders cleanly, 0 console errors), `audit-firestore-rules-coverage.js`, `audit-web-filter-cdn.js`, and `npm run verify -- --id unit3_staircase_power_lab --app Unit_3/staircase_power_lab` (all checks green).
- **Scheduled in Classroom on 2026-11-29** for Periods 0, 4, 5, 6 under topic `"Unit 3: Work and Energy"`, 10 points, due Tue `2026-12-01` at `6:00 PM PST`, posting at Mon `11/30` Regular Bell Schedule starts (P0 `8:30 AM`, P4 `12:20 PM`, P5 `1:45 PM`, P6 `2:40 PM`). Linked on Day 6 in `assets/lessons-data.js` and `Unit_3/outline.md`.

## Class and public builds (2026-12-23)
One source builds both pages; see [class-and-public-builds](class-and-public-builds.md). Public page: physicshero.net/staircase-power-lab/.
- `js/site.class.js` and `js/site.public.js` set `Site.graded`, which switches points, "paper lab sheet" and "submit" wording.
- `js/app-public.js` (public only) adds a card above Part 1: a virtual climber to measure, or steps, safety notes and a stopwatch for a visitor's own stairs. It also holds the open lab (mass, steps, time, last 8 climbs, bars against a blender and 1 hp). `js/scene-stairs.js` draws the stairs.
- `auditAll(data, tier, truth)`: `truth` is the virtual climber's numbers, so misread values are caught. In class it is left out.
- Guided paths: Virtual stairs (cp), Virtual stairs with vertical speed (honors), Your own stairs (cp).
