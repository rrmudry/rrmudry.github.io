# Rubber Band Stretch Lab — Hooke's Law (Unit 3, Day 7)

> **Tags**: `hookes-law`, `rubber-band`, `spring-scale`, `stiffness`, `investigation`, `data-table`, `graphing`, `differentiation`, `svg`, `desmos`, `firestore`, `monitor`, `inline-build`
> **Last Updated**: 2026-12-23

Code: `Unit_3/hookes_law_lab/` (edit `src.html`, `js/`, `css/`; `index.html` is built), monitor at `admin/hookes_law_lab_monitor.html` (built from `admin/hookes_law_lab_monitor.src.html`), 3D dash entry in `admin/sprint_progress_3d.html`, tests in `tests/hookesLawLab.test.js`.
Assignment ID: `unit3_day7_hookes_law_lab`. Built on the `Unit_3/work_studio/` and `Unit_3/pe_studio/` two-column Chromebook workbench shell, Desmos work checking, certificate, and live monitor.

## The teaching goal
A stretched Size #18 rubber band pulls harder the farther it stretches past its resting length `L<sub>0</sub>` (`F<sub>s</sub> = k × x`). To prevent snapping bands or exceeding a 30 cm ruler, students pull to **safe, low target forces (`F` in N)** on their spring scale and read **total length `L` (cm)** and **stretch `x = L − L<sub>0</sub>`** off the ruler. Because every station uses identical Size #18 bands, hooking **2 bands side-by-side** (`2k`) cuts stretch in half at the same force, and **3 bands side-by-side** pulled to `3.0 N` gives `1.0 N` per band.

## Lesson order (5 parts, 10 points)
1. **Setup (weight 1):** 3-item safety & zeroing checklist, select table spring scale (`0–5 N`, `0–10 N`, or `0–20 N`) to set safe target forces (`0.5–2.5 N` or `1.0–3.0 N`), measure resting length `L<sub>0</sub>` at `0 N`, and make an ungraded prediction comparing 1 band vs. 2 bands side-by-side.
2. **Measure (weight 2):** 5 gentle force trials with 1 band (`0.5–2.5 N` or `1.0–3.0 N`) + 3 trials with 2 bands side-by-side (`1.0–3.0 N` or `2.0–4.0 N`), entering `L (cm)`, `x (cm)`, and `x (m)`. Honors (P0) also measures `L<sub>0,series</sub>` and 2 trials with 2 bands looped end-to-end (`0.5, 1.0 N`).
3. **Graph & Stiffness (weight 2):** Drag `stretch, x (m)` (bottom) and `force, F (N)` (side) onto the axes (so slope = `k` in `N/m`), click to plot the 5 single-band points, compare the cyan 1-band line with the purple 2-band line on the same plot, and analyze stiffness (`2×` force → `2×` stretch pattern & ratio for P1–3; `k<sub>1</sub>` & `k<sub>2</sub>` slopes in Desmos + line read for P4–6; `k<sub>s</sub>` series slope & shaded triangle `Area = ½ × x × F` previewing `PE<sub>s</sub>` for P0).
4. **Predict & Test (weight 2):** Predict stretch at an untested `3.0 N` pull without parentheses or symbol soup: Conceptual (P1–3) doubles Trial 3 (`1.5 N`) in cm with a visual ratio card; CP (P4–6) computes `x = F ÷ k` for 1 band at `3.0 N` in Desmos; Honors (P0) splits 3 bands side-by-side into Step 1 (`k_3 = 3 × k`) and Step 2 (`x = F ÷ k_3`), then pulls real band(s) to `3.0 N` and measures `L` and `x<sub>real</sub>`.
5. **Mastery Check (4 pts):** 5 fresh randomized situations (stretch `x = L − L<sub>0</sub>` in meters, stiffer-line graph comparison, `F` vs. `x` reading/slope `k`, Hooke's Law `F = k × x` or `2k` parallel stretch, and a Day 2/hanging-mass/triangle-area review item) + `MUD-HL-` PDF certificate at `≥ 75%`.

## Real-data audit bounds (force-first Size #18 bands)
- `L<sub>0</sub>`: `5.0–12.0 cm` (catches meters `< 0.25` and mm/stretched `> 15`).
- 1-band trial: `L > L<sub>0</sub> + 0.1`, `x_cm = L − L<sub>0</sub> ± 0.25` (catches `L` or `L + L<sub>0</sub>`), `x_m = x_cm / 100 ± 0.003` (catches forgot `÷ 100`, `÷ 10`, or converted `L`), and implied `k = F / x_m` in `[4, 220]` N/m (catches reading grams `g` or wrong ruler units).
- 2-band trial: implied `k<sub>2</sub> ≥ 1.05 × k<sub>1</sub>` and `≤ max(6.5 × k<sub>1</sub>, 250)` (ensures 2 bands stretch less than 1 band without falsely rejecting real `1 cm` stretches at `1 N` due to ruler rounding / scale stiction).
- Series trial (P0): implied `k<sub>s</sub> < 0.85 × k<sub>1</sub>` (ensures end-to-end chain stretches more than 1 band at the same force).

## Inline build & preview
`node scripts/inline-studio.js Unit_3/hookes_law_lab` and `node scripts/inline-studio.js admin/hookes_law_lab_monitor.src.html`.
Preview without saving: `Unit_3/hookes_law_lab/index.html?preview&view=conceptual` (or `cp`, `honors`). `?fast` on localhost shortens wait timers. Monitor sample view: `admin/hookes_law_lab_monitor.html?demo`.

## Class and public builds (2026-12-23)
One source builds both pages; see [class-and-public-builds](class-and-public-builds.md). Public page: physicshero.net/hookes-law-lab/.
- `Site.virtual` (`js/site.class.js` false, `js/site.public.js` true) is the main switch. In class, students measure real bands. On the public page `js/scene-bench.js` draws a band, ruler and spring scale with close-ups (0.1 cm and 0.1 N marks), and `js/app-bench.js` adds the pull slider. The checklist and spring scale choice are skipped.
- `app-bench.js` wraps the class checks: blanks first, then the pull (scale must be at the target) and the reading (within 0.15 cm), then the class subtraction and unit checks. One band per path: 20, 25 and 20 N/m.
- `js/app-open.js` is the open lab: three bands (12, 20, 40 N/m), four ways to hook them up, 0 to 5 N, last 8 pulls on an F vs. x graph with a best-fit line.
- Guided paths: Patterns (conceptual), Graphs and slope (cp), Bands in combination (honors).
