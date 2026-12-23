# Cars & Horsepower — Picture-Book Lab (Unit 3 Day 16)

> **Tags**: `power`, `horsepower`, `work`, `cars`, `storybook`, `canvas`, `tts`, `firestore`, `monitor`, `inline-build`
> **Last Updated**: 2026-12-23

Code: `Unit_3/car_horsepower_lab/` (edit `src.html`, `js/`, `css/`; `index.html` is built via `node scripts/inline-studio.js Unit_3/car_horsepower_lab`), teacher progress monitor at `admin/car_horsepower_lab_monitor.html`, unit tests in `tests/carHorsepowerLab.test.js`.
Assignment ID: `unit3_car_horsepower_lab`.

## The teaching goal
An uncluttered, high-school-level interactive lab for Periods 1–3 (Conceptual Physics) teaching Work (`W = m × g × h`), Power (`P = W ÷ t`), and Horsepower (`1 hp = 746 W`) with zero physical activity, single-focus screens, and 3-variant anti-guessing safeguards.

## 8-Page Picture-Book Flow (10 pts total)
One full-width cartoon Canvas illustration + 1–2 short sentences + a giant **🔊 Read Page** button + one simple tap per page:
1. **Meet Red Car (1.0 pt):** Tap **Drive Up the Hill!** to watch Red Car reach the flag (introduces Work).
2. **What is Horsepower? (1.0 pt):** Tap 2 engine sizes (`10 hp`, `20 hp`, `50 hp`) to watch the team of horses grow and Red Car climb faster.
3. **Slow Climb vs. Fast Climb (1.5 pts):** Run Slow (`10 s → 10 hp`) and Fast (`5 s → 20 hp`), watch the green Work bar stay the SAME while the orange Horsepower bar grows, and answer which got bigger.
4. **Half the Time = Double the Power (1.5 pts):** Pick what happens to Horsepower when climb time is cut in half (`It DOUBLES`).
5. **Heavy Truck vs. Light Car (1.5 pts):** Race 2×-heavy Big Truck alongside Red Car (`10 hp` vs. `20 hp`) and explain why Big Truck needed more Horsepower.
6. **Real-World Horsepower (1.0 pt):** Interactive picture bar chart comparing `1 Horse (1 hp)`, `Go-Kart (10 hp)`, `Family Car (150 hp)`, and `Race Car (400 hp)`.
7. **Picture Quiz (2.5 pts):** 3 friendly one-at-a-time picture questions.
8. **Trophy Page:** Printable Horsepower Certificate ("Mr. Mudry's Physics") summarizing the two rules.

## Class and public builds (2026-12-23)
- Add `--public ../physicshero` to the build command for the public page (served at `/car-horsepower-lab/`). `js/site.class.js` and `js/site.public.js` hold the switches; the class name on the certificate is `Site.course`, so it never reaches the public page.
- **Open lab** (`js/app-open.js` and `css/open.css`, public only): mass 500 to 3,000 kg, hill 5 to 20 m, climb time 2 to 20 s. The newest 8 climbs go in a table, with power in hp graphed against time, mass or height. "Show the pattern" draws the curve for the last climb's settings.
- The public guided lab keeps all 8 steps and the two-in-a-row rule after a miss. Every step is open, and a button replaces the 3-second wait.
- The canvas is drawn in a 760 x 270 grid and scaled to the screen's real pixels.

## Verification
- `npx jest tests/carHorsepowerLab.test.js` (3/3 passed)
- `node scripts/audit-firestore-rules-coverage.js` (clean)
- Live Period 0 and Period 1 student-token Firestore rules verified for `unit3_car_horsepower_lab`.
