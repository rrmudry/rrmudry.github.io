# Rocket Cart Lab (`rocket-cart-lab/`)

> **Tags**: `impulse`, `momentum`, `three.js`, `cel-shading`, `differentiation`, `desmos`, `graphing`, `webgl-fallback`, `build-phase`
> **Last Updated**: 2026-12-22

## Status
Wired for classroom grading (2026-12-30): Google Sign-In (`@orangeusd.org` + Guest + `?preview`/`?view=`), `roster/{id}` period lookup, debounced Firestore persistence at `student_results/unit4_day3_rocket_cart_lab/students/{studentId}`, 5-question tiered Mastery Check (`RC.buildQuiz` / `RC.gradeQuiz`), 10-point scoring (`6` guided + `4` Mastery Check), and vendored jsPDF certificate (`MUD-RC`). Static Firestore rules coverage gate is green; **live student-token verification (`npm run verify`) has NOT yet been run** and must pass from `ryan-school` before assigning. Public build (`../physicshero/rocket-cart-lab/`) remains ungraded with zero class/Firebase code.

## Build
Edit `src.html`, `js/` and `css/`, then run `node scripts/inline-studio.js rocket-cart-lab` for the class page and add `--public ../physicshero` for the physicshero.net page. See `class-and-public-builds.md`. Never edit `index.html` by hand. `readable.html` and `patch.js` belong to the lab used in January 2026.

## Files
- `js/physics.js` (`RC`): the model, carts, trial rules, questions, missions and work checks. No DOM, so jest can load it.
- `js/lesson.js` (`Lesson`): the pages of each part for each class, and saved-state validation.
- `js/site.class.js`, `js/site.public.js` (`Site`), `css/public.css`: what each site has that the other does not.
- `js/scene.js`: the 3D rail. The toon shader and dragon come from `swords-vs-dragons/stage.js`. The dragon's legs (`leg()`, in units of body radius) are the same code in both files, so change them in both. `js/scene2d.js` takes over with no WebGL (`?flat` forces it).
- `js/graph.js`, `js/audio.js` (off by default), `js/app.js` (pages, controls, calculator).

## Physics model
Constant mass, level frictionless rail, no drag, 5 N per engine. `RC.makeRun` uses exact piecewise formulas, not time steps, so the signs, graph and answers agree. One scene unit is 1 m. The "The model" button states these simplifications to students.

## Class versions
| Periods | Version |
|---|---|
| 1-3 | Whole numbers, no division, forward motion only |
| 4-6 | Slope of the momentum graph is the net force, solving for time or force |
| 0 | Carts that start with a velocity (including backward), intercepts, area under a changing force |

Periods 1-6 never see a class label.

## Teacher preview
`?preview`, or `?view=conceptual|cp|honors`, adds "View as" and a step jump with sample data. Nothing is saved.

## Lessons learned
- The real Desmos scientific keypad is about 210 px tall. A shorter container hides the line where students see what they typed. The calculator has its own panel over the scene (`body.calcing`), and any Desmos stand-in used for testing must include that keypad height.
- The empty cart is 1 kg, so an 8 kg cart carries 7 blocks.
- Do not add a small engine shake to the cart. At 60 frames a second it reads as bumping.
- One flame is one tube shaded from a white core to a red edge. Nested solid cones hide each other.
- Desmos may be blocked. The answer box then accepts typing.
