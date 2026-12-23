# Potential Energy Practice Studio (PEg & PEs — Unit 3, Day 8)

> **Tags**: `potential-energy`, `gravitational`, `elastic`, `hookes-law`, `interactive-graphs`, `differentiation`, `desmos`, `firestore`, `monitor`, `inline-build`
> **Last Updated**: 2026-12-23

Code: `Unit_3/pe_practice/` (edit `src.html`, `js/`, `css/`; `index.html` is built via `node scripts/inline-studio.js Unit_3/pe_practice`). Monitor at `admin/pe_practice_monitor.html` (`admin/pe_practice_monitor.src.html`), 3D dash entry in `admin/sprint_progress_3d.html`, tests in `tests/pePractice.test.js`.
Assignment ID: `unit3_day8_pe_practice`.

## Design focus: equations + interactive graphs with low reading load
- Every prompt stays concise (under 15 words) while numbers, rulers, and units live directly on the SVG apparatus or graph (`g = 10 m/s²`, real subscripts, zero LaTeX).
- Interactive graph questions (`Unit_3/pe_practice/js/scene-graphs.js`) require direct action rather than passive multiple choice:
  - **Draggable Column Charts (`bar_drag`):** drag Bar B vertically (with `touch-action: none` on `#dragHandle` plus `−` / `+` keyboard/touchpad nudges) to demonstrate linear `2× height → 2× PE_g`, quadratic `2×/3× stretch → 4×/9× PE_s`, and energy transfer `PE_s → PE_g`.
  - **Clickable Column / Grouped Column Charts (`bar_pick`):** pick columns (`A–D`) on single `PE_g` or side-by-side `PE_g + PE_s` pogo-stick snapshots (2-in-a-row after a miss).
  - **Clickable Line & Curve Graphs (`line_interact`):** click target point to reveal horizontal/vertical axis guides (`read` / `curve_read` / `curve_compare`), click `x` on `F vs. x` to shade the `½ × x × F` triangle (`fx_area`), or click 2 points to draw Rise/Run triangles (`slope` for `PE_g–h` mass, mystery planet `g`, or Honors linearized `PE_s–x²`).
  - **Interactive Scatterplots (`scatter_pick`, `scatter_plot`):** identify stiffest spring dots (`F–x` or `PE_s–x`) or compute `PE` in Desmos and click the coordinate grid to plot the missing dot.
  - **Interactive Shape Matching (`shape_pick`):** match linear `PE_g–h` vs. parabolic `PE_s–x` mini-graph cards.

## Three-class differentiation (`roster/{id}.class_period`)
| Part | Periods 1–3 (Conceptual) | Periods 4–6 (CP) | Period 0 (Honors) |
|---|---|---|---|
| **1. Energy Explorer** | Ungraded slingshot prediction + animation, `2× h` linear column drag, `2× x` quadratic column drag | Same | Same |
| **2. Gravity PEg** | 2-box `F_g` → `PE_g`, click & read `PE_g–h` line, compare 4 columns, 2-box `Δh → ΔPE_g` | `PE_g = m·g·h`, click 2 points to solve `m`, plot 5th crate dot, solve `h` & `m` | Off-world Moon/Mars `PE_g`, mystery-world slope `g`, plot dot, solve `h`, negative datum `Δh` |
| **3. Elastic PEs** | Click & read `PE_s–x` parabola, 2-box `x²` → `PE_s`, `×2/×3` column drag, `cm → m` conversion + `PE_s` | Click & read parabola, direct `PE_s`, `cm → m`, `F–x` shaded triangle area, solve `k` | Compare two spring curves, `cm → m`, `F–x` triangle area, solve `k`, solve `x` with `√` |
| **4. Mix & Graphs** | Paired `PE_g/PE_s` columns, `F–x` stiffest scatter dot, straight vs. curved shape match, `PE_s → PE_g` bar match | Paired columns, `PE_s–x` dot + `k`, plot missing curve dot, 2-box pop-up toy max `h` | Paired columns, linearized `PE_s–x²` slope → `k`, plot missing dot, 2-box pop-up `PE_g → √x` |
| **5. Mastery Check** | Fresh equation + read `PE_g` line + bar drag + Day 7 stiffness dot | Fresh equation + line slope `m` + `cm→m` + `F–x` triangle area + Day 7 `F=kx` | Off-world `PE_g` + line slope `m` + solve `x` with `√` + linearized `PE_s–x²` + Day 7 `F=kx` |

## Inline build & preview
- Build: `node scripts/inline-studio.js Unit_3/pe_practice` and `node scripts/inline-studio.js admin/pe_practice_monitor.src.html`
- Preview: `Unit_3/pe_practice/index.html?preview&view=conceptual` (or `cp`, `honors`), monitor `?demo`.

## Known Pitfalls
- **Retry state reset in `deal(pg, d)`**: Every retry handler (`btnRetryLine`, `btnNew`) calls `deal(pg, d)`. `deal()` MUST clear `d.bad = null` and `d.calcStage = false` (not just `d.badMsg`), otherwise a single missed attempt on `line_interact`, `scatter_pick`, or `scatter_plot` leaves `d.bad` truthy forever and permanently locks graph clicks and the answer input.

## Class and public builds (2026-12-23)
- Follows `class-and-public-builds.md`. `js/site.class.js` and `js/site.public.js` set `window.Site`. The public page is `pe-practice/` in `rrmudry/physicshero`.
- Guided only: `Site.ideas` is left out, so the start screen shows three paths (one per class tier) and no open lab.
- The full-screen banner, calculator and certificate are class-only markup, so `app.js` checks that they exist. Without Desmos, answers are typed.
- The Mastery Check review question is no longer labelled "Day 7 callback". Disabled "Test" buttons are readable now.
- Build both: `node scripts/inline-studio.js Unit_3/pe_practice` and `node scripts/inline-studio.js Unit_3/pe_practice --public ../physicshero`.
