# Castle Crash Lab (`castle-crash-lab/`)

> **Tags**: `impulse`, `momentum`, `crash-forces`, `three.js`, `cel-shading`, `differentiation`, `desmos`, `graphing`, `webgl-fallback`, `build-phase`
> **Last Updated**: 2026-12-22

## Status
Wired for classroom grading (2026-12-30): companion to `rocket-cart-lab.md` and lead-in to Operation Safe Heeler. Includes Google Sign-In (`@orangeusd.org` + Guest + `?preview`/`?view=`), `roster/{id}` period lookup, debounced Firestore persistence at `student_results/unit4_day4_castle_crash_lab/students/{studentId}`, 5-question tiered Mastery Check (`CC.buildQuiz` / `CC.gradeQuiz`), 10-point scoring (`6` guided + `4` Mastery Check), and vendored jsPDF certificate (`MUD-CC`). Static Firestore rules coverage gate is green; **live student-token verification (`npm run verify`) has NOT yet been run** and must pass from `ryan-school` before assigning. Public build (`../physicshero/castle-crash-lab/`) remains ungraded with zero class/Firebase code.

## Build
Same as the Rocket Cart Lab: edit `src.html`, `js/` and `css/`, then run `node scripts/inline-studio.js castle-crash-lab`, and add `--public ../physicshero` for the physicshero.net page. See `class-and-public-builds.md`.

## Files
- `js/physics.js` (`CC`): crash model, barriers, trial rules, questions, missions, work checks. Tested by `tests/castleCrashLab.test.js`.
- `js/lesson.js`, `js/site.class.js`, `js/site.public.js`: same jobs as in the Rocket Cart Lab.
- `js/kit.js`: the shader, dragon and cart wheel, copied from `rocket-cart-lab/js/scene.js`. A change to the dragon there has to be copied here.
- Title screen dragon: `ROUTE` in `js/scene.js` is a closed curve it follows around the castle and the clouds. Keep the curve at least 2 m from the towers (its legs stick out about 1.3 m). `yard.flyTo(meters)` jumps along it for screenshots. With reduced motion on, it hovers at the start. The 2D fallback has no dragon.
- Free lab barriers: `CC.MATERIALS` gives each material a fixed crushing force, so thickness changes only whether the cart reaches the stone. The guided lessons work the other way: the barrier is packed to give a set stopping time, so the same material can have a different force on a different cart. Do not mix the two on one page. The forces match the lessons for a 600 N·s cart.
- How barriers break (`js/scene.js`): straw, wool and feathers squash and throw `BITS` (each with its own air drag). Barrels burst and planks topple in `drawWreck`, one layer at a time, when the ram reaches that layer (`hits`). Every piece is a formula of the crash clock plus `actor.late` (seconds since the clock stopped), so replays match and feathers can finish falling. None of it feeds back into the physics.
- `js/ragdoll.js`: the knight's body motion (pure math, tested). `js/knight.js`: the armor hung on it.
- `js/scene.js` (castle, cart, barriers), `js/scene2d.js` (no WebGL, or `?flat`), `js/graph.js`, `js/audio.js`, `js/app.js`.

## Physics model
- Constant mass, level frictionless rail, no drag. t = 0 is first contact. The barrier's push is a list of `[time, newtons]` corners, so speed, position and impulse are exact.
- Lessons use a steady force. Each barrier is packed to stop the student's cart in a set time (0.05 s stone, 0.1 planks, 0.2 barrels, 0.3 wool, 0.4 straw, 0.6 feathers), so the impulse is the same for all of them.
- Straw is held back from the trials and is the untested case students predict.
- The free lab works the other way: students set the barrier's force and thickness, and the stopping time is the result. A barrier that is too thin lets the cart reach the stone.
- Crashes play at real speed (Ryan's request). After each one, two buttons replay it in slow motion (8 times slower, 4 for very long crashes) or at real speed. The timer always shows real seconds. A replay never records anything.
- The knight is a ragdoll, for looks only. The model treats the cart and knight as one object. The lap belt holds the hips to the cart until `run.T`, so the picture agrees with that. `pop` crashes (over the armor's limit, or more than 50 N per kg) make the knight go limp, lose the helmet and fall off afterward; other crashes make the knight lean and sit back up.

## Class versions
| Periods | Version |
|---|---|
| 1-3 | The impulse never changes; twice the time, half the force. Multiply and halve only |
| 4-6 | F × Δt = m × v solved for force, time and speed; a bounce needs more force |
| 0 | Force against 1/Δt is a line whose slope is the momentum; signs, crush distance, area under a changing force |

Periods 1-6 never see a class label. `?preview` or `?view=conceptual|cp|honors` opens the teacher preview.

## Lessons learned
- The ragdoll steps at a fixed 480 Hz and keeps its frames, so replays match and slow devices only draw fewer of them.
- The first ragdoll was points joined by fixed lengths. Only its joints collided, so armor went through the wall and limbs folded and twisted. It is now ten rigid pieces with joint limits, and each piece carries spheres that fill its armor. If a shape in `js/knight.js` grows, grow its spheres in `js/ragdoll.js`.
- An overlap that already exists must be eased out without adding speed, or the seat fires the knight into the air.
- Do not draw the sensor line before contact. A line at t = 0 gives the force away on the axis.
- Fix the sensor's scale within a set of trials, so tall and thin against short and wide is a fair comparison.
- To play the whole lab in an automated browser, use `?flat`. Software 3D is more than ten times slower.
