# Jumpeez Pop-Up Energy Challenge (Unit 3, Day 14)

> **Tags**: `energy`, `investigation`, `data-table`, `graphing`, `trendline`, `groups`, `svg`, `desmos`, `firestore`, `monitor`, `inline-build`
> **Last Updated**: 2026-12-23

Code: `Unit_3/jumpeez_lab/` (edit `src.html`, `js/`, `css/`; `index.html` is built), monitor at `admin/jumpeez_lab_monitor.html`, tests in `tests/jumpeezLab.test.js`, mystery mass models in `3d_models/`.

## Lesson order (10 points)
1. **Setup (1):** team check-in, safety, Jumpee + rivet + washer masses, prediction.
2. **Calibrate (2):** 0 to 4 washers, three pops each, averaged.
3. **Trendline Graph (1.5):** peak PE<sub>g</sub>, axes, plot five points of height vs. total mass. The curve is h = E ÷ (m × g).
4. **Mystery Masses (1.5):** pop three unknown masses, read the total mass off the trendline, subtract the base mass.
5. **Mastery Check (4, individual):** five new situations. A shared group document carries Parts 1 to 4.

## Class and public builds (2026-12-23)
One source builds both pages; see [class-and-public-builds](class-and-public-builds.md). Public page: physicshero.net/jumpeez-lab/.
- `Site.virtual` (`js/site.class.js` false, `js/site.public.js` true) is the main switch. In class, groups pop real toys. On the public page `js/scene-bench.js` draws a toy that jumps beside meter sticks with a 1 cm close-up, and `js/app-bench.js` adds the Pop buttons and a basket of six mystery masses. Team check-in and safety are skipped.
- Everything that uses the roster or shared groups is in `js/app-team.js`, which is class-only. Keep it that way.
- `app-bench.js` wraps the class checks: blanks first, then each pop (it must have been popped, and be within 1 cm), then the class average and unit checks.
- `js/app-open.js` is the open lab: three springs, three press depths (energy goes with the square), 0 to 6 washers, last 8 pops on a height vs. mass graph.
- Guided paths: Patterns (conceptual) and Calculate (cp). The class tiers differ only in one Mastery Check question, so Honors is not a separate public path.
