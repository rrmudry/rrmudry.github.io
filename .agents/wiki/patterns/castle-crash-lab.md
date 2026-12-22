# Castle Crash Lab (`castle-crash-lab/`)

> **Tags**: `impulse`, `momentum`, `crash-forces`, `three.js`, `cel-shading`, `differentiation`, `desmos`, `graphing`, `webgl-fallback`, `build-phase`
> **Last Updated**: 2026-12-22

## Status
Building and testing. **Not assigned to students.** Companion to `rocket-cart-lab.md` and a lead-in to the Operation Safe Heeler barrier project. No sign-in, Firestore, Classroom grading, Mastery Check or certificate yet. Work is kept only in `localStorage` (`ccl_state_v1`).

## Build
Same as the Rocket Cart Lab: edit `src.html`, `js/` and `css/`, then run `node scripts/inline-studio.js castle-crash-lab`, and add `--public ../physicshero` for the physicshero.net page. See `class-and-public-builds.md`.

## Files
- `js/physics.js` (`CC`): crash model, barriers, trial rules, questions, missions, work checks. Tested by `tests/castleCrashLab.test.js`.
- `js/lesson.js`, `js/site.class.js`, `js/site.public.js`: same jobs as in the Rocket Cart Lab.
- `js/kit.js`: the shader, dragon and cart wheel, copied from `rocket-cart-lab/js/scene.js`. A change to the dragon there has to be copied here.
- `js/scene.js` (castle, cart, barriers), `js/scene2d.js` (no WebGL, or `?flat`), `js/graph.js`, `js/audio.js`, `js/app.js`.

## Physics model
- Constant mass, level frictionless rail, no drag. t = 0 is first contact. The barrier's push is a list of `[time, newtons]` corners, so speed, position and impulse are exact.
- Lessons use a steady force. Each barrier is packed to stop the student's cart in a set time (0.05 s stone, 0.1 planks, 0.2 barrels, 0.3 wool, 0.4 straw, 0.6 feathers), so the impulse is the same for all of them.
- Straw is held back from the trials and is the untested case students predict.
- The free lab works the other way: students set the barrier's force and thickness, and the stopping time is the result. A barrier that is too thin lets the cart reach the stone.
- The crash plays 8 times slower. The timer shows real seconds.

## Class versions
| Periods | Version |
|---|---|
| 1-3 | The impulse never changes; twice the time, half the force. Multiply and halve only |
| 4-6 | F × Δt = m × v solved for force, time and speed; a bounce needs more force |
| 0 | Force against 1/Δt is a line whose slope is the momentum; signs, crush distance, area under a changing force |

Periods 1-6 never see a class label. `?preview` or `?view=conceptual|cp|honors` opens the teacher preview.

## Lessons learned
- Do not draw the sensor line before contact. A line at t = 0 gives the force away on the axis.
- Fix the sensor's scale within a set of trials, so tall and thin against short and wide is a fair comparison.
- To play the whole lab in an automated browser, use `?flat`. Software 3D is more than ten times slower.
