# Gravitational Potential Energy Studio (Unit 3, Day 6)

> **Tags**: `potential-energy`, `gravitational`, `energy`, `reference-height`, `investigation`, `data-table`, `graphing`, `differentiation`, `svg`, `desmos`, `firestore`, `monitor`, `inline-build`
> **Last Updated**: 2026-12-23

Code: `Unit_3/pe_studio/` (edit `src.html`, `js/`, `css/`; `index.html` is built), monitor at `admin/pe_studio_monitor.html` (built from `admin/pe_studio_monitor.src.html`), 3D tracker entry in `admin/sprint_progress_3d.html`, tests in `tests/peStudio.test.js`.
Assignment ID: `unit3_day6_pe_studio`. Built on the Mechanical Work Studio shell, saving, table, graph, Desmos checking, certificate and monitor. See [work-studio](work-studio.md).

## The teaching goal
Lifting an object stores gravitational potential energy `PE<sub>g</sub> = m × g × h` in joules (`g = 10 m/s²` on Earth). Absolute `PE<sub>g</sub>` depends on where `h = 0` is placed, whereas changes `ΔPE<sub>g</sub> = m × g × Δh` depend only on the change in height regardless of the reference level. Students first confront how moving `h = 0` shifts meter readings without changing `ΔPE<sub>g</sub>`, measure how `PE<sub>g</sub>` grows with height on a hoist tower, derive mass or mystery-world gravity from their graph slope, and apply the equation across new problems.

## Lesson order
1. **Reference Check:** an ungraded prediction on moving a 2 kg crate from `1 m` to `3 m` above the floor (`r_predict`), two interactive datum checks where students drag the purple `h = 0` line to the floor (`r_floor`, 20 J → 60 J) and to the `1 m` workbench (`r_bench`, 0 J → 40 J), an animated comparison proving `ΔPE<sub>g</sub> = +40 J` is identical for both (`r_drop`), plus three play-and-classify scenes where students watch the motion and tap **+ΔPE<sub>g</sub>**, **0 J**, or **−ΔPE<sub>g</sub>** on the energy meter (hoisting a crate up, carrying a box level at the same height, lowering a crate down).
2. **Measure:** five trials (six in Period 0). Set the lift height, hoist the crate, read the round mass dial (`0–10 kg`, `0.2 kg`/tick with magnifying loupe), vertical tape measure (`0–8 m`, `0.1 m`/tick with close-up), and digital `PE<sub>g</sub>` meter (`J`), and record each row into a checked sticky table.
3. **Graph It:** drag the `height, h (m)` and `PE<sub>g</sub> (J)` labels onto the axes (`bottom: what you SET`, `side: what CHANGED`), plot each row, answer graph/slope questions, then lock in an ungraded prediction for an untested height (`8 m` or `7.5 m`) and hoist to test it.
4. **How Much?:** 6, 8, or 9 picture-based Desmos problems (all numbers shown in the scene, multi-box steps preserved on screen).
5. **Mastery Check:** five new situations (two shuffled watch-and-tap `ΔPE<sub>g</sub>` sign/zero scenes, a reference-level or negative-datum/off-world calculation, an unfamiliar `PE<sub>g</sub>`-vs-`h` graph reading/slope problem, and a change-in-height calculation), plus `MUD-PE-` PDF certificate at ≥ 75% when all guided parts are done.

Guided parts count for 6 points (`Reference Check` weight 1; `Measure`, `Graph It`, and `How Much?` weight 2 each) and the Mastery Check counts for 4 points, for 10 points total.

## One studio, three ways in
| | Periods 1–3 | Periods 4–6 | Period 0 |
|---|---|---|---|
| Apparatus & rig | Whole-kg mass (`2–6 kg`), `g = 10 m/s²`, labeled height slider `1–5 m` | `0.2 kg`-aligned mass (`2.2–6.4 kg`), `g = 10 m/s²`, unlabeled orange stop marker (`0.8–6.2 m`) | Mystery-world lander bay (Moon `1.6`, Mars `3.7`, Venus `8.9`, or Jupiter `24.8 m/s²`) with `0.2 kg`-aligned mass, 6 trials |
| From the graph | Ratio tables from their own rows (`×2`, `×3`), read `PE<sub>g</sub>` off the line, no division | Slope `ΔPE<sub>g</sub> ÷ Δh`, calculate `m = slope ÷ 10` and verify against the mass dial, read line | Slope `m × g` does not match Earth's `10 × m`; solve `g = slope ÷ m` to identify the world |
| Prediction | `8 m` from Trial 4 × 2 | `7.5 m` from `slope × 7.5` | `7.5 m` from `slope × 7.5` (`g = 10` check catches Earth assumption) |
| How Much? | Weight then `PE<sub>g</sub> = F<sub>g</sub> × h` (2 boxes ×2), direct `PE<sub>g</sub>`, `h = 0` trap, 2-box `ΔPE<sub>g</sub>`, moved `h = 0` bench | `PE<sub>g</sub>`, moved `h = 0` bench, `h = 0` trap, `h = PE<sub>g</sub> ÷ (m × g)`, `m = PE<sub>g</sub> ÷ (g × h)`, `+ΔPE<sub>g</sub>`, `−ΔPE<sub>g</sub>`, lifting work link `W = ΔPE<sub>g</sub>` | Direct `PE<sub>g</sub>`, moved `h = 0`, reverse `h` & `m`, `+ΔPE<sub>g</sub>`, `−ΔPE<sub>g</sub>`, negative datum below ground, off-world `PE<sub>g</sub>`, 2-box Street-vs-Basement `ΔPE<sub>g</sub>` invariance proof |

Periods 1–6 never see a class label. The first hint opens automatically for Periods 1–3.

## Decisions worth keeping
- **Individualized rigs:** Each student receives their own mass (and mystery world in Period 0) so neighboring tables have distinct readings and slopes.
- **Three student-read instruments:** Round mass dial (`0.2 kg`/tick + loupe), vertical tape measure (`0.1 m`/tick + close-up), and digital energy meter (`J`). Wrong readings identify the instrument mix-up without giving away the answer.
- **Keep reference-level shifts concrete:** Students drag the purple `h = 0` line on a live scene (`r_floor`, `r_bench`) and watch `r_drop` animate side-by-side (`60 J − 20 J = +40 J` vs `40 J − 0 J = +40 J`) before seeing algebraic datum problems.
- **Notation & units:** Uses `g = 10 m/s²` (never `N/kg`), real subscripts (`PE<sub>g</sub>`), real minus signs (`−`), stacked single-step solutions, and zero LaTeX.
- **Color-scheme & table semantics:** Uses `<meta name="color-scheme" content="light dark">` synced via CSS `:root:has(> head > meta[name="color-scheme"]...)` with storage sync across tabs while preserving high-contrast classroom light mode as the default, plus semantic sticky headers and keyboard-focusable table regions (`tabindex="0" role="region"`).

## Inline build
`node scripts/inline-studio.js Unit_3/pe_studio` and `node scripts/inline-studio.js admin/pe_studio_monitor.src.html`. Rebuild after every edit to `js/`, `css/`, or `src.html`.

Preview without saving: `index.html?preview&view=conceptual` (or `cp`, `honors`). `?fast` on localhost shortens wait timers. Monitor sample view: `admin/pe_studio_monitor.html?demo` (localhost only).

## Class and public builds (2026-12-23)
- Add `--public ../physicshero` to the build command for the public page (served at `/pe-studio/`). `js/site.class.js` and `js/site.public.js` hold the switches, as in `work_studio`.
- **Open lab** (`js/app-open.js`, public only): mass 1 to 10 kg, lift to 0 to 8 m, a movable `h = 0` line, and Earth, Moon, Mars, Venus or Jupiter. `rig.zero` is where `h = 0` sits on the tape; it is never set in the guided lesson, so class readings are unchanged. Energy can be negative, so graphs accept `spec.y.min`.
- The graph's x-axis is height **on the tape**, not `h`: moving the `h = 0` line then shifts the whole line of points while the slope stays the same.

## Status (as of 2026-11-29)
- Built and verified with `npx jest tests/peStudio.test.js` (19/19 passing), headless Chrome E2E across `conceptual`, `cp`, and `honors` (10.0/10, 100% Mastery Check, 0 console errors, zero overflow at `1366×650` and `1366×768`), anti-guessing lock + 2-in-a-row verification, guest reload persistence, and monitor `?demo` rendering.
- Teacher review refinements applied: wall-mounted shelf brackets (`wallShelf`), top-layer text plates, bottom-centered `"kilograms"` dial label, `↻ Replay lift` buttons, orange stop-marker slider with pulsing idle/invalid nudge, double-headed `↕ h` dimension arrow, `23px` `PE_g` meter sizing, and spelling out `mass` next to `slope` to avoid `y = mx + b` confusion.
- **Scheduled in Classroom on 2026-11-29** for Periods 1, 2, 3 under topic `"Unit 3: Work and Energy"`, 10 points, due Tue `2026-12-01` at `6:00 PM PST`, posting at Mon `11/30` Regular Bell Schedule starts (P1 `9:20 AM`, P2 `10:15 AM`, P3 `11:25 AM`). `npm run verify -- --id unit3_day6_pe_studio --app Unit_3/pe_studio` passed every check, and Day 6 is linked in `assets/lessons-data.js` and `Unit_3/outline.md`.
- **Rain-day pivot (2026-11-30):** Outdoor Staircase Mechanical Power Lab postponed due to rain; updated `assets/lessons-data.js` and `Unit_3/outline.md` so all classes (Periods 0–6) run `Unit_3/pe_studio` on Day 6 (automatically serving Conceptual P1–3, CP P4–6, and Honors P0). Classroom deployment for Periods 0, 4, 5, 6 still needs to be posted from a machine with Google Classroom OAuth credentials.
