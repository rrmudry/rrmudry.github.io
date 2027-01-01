# Wiki Evolution Log

Append-only log tracking pattern changes across recent sessions.
> Historical evolution entries prior to September 23, 2026 are archived in [logs-archive-2026.md](logs-archive-2026.md).

## 2027-01-01 — Filamech Distance & Displacement Lab: CAD Extension-Line Dimension Tool
**Patterns Updated**: `filamech-distance-lab.md`.
**Files Updated**: `filamech-distance-lab/{scene.js,check.js,physics.js,src.html,index.html}`, `filamech-distance-lab/audio/voice-scripts.json` + 4 regenerated MP3s, `tests/filamechDistanceLab.test.js`.
**Notes**: Replaced the yellow floor tape (which sat beneath the robot's feet) with a Kit Manual CAD Extension-Line Dimension Tool in both 3D Three.js and 2D fallback, plus matching CAD extension-line meter scale on Mastery Check Q4 (`Standard`). `pickClearNormal()` projects witness lines automatically onto the open side clear of the blue path and robot, displaying a crisp upright `JetBrains Mono` dimension plaque (redrawn only on `0.1 m` text change). Verified 10/10 Jest tests, all 56 MP3 clips, and HiDPI Puppeteer screenshots (3D Light, 3D Dark, 2D fallback, and Q4 SVG) with `Errors: NONE`.

## 2027-01-01 — Filamech Distance & Displacement Lab: Explicit Units, Flat CAD Vectors, 3D Paper Floor & Chromebook Opts
**Patterns Updated**: `filamech-distance-lab.md`.
**Files Updated**: `filamech-distance-lab/{scene.js,src.html,index.html}`, `filamech-distance-lab/audio/voice-scripts.json` + 12 regenerated MP3s.
**Notes**: Enforced explicit `"meters"` units in all neural voice prompts and non-breaking spaces in tables/sliders. Replaced 3D pipe/cone arrows and flagpole with crisp flat unlit CAD drafting vectors (`renderOrder` 1–7). Moved folded-paper creases & grain onto a horizontal 3D perspective tabletop plane with matching horizon fog (`alpha: false`), and added Chromebook optimizations (auto-detected `CrOS`/low-core contact shadow disc, `1024×1024` desktop shadow map, dynamic DPR scaling, reused trail geometries, idle ~20 fps & quiz-occluded 0% GPU throttling). Verified 10/10 Jest tests, static audits, and HiDPI Puppeteer screenshots (`Errors: NONE`).

## 2027-01-01 — Filamech Distance & Displacement Lab: Floor Measuring Tape & Tier Differentiation
**Patterns Updated**: `filamech-distance-lab.md`.
**Files Updated**: `filamech-distance-lab/{scene.js,physics.js,check.js,src.html,index.html}`, `filamech-distance-lab/audio/voice-scripts.json` + 8 updated/new MP3s (`56` total), `tests/filamechDistanceLab.test.js`.
**Notes**: Added an interactive calibrated 12 m yellow-and-ink floor measuring tape (both 3D Three.js raycast drag w/ East/West upright-flipping UV textures and 2D Canvas fallback) for Standard (`Periods 1–6`, guest, public) 2D walks plus calibrated SVG ruler on Mastery Check Q4 (`diag_2d`), eliminating the Pythagorean theorem barrier while keeping `a² + b² = c²` for Period 0 Honors. Added hidden-for-students `View as` switch for teacher preview (`?preview`/teacher account). Verified 10/10 Jest tests, static audits, and Puppeteer drag/switch screenshots with 0 errors.

## 2027-01-01 — Filamech Distance & Displacement Lab: Kit Manual Redesign, Voice & Robot Switcher Fix
**Patterns Updated**: `filamech-distance-lab.md`.
**Files Added/Updated**: `filamech-distance-lab/{src.html,index.html,scene.js,physics.js,check.js,voice.js}`, `filamech-distance-lab/audio/voice-scripts.json` + 52 MP3s (`andrew`/`ava`), `tests/filamechDistanceLab.test.js`.
**Notes**: Fixed robot switcher crash (stale boot `#load` progress callback inside `loadBot()`), replaced `<select>` with Kit Manual `[ ← ] [ → ]` switcher cycling all 5 kits cleanly. Redesigned in **Kit Manual Page** style (warm bone folded paper, subtle grain, tilted `FILAMECH LAB` italic lockup, `#ee4b2a` safety orange-red CTAs/displacement arrow, `#145da0` blueprint blue distance path, `alpha: true` 3D stage w/ `ShadowMaterial` floor). Rewrote copy into concise explicit Distance-first → Displacement introduction and added `edge-tts` neural voice (`Andrew`/`Ava`/`Off`). Verified 9/9 Jest tests, static audits, 0 console errors across all 5 robot swaps, and zero overflow at `1366×650` Projector mode.

## 2027-01-01 — Filamech Distance & Displacement Lab (`filamech-distance-lab/`)
**Patterns Added**: `filamech-distance-lab.md`.
**Files Added**: `filamech-distance-lab/{src.html,index.html,physics.js,check.js,scene.js,motion.js,auth.js,site.public.js,favicon.svg}`, `filamech-distance-lab/vendor/`, `tests/filamechDistanceLab.test.js`.
**Files Updated**: `.agents/wiki/index.md`, `.agents/wiki/logs.md`.
**Notes**: Built a 6-part 3D distance & displacement investigation lab using the exported Filamech `.glb` humanoids (`maintenance`, `prism`, `breakwater`, `hero`, `sleek`) and `HumanoidController`, with foot-locked waypoint walking, U-turn trail offsetting, orange displacement arrow, 2D Canvas fallback (`?flat`), High-Contrast Light/Dark/Projector modes, Google Sign-In/Firestore persistence (`unit2_distance_displacement_lab`), and 5-question SVG Mastery Check. Verified with Jest (8/8), static Firestore/CDN audits, and headless Puppeteer (0 errors in 3D and 2D fallback at `1366×768` and `1366×650`). Not yet assigned or live student-verified (`npm run verify` must run from `ryan-school`).

## 2026-12-31 — Kit manual page added to art styles
**Files Added/Updated**: `art-styles/kit-manual-page/{README.md,index.html}`, `art-styles/README.md`.
**Notes**: First whole-page style in the archive: folded paper, one safety color, ghost part drawings behind one 3D-printed model. `lineArt()` in the demo turns any Three.js part into a hidden-line drawing on a 2D canvas (shared as `art-styles/shared/line-art.js`). `watch-face.html` previews the style on a 45 mm Pixel Watch 5 screen, awake and dim. `watch/` is a Watch Face Format project for it: text is drawn from character images, and the seconds stripe is a bar sliding behind a dial with a cut-out. Builds with Ubuntu's own Android packages (no Android Studio); installed and working on a Pixel Watch 5, whose 45 mm screen is 480 x 480, not 456.

## 2026-12-31 — Truck Stop Lab: remove exit card step
**Patterns Updated**: `truck-stop-lab.md`.
**Notes**: Removed Step 7 (paper exit card / summary step) and its `exit_card` / `done_public` MP3 clips (now 32 per voice). The lab ends at Step 6 (Mastery Check), clamping any legacy saved `step: 7` to `6`, filling all 7 progress dots at 75%+, and showing a `More labs on PhysicsHero` link on public results. Rebuilt both pages and pushed `physicshero`.

## 2026-12-31 — Truck Stop Lab neural-voice reading, scaffolding, and public physicshero build
**Patterns Updated**: `truck-stop-lab.md`.
**Files Added/Updated**: `truck-stop-lab/{voice.js,site.public.js,favicon.svg,auth.js,src.html,index.html}`, `truck-stop-lab/audio/voice-scripts.json` + 68 MP3s (`andrew`/`ava`), and public `physicshero` repo (`truck-stop-lab/`, `index.html`, `README.md`, pushed at `50371ca`).
**Notes**: Added Rocket Cart Lab–style neural-voice narration (silent during drives/replay look-back), stacked hint cards with auto-open on misses, reference chips, table cell spotlights, stopwatch whole-second highlight on wrong reads, Step 1 prediction guides/ruler trend line/actual star, and Step 4 `2 lines → 1 line` concept bridge. Built sanitized public version via `scripts/inline-studio.js --public ../physicshero` with zero class/Firebase code or CSS leaks, captured 1280×720 hero `thumbnail.webp`, and verified both builds in Jest and headless Chrome.

## 2026-12-23 — Staircase Power Lab public version
**Patterns Updated**: `staircase-power-lab.md`.
**Notes**: Added an open lab, two virtual climbers to measure, and a try-at-home path with a stopwatch and safety notes for physicshero.net. The class page keeps the same boxes, checks, grading and sign-in, with a new favicon.

## 2026-12-23 — Jumpeez Pop-Up Energy Challenge public version
**Patterns Updated**: `jumpeez-lab.md` (new).
**Notes**: Added a virtual toy, meter sticks and mystery masses, an open lab and two guided paths for physicshero.net. In class, groups still pop real toys, with the same steps, teams, grading and sign-in. Roster and group code moved into a class-only file. The class page has a new favicon.

## 2026-12-23 — Rubber Band Stretch Lab public version
**Patterns Updated**: `hookes-law-lab.md`.
**Notes**: Added a virtual band, ruler and spring scale, an open lab and three guided paths for physicshero.net. In class, students still measure real bands, with the same steps, grading and sign-in. The class page has a new favicon and no longer mentions "tomorrow" or "Day 2".

## 2026-12-23 — Potential Energy Practice and Work & Simple Machines Practice public versions
**Patterns Updated**: `pe-practice-studio.md`, `machines-practice-studio.md`.
**Notes**: Three guided paths each for physicshero.net, with no open lab. The class pages keep the same questions, grading and sign-in, with new favicons and readable disabled buttons. Public labs now show whole part names on phones.

## 2026-12-23 — Cars & Horsepower public version
**Patterns Updated**: `car-horsepower-lab.md`.
**Notes**: Added an open lab and a guided lab for physicshero.net. The class page keeps the same steps, grading and sign-in, with a new favicon and a sharper picture.

## 2026-12-23 — Gravitational Potential Energy Studio public version
**Patterns Updated**: `pe-studio.md`.
**Notes**: Added an open lab (movable h = 0 line, five worlds, negative energy) and three guided paths for physicshero.net. The class page keeps the same lesson, grading and sign-in, with a new favicon.

## 2026-12-23 — Mechanical Work Studio public version
**Patterns Updated**: `work-studio.md`.
**Notes**: Added an open lab and three guided paths for physicshero.net. The class page keeps the same lesson, grading and sign-in, with a new favicon and corrected Mastery Check directions.

## 2026-12-23 — Pulleys and Ramps Lab public version and phone layout fix
**Patterns Updated**: `tradeoff-lab.md`.
**Notes**: Added an open lab and three guided paths for physicshero.net. Fixed the phone layout on both sites, where the picture covered the cards below it.

## 2026-12-23 — Coaster Forge 3D public version and phone layout fix
**Patterns Updated**: `coaster-maker.md`.
**Notes**: `coaster-maker/index.html` is now built from `src.html`. The public version has no sign-in or leaderboard. Fixed the phone layout, corrected two G-force limits in the text (5.5 to 5.8, the limit the game checks), and updated two out-of-date tests.

## 2026-12-23 — Roller Coaster Energy Lab public version and friction fix
**Patterns Updated**: `coaster-energy-studio.md`.
**Notes**: Open lab plus three guided paths for physicshero.net, reusing `assets/public-lab/`. Fixed a stall at the very top of hill A when friction was on, in both versions.

## 2026-12-23 — Kinetic Energy Crash Lab public version
**Patterns Updated**: `class-and-public-builds.md`.
**Files Added**: `assets/public-lab/`, `Unit_3/ke_crash_lab/js/{site.class,site.public,app-open}.js`, `Unit_3/ke_crash_lab/favicon.svg`.
**Notes**: First Unit 3 studio with a physicshero.net version: an open lab plus three guided paths. The start screen in `assets/public-lab/` is meant for the other Unit 3 studios too. The class version keeps its sign-in, grading and certificate.

## 2026-12-22 — Class and public builds from one lab source
**Patterns Added**: `class-and-public-builds.md`. **Patterns Updated**: `rocket-cart-lab.md`.
**Notes**: `scripts/inline-studio.js` can now build a public page for physicshero.net from the same `src.html`. The Rocket Cart Lab is the first lab to use it.

## 2026-12-17 — Santa's Workshop (`Santas_Workshop/`) 128 BPM Festival EDM Music Overhaul
**Patterns Updated**: `santas-workshop.md`.
**Files Updated**: `Santas_Workshop/src/audio/SoundManager.js`, `Santas_Workshop/src/game/GameEngine.js`, `Santas_Workshop/dist/`, `partials/footer.html`.
**Notes**:
- Replaced the slow ~86 BPM winter music-box loop in `SoundManager.js` with a sample-accurate lookahead 128 BPM Festival EDM Carol of the Bells sequencer modeled directly on `trailer/dubstep-score.wav` (`Dm → C → Bb → A` progression, four-on-the-floor kick + sidechain-pumped bus, concert-hall shimmer reverb, octave-bouncing sub/saw bassline, layered festival claps, offbeat sleigh bells, pumping supersaw chords, soaring detuned lead, and bright carillon bells).
- Wired `sound.setWaveActive(active, isBoss)` in `GameEngine.js` so between-wave prep plays the breezy breakdown groove, launching a wave triggers a drop impact into the full festival drop, and boss waves escalate to double-pumping bright supersaws and `CAROL_PEAK` leads. Rebuilt `Santas_Workshop/dist/` via `vite build`.

## 2026-12-17 — Standalone Tank Royale (`tank-royale/`) with 3s Countdown & Co-op Crew Mode
**Patterns Added**: `tank-royale.md`.
**Files Added/Updated**: `tank-royale/index.html`, `tank-royale/host.html`, `tank-royale/css/style.css`, `tank-royale/js/tanks.js`, `tank-royale/js/host.js`, `tank-royale/js/player.js`, `tank-royale/js/mock-firebase.js`, `firestore.rules`, `database.rules.json`, `games.html`, `partials/footer.html`, `.agents/wiki/patterns/tank-royale.md`, `.agents/wiki/index.md`.
**Notes**:
- Spun Tank Royale out of `launch/` into its own standalone classroom game (`tank-royale/`) with dedicated `tank_rooms` (Firestore) and `tank_live` (RTDB) rules deployed to `site-6e500`.
- Added a 3-second map-load countdown (`3 → 2 → 1 → GO!`) with pulsing spotlight rings around human tanks and live turret-wiggle preview while locking movement/firing until GO.
- Built 2-player Co-op Crew mode (1 Driver + 1 Shooter per tank) with role-preference matching, lobby team cards & Shuffle Teams, Bot Co-Pilot fallback for odd player counts, automatic Driver ↔ Shooter role swapping between rounds, and dedicated single-purpose Driver/Shooter controllers.

## 2026-12-15 — Santa's Workshop (`Santas_Workshop/`) Chromebook Performance Optimization
**Files Updated**: `Santas_Workshop/src/styles/main.css`, `Santas_Workshop/src/entities/EnemyModels.js`, `Santas_Workshop/src/entities/Enemy.js`, `Santas_Workshop/src/entities/TowerModels.js`, `Santas_Workshop/src/entities/Tower.js`, `Santas_Workshop/src/scene/WorldBuilder.js`, `Santas_Workshop/src/game/Effects.js`, `Santas_Workshop/src/game/GameEngine.js`, `Santas_Workshop/src/ui/UIManager.js`, `Santas_Workshop/index.html`, `Santas_Workshop/dist/`.
**Notes**:
- Removed CSS `backdrop-filter: blur(...)` over the live WebGL `<canvas>` (eliminating per-frame Chromium framebuffer readback/blur stalls on ChromeOS).
- Added prototype caching + `mergeGeometries` batching in `EnemyModels.js` (merging static enemy sub-meshes by material into 2–4 draw calls per enemy instead of 20–40, converting `MeshStandardMaterial` → `MeshLambertMaterial`, and sharing cached geometries/materials across spawns).
- Shared flying shadow & HP bar geometries/materials in `Enemy.js`, converted `TowerModels.js` `MATS` to cached `MeshLambertMaterial` singletons (guarded from disposal in `Tower.js`), replaced both `WorldBuilder.js` `PointLight`s with additive ground glow discs, and switched terrain/path/tree/projectile materials to `MeshLambertMaterial`/`MeshBasicMaterial`.
- Added auto-detected Chromebook Fast Mode (`CrOS` or `hardwareConcurrency <= 4`, plus HUD `⚡ Fast` / `✨ High` toggle persisted in `localStorage`): disables MSAA & real-time shadow maps, caps pixel ratio at `0.9`, reduces snowfall draw range (`360 → 110`), and tightens `EffectsManager` caps. Rebuilt `Santas_Workshop/dist/` via `vite build`.

## 2026-12-14 — Stuffy Adoption Raffle Website (`stuffy-raffle/`)
**Patterns Followed**: `firebase-auth-gotchas.md`, `classroom-projection-and-high-contrast-theming.md`.
**Patterns Added**: `stuffy-raffle.md`.
**Files Added/Updated**: `stuffy-raffle/index.html`, `stuffy-raffle/styles.css`, `stuffy-raffle/app.js`, `stuffy-raffle/stuffies.js`, `stuffy-raffle/images/.gitkeep`, `firestore.rules` (Section 18), `sync-classroom/student-rules-check.js`, `.agents/wiki/patterns/stuffy-raffle.md`, `.agents/wiki/index.md`.
**Notes**:
- Built `stuffy-raffle/` for students (`@orangeusd.org`) to allocate 5 virtual raffle tickets across stuffed animals (stacked on 1 or spread across up to 5) and for Mr. Mudry to upload photos directly in-app (bulk `<canvas>` JPEG resize -> `stuffy_raffle_items/{id}`) or via `stuffy-raffle/images/` + `stuffies.js`.
- Enforced ticket caps and open/closed lock in deployed `firestore.rules` via a `slots` array (`slots.size() <= raffleMaxTickets()`), with student-only `stuffy_raffle_entries/{studentId}` reads/writes and admin-only `list` and live listeners.
- Verified with `node --check`, `scripts/audit-firestore-rules-coverage.js`, `scripts/audit-web-filter-cdn.js`, and a live real-student-token Firestore rules check (including negative controls for 6-slot tampering, cross-student reads, listing entries, config writes, and private `draw_results`).
- Renamed & web-optimized all 50 photos in `stuffy-raffle/images/Stuffies/` (49 distinct listings in `stuffies.js` + tag photo `06-pet-simulator-purple-bat-tag.jpg`), and added `stuffy_raffle_tallies/{uid}` (deployed in `firestore.rules`) so students see live, anonymous per-item ticket & student counts and can sort by Fewest/Most Tickets.

## 2026-12-13 — Unit 3 Week 4 Plan Update & Car Hill-Climb & Horsepower Lab (`Unit_3/car_horsepower_lab`)
**Patterns Followed**: `student-app-standards.md`, `staircase-power-lab.md`, `classroom-projection-and-high-contrast-theming.md`, `firebase-auth-gotchas.md`.
**Patterns Added**: `car-horsepower-lab.md`.
**Files Added**: `Unit_3/car_horsepower_lab/{src.html,index.html,css/style.css,js/physics.js,js/app.js,js/auth.js}`, `admin/car_horsepower_lab_monitor.html`, `tests/carHorsepowerLab.test.js`, `assets/images/power_work_time_bellringer_dec14.svg`.
**Files Updated**: `assets/lessons-data.js` (Days 16–18), `Unit_3/outline.md` (Week 4), `partials/footer.html`, `.agents/wiki/index.md`.
**Notes**:
- Built a standalone interactive **Car Hill-Climb & Horsepower Lab** (`unit3_car_horsepower_lab`) for Period 1 (and any student needing a non-physical alternative to the Staircase Power Lab), keeping `Unit_3/staircase_power_lab/` untouched for Periods 0 and 2–6.
- Updated Unit 3 Days 16–18 to eliminate duplication with Day 12's 3D Roller Coaster Lab: Day 16 = Mechanical Power (Staircase Power Lab for P0/P2–6, Car Hill-Climb & Horsepower Lab for P1), Day 17 = Coaster Forge 3D Engineering Design Challenge, Day 18 = Unit 3 Capstone Mastery Check ahead of Dec 17–18 Launch Party minimum days.
- Verified with `npx jest tests/carHorsepowerLab.test.js` (5/5 passed), `audit-firestore-rules-coverage.js`, `audit-web-filter-cdn.js`, and `npm run verify -- --id unit3_car_horsepower_lab --app Unit_3/car_horsepower_lab` (Steps 2–6 green including live Period 0 and Period 1 student token tests against deployed Firestore rules).

## 2026-12-12 — Shared Device Check for Student Studios
**Patterns Updated**: `student-app-standards.md`, `.agents/skills/create-student-webapp/SKILL.md`.
**Files Added**: `assets/device-id.js`, `admin/device_monitor.html`, `tests/deviceId.test.js`.
**Files Updated**: 41 student studio pages (Unit 2, Unit 3 and the calculator apps; inlined studios rebuilt), `admin/index.html`.
**Notes**:
- Each browser gets a random device ID kept in that browser. The script adds the device ID, device type, screen size and time zone to every student save in `student_results`, `practice_results` and `physics_labs`, and never touches other collections. A one-line notice on the sign-in screen tells students the page records which device they use.
- Verified with `tests/deviceId.test.js` and a live save as a synthetic student against the deployed rules.

## 2026-12-10 — Jumpeez Lab Shared Group Data Import (`jumpeez_groups`)
**Patterns Followed**: `firebase-auth-gotchas.md`, `student-app-standards.md`.
**Files Updated**: `firestore.rules`, `Unit_3/jumpeez_lab/js/auth.js`, `Unit_3/jumpeez_lab/js/app-core.js`, `Unit_3/jumpeez_lab/js/app-setup.js`, `Unit_3/jumpeez_lab/css/style.css`, `Unit_3/jumpeez_lab/index.html`, `sync-classroom/student-rules-check.js`, `partials/footer.html`.
**Notes**:
- Added a hardened `jumpeez_groups/{groupId}` collection (`<period>_<leaderId>`, validated via `isValidJumpeezGroup` authored by `firestore-rules-author`, deployed to Firestore) storing sanitized Parts 1–4 shared lab data only (no individual grades or Mastery Check answers).
- Backfilled all 50 active Jumpeez lab groups from Dec 10 into `jumpeez_groups`, and added automatic group-match detection plus a period group picker on Team Check-In (`s_team`) so every student (including teammates whose leader forgot to add them) can load their group's measurements and graph on their own login, pick up where the group left off, and finish the Mastery Check individually.
- Verified with `npx jest tests/jumpeezLab.test.js` (12/12), `audit-firestore-rules-coverage.js`, headless Chrome E2E group-import test, and `npm run verify -- --id unit3_day14_jumpeez_lab --app Unit_3/jumpeez_lab` (all checks green).

## 2026-12-08 — Fix Desmos "Use calculator answer" Paste Bug in Roller Coaster Energy Lab
**Patterns Updated**: `coaster-energy-studio.md`.
**Files Updated**: `Unit_3/coaster_energy_studio/js/physics.js`, `Unit_3/coaster_energy_studio/index.html`, `tests/coasterEnergyStudio.test.js`.
**Notes**:
- Root cause: `CE.chainWork(lines)` checked `l.hasOp` and `l.hasSqrt`, which `window.Engine.parseCalc` never sets (it returns `{ value, nums, fns, latex }`). As a result, clicking the purple `📥 Use calculator answer` button always failed with `"Show your calculation step in the calculator (not just a single number)."`
- Updated `CE.chainWork(lines)` to chain reused multi-line `nums`/`fns` and derive `hasOp` (`fns.length > 0 || nums.length > 1`) and `hasSqrt` (`fns.includes('sqrt')` or `^{0.5}`/`^{1/2}`), rebuilt `Unit_3/coaster_energy_studio/index.html`, and added unit tests covering single-line, multi-line, bare-number, and square-root expressions.
- Enlarged the floating Desmos calculator panel (`width: 29rem`, `--calc-height: clamp(24rem, calc(100vh - 18rem), 36rem)`, `25rem` on short/tiny Chromebook viewports), switched Desmos `fontSize` from `LARGE` to `MEDIUM`, and triggered `desmos.resize()` on open and window resize so the expression/answer area is never squished above the keypad.

## 2026-12-08 — Fix `serverTimestamp()` JSON-Sanitization Bug Blocking Rec-IGNITION
**Patterns Updated**: `firebase-auth-gotchas.md`.
**Files Updated**: `Unit_3/coaster_energy_studio/js/auth.js`, `Unit_3/coaster_energy_studio/index.html`, `Unit_3/jumpeez_lab/js/auth.js`, `Unit_3/jumpeez_lab/index.html`.
**Notes**:
- Root cause: both `coaster_energy_studio/js/auth.js` and `jumpeez_lab/js/auth.js` placed `updatedAt: firebase.firestore.FieldValue.serverTimestamp()` inside `this.sanitize(...)` (`JSON.parse(JSON.stringify(...))`), which flattened the sentinel into a plain Map `{ _methodName: "FieldValue.serverTimestamp" }`. Because Firestore `where('updatedAt', '>=', Date)` ignores non-Timestamp maps, Rec-IGNITION missed all submissions from `unit3_day12_coaster_energy_studio`.
- Moved `payload.updatedAt` and `payload.timestamp` assignment after `this.sanitize(...)`, added `quiz_history` (plus `maxScore`/`isCompleted` in `jumpeez_lab`), rebuilt both inlined `index.html` files via `scripts/inline-studio.js`, and backfilled real Firestore `Timestamp` + `quiz_history` values onto the 9 existing Period 0 `unit3_day12_coaster_energy_studio` docs (and 1 `unit3_day14_jumpeez_lab` doc).

## 2026-12-04 — Standalone Duck Hunt Eye-Gaze Calibration Screen for THE_PROCTOR
**Files Added**: `admin/THE_PROCTOR/duck_hunt_calibration.html`.
**Notes**:
- Built a standalone, zero-asset HTML5 Canvas + Web Audio + **720p MediaPipe FaceLandmarker (`@mediapipe/tasks-vision@0.10.14`, 478-point iris + ARKit eye-gaze blendshapes)** calibration game (`admin/THE_PROCTOR/duck_hunt_calibration.html`) modeled after classic Duck Hunt.
- Upgraded to a **9-zone 3×3 calibration wave** combining grass-launched ducks (center, low-left, low-center, low-right) and side-entry swoopers (top-left, top-center, top-right, mid-left, mid-right).
- **Eye-Tracking Accuracy Fixes**:
  - Added **z-score feature standardization** before Ridge Regression (raw `irisY` variance is ~150× smaller than `blendY`, so unstandardized ridge regularization previously zeroed out iris weights).
  - Replaced unstable eyelid-ratio `lidY` with **aspect- & head-roll-corrected iris coordinates** relative to rigid eye corners (`33/133`, `362/263`), paired with MediaPipe eye-gaze blendshapes (`eyeLookUp/Down/In/Out`), head pose compensation (`headYaw`, `headPitch`, `faceScale`), and blink filtering (`eyeBlink > 0.38`).
  - Switched from noisy pre-shot cursor-chasing samples to **0.42s shocked-duck fixation sampling** (with a pulsing progress ring around the frozen duck) so eyes are locked dead-center on the exact target coordinates.
  - Added a **One-Euro Filter** for smooth fixation + zero-lag saccade snaps, defaulted Live Test to **HYBRID (EYES + HEAD COMP)** with an `EYE-ONLY` toggle, and added **Click-to-Refine** (stare at any target in Live Test and click it to add a weighted fixation point and retrain in `< 1 ms`).
- Verified JS syntax and passed `scripts/audit-web-filter-cdn.js` with zero `unpkg.com` / Babel flags.

## 2026-12-03 — Differentiated Unit 3 Potential Energy Quiz & Reference Graphs in THE_PROCTOR
**Patterns Followed**: `proctor-assessment-question-bank.md`, `student-app-standards.md`, `classroom-projection-and-high-contrast-theming.md`.
**Patterns Updated**: `proctor-assessment-question-bank.md`.
**Files Added/Updated**: `admin/THE_PROCTOR/THE_PROCTOR_TEMPLATE.html`, `admin/THE_PROCTOR/THE_PROCTOR_BETA.html`, `student_dashboard.html`, `admin/question_editor.html`, `scripts/generate_pe_quiz_svgs.js`, `assets/images/proctor_pe_quiz/*.svg` (19 SVGs), `admin/scripts/populate_pe_quiz.js`.
**Notes**:
- Upgraded `THE_PROCTOR` (`THE_PROCTOR_TEMPLATE.html` & `THE_PROCTOR_BETA.html`) to support automatic class-level differentiation (`tiers` + `max_questions_by_tier` resolved from `roster/{id}.class_period`: `0 → honors`, `1–3 → conceptual`, `4–6 → cp`), reference `<figure>` images (`image_url`, `image_alt`, `image_caption`), discrete `vars[].values` lists, floating-point-safe `min/max/step`, and custom `config.distractors` expressions in `processDynamicQuestions()`.
- Fixed Period `0` falsy lock checks in `THE_PROCTOR_TEMPLATE.html`, `THE_PROCTOR_BETA.html`, and `student_dashboard.html` (`studentPeriod !== null`), and serialized `fetchAssessmentConfig()` before `fetchQuestions()` to eliminate the config race condition.
- Added tier filtering, tier checkboxes, and image URL/alt/caption preview fields to `admin/question_editor.html` and a 1-click tier preview bar (`Conceptual`, `CP`, `Honors`) to `THE_PROCTOR_BETA.html`.
- Generated 19 high-contrast SVG reference diagrams & graphs (`assets/images/proctor_pe_quiz/`) and seeded `unit3_potential_energy_quiz` with 41 questions (`12` Conceptual with 12/12 images, `14` CP with 13/14 images, `15` Honors with 14/15 images; `g = 10 m/s²`, zero LaTeX).

## 2026-12-02 — Rec-IGNITION Collectible Zine Thermal Stickers
**Files Updated**: `admin/Rec-ignition/rec-ignition.html`.
**Notes**:
- Redesigned 2" × 29mm Brother QL-710W monochrome thermal stickers from plain emoji + generic text into a **Collectible Zine Mix**: 12 crisp black-and-white hand-crafted SVG ink doodles (`S1#01`–`S1#12`, e.g., Goggled Cat, Turbo Snail, Space Duck, Crowned Frog, Cool Newton Apple, Buff Potato, Wizard Owl, Victory Raccoon, Abduction UFO, Rocket Pup, Chill Cactus, Cookin' Toaster), 4 rotating monochrome frames (Official Rubber Stamp, Admit-One Ticket Stub, Caution Hazard Label, Indie Zine Burst), witty rotating quip pools per trigger, badge-first layout with activity & date tucked in fine print, collectible serial + rarity tags (`SERIES 1`, `★ UNCOMMON`, `★★ RARE`, `✦ LEGENDARY`), and a persistent `🎲 Shuffle` button on every card.
- Switched `.label` layout to `em`-proportional scaling (`print-color-adjust: exact`) so the 1.25× on-screen preview and 2" × 29mm thermal print match 1:1.

## 2026-12-02 — Potential Energy Practice (`Unit_3/pe_practice`) Retry Lockout Fix
**Patterns Updated**: `pe-practice-studio.md`.
**Files Updated**: `Unit_3/pe_practice/js/app-parts.js`, `Unit_3/pe_practice/js/app-core.js`, `Unit_3/pe_practice/index.html`.
**Notes**:
- Fixed a retry lockout bug in `deal(pg, d)` where `d.bad` (and `d.calcStage`) were not reset to `null`/`false` when clicking `Try new numbers ▶` after a missed attempt on `line_interact`, `scatter_pick`, or `scatter_plot` pages.
- Added `#btnCheckLine` to the Enter-key handler in `app-core.js` and rebuilt `Unit_3/pe_practice/index.html` (`tests/pePractice.test.js` 9/9 passed).

## 2026-12-01 — Potential Energy Practice (`Unit_3/pe_practice`) — Interactive Graphs & Equations
**Patterns Followed**: `student-app-standards.md`, `machines-practice-studio.md`, `pe-studio.md`, `hookes-law-lab.md`, `classroom-projection-and-high-contrast-theming.md`.
**Patterns Added**: `pe-practice-studio.md`.
**Files Added/Updated**: `Unit_3/pe_practice/` (`src.html`, `css/style.css`, 14 JS modules, built `index.html`), `admin/pe_practice_monitor.{src.html,html}`, `admin/sprint_progress_3d.html`, `tests/pePractice.test.js`, `.agents/wiki/patterns/pe-practice-studio.md`, `.agents/wiki/index.md`.
**Notes**:
- Built Unit 3 Day 8 practice (`unit3_day8_pe_practice`) uniting gravitational (`PE_g = m · g · h`) and elastic (`PE_s = ½ · k · x²`) potential energy with minimal reading load and interactive graphs (draggable column heights, clickable dual-energy columns, line/parabola readouts & Rise/Run triangles, `F–x` triangle area shading, interactive scatterplots, click-grid dot plotting, and Honors linearized `PE_s` vs `x²`).
- Reuses Desmos work checking (`Engine.readCalculator` + flexible `0.5` / `1/2`, `^2`, and `\sqrt` checks), native `<dialog id="loginGate">`, High-Contrast Light/Dark/Projector modes, `MUD-PEP-` PDF certificate, and live class progress monitor.

## 2026-12-01 — Classroom Chess Arena (`chess/`) iOS Safari Online Lobby Fix
**Patterns Updated**: `classroom-chess-arena.md`.
**Files Added/Updated**: `chess/js/firebase-bridge.js`, `chess/index.html`, `chess/js/app.js`, `chess/js/audio.js`, `partials/footer.html`.
**Notes**:
- Replaced Firebase `10.8.0` compat `<script>` tags with modular Firebase `10.14.1` (`chess/js/firebase-bridge.js`) exposing a `window.firebase` compat facade configured with zero IndexedDB (`initializeAuth` using `browserLocalPersistence` → `browserSessionPersistence` → `inMemoryPersistence`, `initializeFirestore` using `memoryLocalCache()`), plus `experimentalForceLongPolling: true, useFetchStreams: false` on Apple WebKit (`experimentalAutoDetectLongPolling: true` elsewhere).
- Added `withTimeout` wrappers and TDZ-safe `onAuthStateChanged` cleanup in `chess/js/app.js`, surfaced visible error codes in `openGamesList`/`liveMatchesList`, wrapped `chess/js/audio.js` `localStorage.getItem` in `try/catch`, and cache-busted local assets (`?v=20261201-ios`).

## 2026-12-01 — Terminal Velocity Lab (`skydiving-game/`) Full Rebuild
**Patterns Followed**: `student-app-standards.md`, `tradeoff-lab.md`, `cast-aligned-webapp-design.md`, `classroom-projection-and-high-contrast-theming.md`, `firebase-auth-gotchas.md`.
**Patterns Added**: `terminal-velocity-lab.md`.
**Files Updated**: `skydiving-game/src.html`, `skydiving-game/index.html`, `skydiving-game/css/style.css`, `skydiving-game/js/*.js`, `games.html`, `tests/terminalVelocityLab.test.js`.
**Notes**:
- Replaced the legacy `skydiving-game/` arcade game with a full CAST-aligned Terminal Velocity Lab (`ASSIGNMENT_ID = 'terminal_velocity_lab'`, inline-built via `scripts/inline-studio.js`).
- Added RK4 freefall & mid-air chute-pull simulation (`g = 10 m/s²`), side-by-side pictorial + Free-Body Diagram, 2.5× magnifying loupe dials (`v` and `F_drag`), live `v–t`/`F–t`/`a–t` motion graphs, `v<sub>t</sub> vs m`/`v<sub>t</sub>² vs m`/`v<sub>t</sub> vs Area` student data graphs, 3-tier differentiated analysis + Predict & Test + Mastery Check, Desmos calculator work-checking, PDF certificate (`MUD-TV-`), and Google Sign-In / Firestore sync.

## 2026-12-01 — Hooke's Law Lab (`Unit_3/hookes_law_lab`) Real-Data Tolerance Widening
**Patterns Updated**: `hookes-law-lab.md`.
**Files Updated**: `Unit_3/hookes_law_lab/js/physics.js`, `Unit_3/hookes_law_lab/index.html`, `tests/hookesLawLab.test.js`.
**Notes**:
- Widened 2-band stiffness upper bound from `3.5 × k₁` to `Math.max(6.5 × k₁, 250)` N/m (and lower bound to `1.05 × k₁`), 1-band upper bound to `220` N/m, and minimum length step from `0.3 cm` to `0.1 cm` so genuine low-force readings (e.g. `1 cm` stretch at `1 N` with 2 bands) are never falsely rejected while still catching unit/subtraction errors.
- Fixed trendline rendering (`linFit` + `intercept` support in `scene-graph.js`, `app-graph.js`, and `Q.readLine`) so lines of best fit use actual `y = m·x + b` instead of forcing through `(0, 0)` when real rubber bands have small pre-tension intercepts.
- Ported the taller Desmos `#calcPanel` layout from `machines_practice` (`Use calculator answer` docked in `.calc-head`, `--calc-height: clamp(23rem, calc(100vh - 22.5rem), 36rem)`, `21rem` in `html.short`, medium font size, and `requestAnimationFrame(() => desmos.resize())`) so the expression display never squishes.

## 2026-11-30 — Unit 3 Day 6 Rain-Day Pivot: Gravitational Potential Energy Studio for All Classes
**Patterns Updated**: `pe-studio.md`.
**Files Updated**: `assets/lessons-data.js`, `Unit_3/outline.md`, `partials/footer.html`.
**Notes**:
- Postponed the outdoor Staircase Mechanical Power Lab due to rain and switched Day 6 (`2026-11-30`) on the Unit 3 dashboard and course outline to `Unit_3/pe_studio/index.html` for all classes (Periods 0–6). `Unit_3/pe_studio` already differentiates automatically across Conceptual (P1–3), CP (P4–6), and Honors (P0).

## 2026-11-30 — Classroom Chess Arena Open Lobby (No Google Login Required)
**Patterns Followed**: `classroom-chess-arena.md`, `classroom-projection-and-high-contrast-theming.md`, `firebase-auth-gotchas.md`.
**Patterns Updated**: `classroom-chess-arena.md`, `.agents/wiki/index.md`.
**Files Updated**: `chess/index.html`, `chess/css/style.css`, `chess/js/app.js`, `chess/js/mock-firebase.js`, `firestore.rules`, `games.html`, `partials/footer.html`.
**Notes**:
- Removed the `@orangeusd.org` Google Sign-In gate, roster lookups, period filters, and `chess_players` leaderboard from `chess/`, rebuilding `#viewLounge` to mirror Broadside (`battleship/`): player display name (`localStorage`), **Start a New Game** with 5-letter room code Waiting Room, live **Open Games** list, 5-letter room code join form, **Live Games** watch/resume list, 15s heartbeats, auto-resume, and in-place rematch (`round` increment + swapped colors).
- Switched online gameplay to an isolated named Firebase app (`'chess'`) with Anonymous Auth writing to a dedicated `chess_games/{code}` collection (Section 16 in `firestore.rules`), keeping legacy `chess_players` and `chess_matches` (which hold historical student PII) locked to `isSchoolUser()`/`isAdmin()`.
- Updated `chess/js/mock-firebase.js` for anonymous two-tab testing with dot-path `update()` (`setPath`), and updated `games.html` + `partials/footer.html`.

## 2026-11-29 — Staircase Mechanical Power Lab (1-Page Worksheet + Live Data & Calculation Audit)
**Patterns Followed**: `student-app-standards.md`, `low-stress-worksheet-skill.md`, `classroom-projection-and-high-contrast-theming.md`, `firebase-auth-gotchas.md`.
**Patterns Added**: `staircase-power-lab.md`.
**Files Added**: `Unit_3/worksheets/Staircase_Power_Lab.{html,pdf}`, `Unit_3/staircase_power_lab/` (`src.html`, `css/`, `js/`, built `index.html`), `admin/staircase_power_lab_monitor.{src.html,html}`, `tests/staircasePowerLab.test.js`, `.agents/wiki/patterns/staircase-power-lab.md`.
**Files Updated**: `admin/sprint_progress_3d.html`, `assets/lessons-data.js`, `Unit_3/outline.md`, `partials/footer.html`, `.agents/wiki/patterns/assignment-registry.md`, `.agents/wiki/index.md`.
**Notes**:
- Created a clean 1-page printable clipboard lab sheet (`Staircase_Power_Lab.pdf`, dated Nov 30, 2026, zero Thanksgiving text, zero visible `Honors` label) paired with an interactive real-time audit webpage (`unit3_staircase_power_lab`) with floating Desmos Scientific Calculator for Periods 0 & 4–6 while Periods 1–3 run `Unit_3/pe_studio/`.
- Audits both physical plausibility (lbs vs kg, cm vs m stair riser, integer step count, `0.8–180 s` climb time, `≤ 3.5 m/s` vertical speed, Slow > Normal > Fast pace order) and every student calculation (`F<sub>g</sub>`, `h<sub>total</sub>`, `W`, constant `W` across trials, `P = W ÷ t`, `hp = P ÷ 746`, LED bulbs, plus Period 0 `v<sub>y</sub>` & `F<sub>g</sub> · v<sub>y</sub>`) without auto-filling answers, logging mistakes and self-corrections to the live teacher monitor.
- Scheduled in Classroom for Periods 0, 4, 5, 6 (Mon 11/30 Regular Bell Schedule starts, due Tue 12/01 6:00 PM PST) and passed `npm run verify -- --id unit3_staircase_power_lab --app Unit_3/staircase_power_lab`.

## 2026-11-29 — Unit 3 Day 6 Gravitational Potential Energy Studio
**Patterns Followed**: `student-app-standards.md`, `work-studio.md`, `cast-aligned-webapp-design.md`, `classroom-projection-and-high-contrast-theming.md`, `firebase-auth-gotchas.md`.
**Patterns Added**: `pe-studio.md`.
**Files Added**: `Unit_3/pe_studio/` (`src.html`, `css/`, `js/`, built `index.html`), `admin/pe_studio_monitor.{src.html,html}`, `tests/peStudio.test.js`, `.agents/wiki/patterns/pe-studio.md`.
**Files Updated**: `admin/sprint_progress_3d.html`, `assets/lessons-data.js`, `Unit_3/outline.md`, `partials/footer.html`, `.agents/wiki/index.md`.
**Notes**:
- Built the three-tier investigation studio (`unit3_day6_pe_studio`) for `PE<sub>g</sub> = m × g × h` and `h = 0` reference-level invariance: interactive `h = 0` drag demos + `+ΔPE<sub>g</sub>` / `0 J` / `−ΔPE<sub>g</sub>` scenes, hoist trials reading the mass dial, vertical tape, and energy meter, `PE<sub>g</sub>` vs `h` graphing (ratio tables for Conceptual P1–3, slope → `mass` for CP P4–6, mystery-world lander slope → `g` for Honors P0), untested-height prediction & verification lift, 6/8/9 Desmos problems, Mastery Check, and `MUD-PE-` certificate.
- Verified with Jest (`tests/peStudio.test.js`, 19/19 passed), headless Chrome E2E across all three tiers (`10.0/10`, `0` console errors, `0` overflow at `1366×650` and `1366×768`), `audit-firestore-rules-coverage.js`, `audit-web-filter-cdn.js`, and `npm run verify -- --id unit3_day6_pe_studio --app Unit_3/pe_studio`.
- Scheduled in Classroom for Periods 1, 2, 3 (Mon 11/30 Regular Bell Schedule starts, due Tue 12/01 6:00 PM PST), linked on Day 6 in `assets/lessons-data.js` and `Unit_3/outline.md`, and saved OHS Monday/Friday Regular Bell Schedule in `assignment-registry.md`.

## 2026-11-20 — Thanksgobbling (`thanksgobbling/`) Stylized QR Join Card
**Patterns Updated**: `thanksgobbling-game.md`.
**Files Added/Updated**: `thanksgobbling/qr-join.svg`, `thanksgobbling/index.html`.
**Notes**:
- Generated a self-contained, stylized Thanksgiving QR code (`thanksgobbling/qr-join.svg`, ISO 18004 Version 5-H, cranberry/pumpkin finder eyes, espresso rounded modules, and pumpkin pie center emblem) verified via Puppeteer + `html5-qrcode` to decode cleanly to `https://rrmudry.github.io/thanksgobbling/`.
- Added the clickable `.qr-join` card to both the Main Menu (`#title`) and Pause Menu (`#pause`) with a tap-to-enlarge `#qrModal` dialog for easy classroom/projector scanning.

## 2026-11-19 — Work & Simple Machines Practice (`Unit_3/machines_practice`) Full-Screen Recommendation
**Patterns Updated**: `machines-practice-studio.md`.
**Files Updated**: `Unit_3/machines_practice/src.html`, `Unit_3/machines_practice/css/style.css`, `Unit_3/machines_practice/js/app.js`, `Unit_3/machines_practice/index.html` (via `scripts/inline-studio.js`).
**Notes**:
- Added a full-screen recommendation tip on the sign-in gate (`<dialog id="loginGate">`), a dismissible high-contrast top banner (`#fsBanner`) shown upon starting whenever the app is not in full screen (with one-click `Go full screen` button and Chromebook `⛶` key hint), and a persistent `#btnFull` header toggle that automatically triggers `smpFit()` and `desmos.resize()`.
- Added a teacher-only `🗑 Reset my data` button (`#btnResetTeacher`, visible only when `prof.teacher || prof.preview`) backed by `PracticeAuth.resetState(fresh)` to clear only the teacher's own local and Firestore progress.

## 2026-11-18 — Pulleys and Ramps Lab (`Unit_3/tradeoff_lab`) Tapping & Green Zone Tuning
**Patterns Updated**: `tradeoff-lab.md`.
**Files Updated**: `Unit_3/tradeoff_lab/js/app.js`, `Unit_3/tradeoff_lab/js/scene.js`, `Unit_3/tradeoff_lab/index.html` (via `scripts/inline-studio.js`).
**Notes**:
- Increased `N_PER_TAP_RATE` from `35` to `55` N per tap/s so heavier loads (up to 24 kg = 240 N on 1 rope) only need ~4.4 taps/s instead of ~6.9 taps/s.
- Widened the green hold zone (`ZONE_TOL` / `band`) from `±0.12 m` to `±0.20 m` around the 1.5 m hold line in both `app.js` and `scene.js` (with `maxRope` ceiling bumped to `h + 0.28 m`), lowered `HOLD_T` from `1.5 s` to `1.2 s`, and changed out-of-zone hold progress to decay (`-1.5 * dt`) rather than resetting to `0` on a 1-frame dip.

## 2026-11-18 — Classic 1-Page 3×4 Open-Box Grid Worksheet Standard & Unit 3 Day 2/Day 4 Rebuild
**Patterns Updated**: `low-stress-worksheet-skill.md` (`.agents/wiki/patterns/low-stress-worksheet-skill.md`), `.agents/skills/low-stress-worksheet/SKILL.md`.
**Files Updated**: `Unit_3/worksheets/Day2_Work_Calculation_Practice.{html,pdf}`, `Unit_3/worksheets/Day4_Force_Distance_Data_Analysis_CER.{html,pdf}`, `assets/lessons-data.js`, `Unit_3/outline.md`, `partials/footer.html`.
**Notes**:
- Adopted the teacher's historical `Work and Energy Review` (`P106`) layout as the **default standard for calculation practice and review worksheets**: single US Letter page, `Name/Date/Period` top line, navy serif title (`#2b4c7e`) with double blue rule (`#4a7ebb`), a clean 3×4 `1px`-bordered black grid (`height: 2.12in` per cell, `9.5pt` Arial), numbered 2–3 sentence word problems at the top of large open white boxes (zero fill-in-the-blank lines, badges, or clutter), and bottom-left page code (`P302`, `P304`) with `Use g = 10 m/s²`.
- Rebuilt Day 2 (`P302`: *Mechanical Work Practice*, 12 problems across `W = F · d`, `W = m · g · h`, net work, multi-stage lifting, and zero-displacement) and Day 4 (`P304`: *Work and Simple Machines Practice*, 12 problems across pulley `W/F/d`, ideal ramp trade-offs `F_pull · d_ramp = m · g · h`, mechanical advantage `MA`, rough-ramp friction loss, and ideal work conservation).
- Verified `Pages: 1` for both PDFs via `pdfinfo`, visually inspected both rendered PNGs (`150 DPI`), and synced curriculum references across `assets/lessons-data.js` and `Unit_3/outline.md`.

## 2026-11-16 — Unit 3 Day 2 Mechanical Work Studio
**Patterns Followed**: `student-app-standards.md`, `centripetal-force-lab.md`, `cast-aligned-webapp-design.md`.
**Patterns Added**: `work-studio.md`.
**Files Added**: `Unit_3/work_studio/` (src, js, css, built index), `admin/work_studio_monitor.{src.html,html}`, `tests/workStudio.test.js`.
**Files Updated**: `admin/sprint_progress_3d.html`, `.agents/wiki/index.md`.
**Notes**:
- Investigation studio for W = F × d: a simple direction check (watch the scene, tap +W / 0 J / −W on the work meter), five or six trials reading a tape, spring scale and work meter, W against d graph from the student's own table, a tested prediction, three problems on the calculator and a Mastery Check with a 0 J Day 1 callback.
- Visual & scaffolding upgrade: added warehouse test-bay backdrop (`bayBackdrop`), instrument console framing + loupe crosshair + live force/distance track bar (`scene.js`), fixed hoist rope-tail vs. ruler overlap + `100 N` tension badge, added 4-way clickable compass targets + `90°` perpendicular badge on FBD, Rise/Run (`Δd`, `ΔW`) slope triangle on `Find the slope`, and vertical `readX` guide on `Read your line` (`scene2.js`, `app-graph.js`, `style.css`).
- Simplified after teacher review: removed free-body-diagram dragging, two-force scenes and the normal force; added an axes step, ratio tables for Periods 1–3, a locked-in prediction checked by the test pull, and 6–9 calculation problems.
- The handout still needs its exit question.

## 2026-11-15 — Eureka! Physics Videos Page Redesign
**Patterns Followed**: `classroom-projection-and-high-contrast-theming.md`, `mobile-responsive.md`.
**Files Updated**: `eureka-videos.html`, `partials/footer.html`.
**Notes**:
- Redesigned `eureka-videos.html` with a compact hero header, 16:9 theater stage with Prev/Next and live Now Playing bar, topic filter pills (`All Episodes`, `Motion & Forces`, `Work & Energy`, `Heat & Matter`), live search with result count, episode numbering + `localStorage` watched badges, skeleton loading state + blocked-YouTube fallback, and full Light/Dark mode support via `<meta name="color-scheme">` and `light-dark()`.

## 2026-11-15 — Classroomscreen Live Participation & Positive Statement Billboard
**Patterns Updated**: `classroom-projection-and-high-contrast-theming.md`.
**Files Created**: `admin/classroomscreen_widget.html`.
**Files Updated**: `admin/index.html`, `.agents/wiki/index.md`, `.agents/wiki/patterns/classroom-projection-and-high-contrast-theming.md`.
**Notes**:
- Built & refined `admin/classroomscreen_widget.html` into a large-text **Rotating Positive Statement & Hero Stat Billboard** for Classroomscreen.com `<iframe>` embeds focused exclusively on active student assignments (no Bell-Ringers, zero quota impact).
- Displays oversized statements and strictly positive truthful statistics in warm, student-friendly language above a 3-stat positive footer strip, rotating highlights on a calm 1-minute (`60,000 ms`) cadence from live in-memory `onSnapshot` data with zero periodic reads, `sessionStorage` roster caching, WCAG AAA Light/Dark contrast toggle, Universal Root Font Scaling (`16px` / `20px` / `25px`), `?compact=1` corner pill mode, and 1-click `<iframe allow="popups">` export.

## 2026-11-15 — Bell-Ringer Weeks 12 & 13 Sync & Grade-Impact Printout Telemetry Analysis
**Patterns Updated**: `bell-ringer-config.md`.
**Files Updated**: `sync-classroom/sync-bellringers.js`, `.agents/wiki/patterns/bell-ringer-config.md`, `.agents/wiki/index.md`.
**Notes**:
- Updated `evaluateSubmission()` in `sync-classroom/sync-bellringers.js` to unwrap object-wrapped Gemini `effortScore` payloads (`{ effortScore, followUpQuestion }`) and allow concise `>= 2`-character numeric answers containing a digit (e.g., `"60"`, `"3s"`) when not zero-scored.
- Added Week 12 (`2026-11-02..2026-11-06`, 4-day week) and Week 13 (`2026-11-09..2026-11-13`, 4-day week) to `WEEK_CALENDAR` with 4-day fairness cushion (`target: 3`, Period 1 `target: 2`), updated default `--weekly` target to Week 13, and synced `bell_ringer_week_12` (123 grades pushed) and `bell_ringer_week_13` (133 grades pushed) across Firestore and all 7 Google Classroom courses.
- Verified pre- vs. post-printout participation shift between identical 4-day Weeks 12 and 13 following the Nov 8 Bell-Ringer Grade Impact slips: genuine daily average rose from 87.3/day to 93.3/day (highest unexcused rate of the semester), active students increased from 123 to 133, zero-day students dropped from 49 to 39, and 16 of 49 prior non-participants re-engaged—concentrated in students whose slips projected >= +8% grade gains.

## 2026-11-15 — Unit 3 Week 1 Detail Expansion & 5 Printable Student Worksheets
**Patterns Followed**: `low-stress-worksheet-skill.md`, `printable-graphing-worksheets.md`, `student-app-standards.md`, `cast-aligned-webapp-design.md`.
**Files Added**: `Unit_3/worksheets/Day1_Work_vs_Effort_AVID_Reading.{html,pdf}`, `Unit_3/worksheets/Day2_Work_Calculation_Practice.{html,pdf}`, `Unit_3/worksheets/Day3_Ramp_and_Pulley_Work_Lab.{html,pdf}`, `Unit_3/worksheets/Day4_Force_Distance_Data_Analysis_CER.{html,pdf}`, `Unit_3/worksheets/Day5_Staircase_Power_Lab_and_Check.{html,pdf}`.
**Notes**: Expanded Week 1 (Nov 16–20, 2026) with 5 strictly 2-page US Letter handouts featuring clean HTML/SVG subscripts (no raw underscores), slashed-zero suppression (`"zero" 0`), consistent `g = 10 m/s²`, negative mechanical work modeling for friction, unpacked 3-zone CERs, and direct dashboard/outline links across `Unit_3/outline.md` and `assets/lessons-data.js`.

## 2026-11-14 — Unit 3 Dashboard, 20-Day Curriculum & Energy Outline
**Patterns Updated**: `dashboard-layout.md` (added Unit 3 Amber Gold/Sky Cyan/Emerald `#080602` palette, native `<dialog closedby="any">` modals with high-contrast classroom Light Mode & projector font scaling).
**Files Added**: `Unit_3/outline.md` (20 instructional days, Nov 16 – Dec 18, 2026, excluding Thanksgiving Break Nov 23–27 and noting HS Minimum Days Dec 17–18; mechanical Work, Power, PE_g, PE_s, KE, Work–Energy Theorem, Conservation of Mechanical Energy; thermal energy & thermodynamics explicitly reserved for Unit 5), `unit3-dashboard.html`, `assets/unit3-favicon.svg`.
**Files Updated**: `assets/lessons-data.js` (20 Unit 3 day objects inserted between Unit 2 Day 55 and Unit 4 Day 1), `lesson-plans.html` (unlocked `#card-unit3`), `lessons.html` (added Unit 3 card), `index.html` (added Unit 3 Dashboard CTA button), `partials/footer.html` (via `update-timestamp.js`).

## 2026-11-13 — Week 11 Spin Art Reward & Progress Dashboard
**Patterns Updated**: `student-app-standards.md`, `classroom-projection-and-high-contrast-theming.md`.
**Files Created/Updated**: `admin/weekly_progress_spin_art.html`, `admin/index.html`, `partials/footer.html`.

**Changes**:
- Created teacher command console `admin/weekly_progress_spin_art.html` for Day 55 Spin Art Reward Day & Catch-Up Studio.
- Fixed click bug on student supplies:
  - Eliminated inline `onclick="togglePaper('id', 'name')"` string interpolation bug where names containing apostrophes (such as `Carley O'Connor`) unescaped `&#39;` to single quotes and threw an `Uncaught SyntaxError: missing ) after argument list`.
  - Switched to event delegation (`data-action="toggle-paper" data-id="..."`) passing only clean student IDs and resolving names via `rosterMap`.
  - Made the entire Student Name cell (`.clickable-name-cell`) an interactive click target with cursor pointer and hover effects, so clicking either the button OR the student's name toggles supplies distribution.
- Adjusted completion criteria to accommodate non-perfect finished scores:
  - Added dynamic `Lab Criteria` selector dropdown: `Finished Studio (All Parts / Took Quiz / ≥6.0 pts)` [Default], `Passing Score (≥6.0 pts / 60%)`, `Proficient (≥7.0 pts / 70% or Certificate)`, `Lenient (≥5.0 pts or Core Done)`, and `Mastery Only (10/10 Perfect Score)`.
  - Added dynamic `Bell Ringers` requirement selector: `≥2 Days (≥10 pts)` [Default], `≥3 Days (≥15 pts)`, `All 4 Days (20 pts)`, and `Not Required (Labs Only)`.
  - All qualifying completed scores render in vibrant bold green (`✅ 9.2 / 10 Finished`, `✅ 8.4 / 10 Finished`) and update overall status to `🎉 SPIN ART READY`.
- Interactive Spin Art Paper Checkbox: Tablet-touch friendly button to document which students received a square spin art paper. State persists in real time to Firestore (`system_config/spin_art_week11`) with local storage backup, audio chime, and toast feedback.
- Real-time Firestore snapshot listeners on all 4 subcollections plus paper config.
- Filtering by class period (P0 Honors, P1, P2, P3, P4, P5, P6), status chips (All, Spin Art Ready, Ready & Needs Paper, Paper Given, In Catch-Up), real-time name/ID search, CSV data export, and high-contrast Light/Dark mode with Projector scaling.
- Added access card to `admin/index.html` under Command Center.



## 2026-11-12 — Jellyfish Added to Animal Tic-Tac-Toe Game & 6-Player Chaos Mode
**Patterns Updated**: `monkeys-vs-bats-ttt.md`.
**Files Updated**: `monkeys-vs-bats/index.html`, `monkeys-vs-bats/style.css`, `monkeys-vs-bats/script.js`, `partials/footer.html`.

**Changes**:
- Added 6th champion: Neon Jellyfish (Abyssal Stingers 🪼) with bioluminescent electric magenta/violet theming (`#ec4899`), high-detail SVG translucent bell dome avatar with glowing organs, undulating tentacles, oral arms, and electric spark accents.
- Synthesized bioluminescent electric zap & underwater bubble pop sound using Web Audio API (sine pitch bend with high Q bandpass filter + resonant bubble pop) and an ethereal F# Lydian neon chime victory fanfare.
- Added 6-Player Chaos Mode (`🪼 6 Players`), rotating turns across Monkeys 🐵, Bats 🦇, Frogs 🐸, Polar Bears 🐻‍❄️, Dragons 🐉, and Jellyfish 🪼.
- Added Jellyfish to Solo mode (playing as 🪼 duels the Fire Dragon in an Electric Abyss vs. Inferno showdown) and multi-player modes, complete with neon ocean particle celebrations (`🪼`, `⚡`, `🫧`, `🌊`, `✨`).


## 2026-11-12 — Dragons Added to Animal Tic-Tac-Toe Game & 5-Player Battle Royale
**Patterns Updated**: `monkeys-vs-bats-ttt.md`.
**Files Updated**: `monkeys-vs-bats/index.html`, `monkeys-vs-bats/style.css`, `monkeys-vs-bats/script.js`, `partials/footer.html`.

**Changes**:
- Added 5th champion: Fire Dragons (Flame Brood 🐉) with fiery crimson/inferno theming (`#f43f5e`, `#ef4444`), high-detail SVG dragon avatar with horns, fiery slit eyes, flared nostrils, and flaming crest marker.
- Synthesized Draconic flame roar sound using Web Audio API (sawtooth pitch sweep 140 Hz to 50 Hz through 450 Hz to 160 Hz resonant bandpass filter, with a sizzle spark burst) and an epic Dorian fire brass victory fanfare.
- Added 5-Player Battle Royale Mode (`🔥 5 Players`), supporting turn rotation across Monkeys, Bats, Frogs, Bears, and Dragons.
- Added Dragon to Solo mode (playing as 🐉 duels the Polar Bear in a Fire vs. Ice showdown) and multi-player modes, complete with blazing particle effects (`🐉`, `🔥`, `🌋`, `💥`).


## 2026-11-12 — Polar Bears Added to Animal Tic-Tac-Toe Game
**Patterns Updated**: `monkeys-vs-bats-ttt.md`.
**Files Updated**: `monkeys-vs-bats/index.html`, `monkeys-vs-bats/style.css`, `monkeys-vs-bats/script.js`, `games.html`, `partials/footer.html`.

**Changes**:
- Added 4th animal champion: Polar Bears (Arctic Clan 🐻‍❄️) with ice-blue/frost cyan theming (`#38bdf8`), high-detail SVG fluffy polar bear avatar with glacial iceberg background, and vector glowing paw-print & snowflake cell marker.
- Synthesized Arctic roar / rumble sound with Web Audio API (lowpass-filtered sawtooth swept from 80 Hz to 45 Hz with 320 Hz resonant Q) combined with high-frequency sine glacial ice chime (1046 Hz to 1318 Hz), plus a majestic sub-bass victory fanfare.
- Added 4-Player Mode (`❄️ 4 Players`) allowing Monkeys, Bats, Frogs, and Polar Bears to all compete in 4-way turn sequence on the grid.
- Added Polar Bear to Solo Mode (play as 🐻‍❄️ against AI) and 2-Player matchup roster with responsive scoreboards and dynamic arctic particle celebrations (snowflakes `❄️`, ice cubes `🧊`, fish `🐟`, bear paws `🐾`).

## 2026-11-12 — Fix: Integrity Regrader Tier Bug & Numpad Global Keyboard Controls
**Patterns Updated**: `highway-curve-lab.md`, `monkeys-vs-bats-ttt.md`.
**Files Updated**: `Unit_2/highway_curve_lab/js/integrity.js`, `admin/highway_curve_lab_monitor.html`, `admin/highway_curve_lab_monitor.src.html`, `Unit_2/highway_curve_lab/index.html`, `tests/highwayCurveLab.test.js`, `monkeys-vs-bats/script.js`, `monkeys-vs-bats/index.html`, `monkeys-vs-bats/style.css`, `partials/footer.html`.

**Changes**:
- **Integrity Regrader Bug Fix**: Fixed false-positive integrity flag on teacher monitor (`"Latest Mastery Check says 100%, but its saved answers grade to 80%"`). In `integrity.js`, `checkLast` called `FL.gradeQuiz(last.items, last.answers)` without passing `tier`. For Conceptual students, omitting `tier` defaulted question 5 to the CP/Honors version (`recallNew`, expecting 6000 N) instead of `recallFactor` (expecting 4), marking legitimate 100% scores as 80%. Now passes `tier` to `FL.gradeQuiz(last.items, last.answers, tier)`. Added full regression test for all tiers.
- **Monkeys vs Bats Numpad Controls**: Replaced dead-code `boardEl.addEventListener('keydown')` with global `document.addEventListener('keydown')`. Added support for physical PC Numpad (7 8 9 top row matching keyboard grid) and Phone/Reading layout (1 2 3 top row), NumLock ON/OFF detection via `e.code` and `e.location`, subtle corner key badges on empty cells, quick rematch shortcut (`R`), and Escape/Enter modal dismissal.

## 2026-11-12 — Highway Curve Lab: Early Finisher Game Reward Link
**Patterns Updated**: `highway-curve-lab.md`.
**Files Updated**: `Unit_2/highway_curve_lab/src.html`, `Unit_2/highway_curve_lab/css/style.css`, `Unit_2/highway_curve_lab/js/app-quiz.js`, `Unit_2/highway_curve_lab/js/app-shell.js`, `Unit_2/highway_curve_lab/index.html`, `partials/footer.html`.

**Changes**:
- Added an early finisher reward card to `resultsHTML()` in `app-quiz.js`, linking students who finish their Mastery Check to the Monkeys vs. Bats vs. Frogs game (`https://rrmudry.github.io/monkeys-vs-bats/`).
- Added a header `🎮 Play Game` chip in `src.html` and unhidden in `app-shell.js` upon completing a Mastery Check attempt or earning the completion certificate.
- Inlined into `Unit_2/highway_curve_lab/index.html` via `scripts/inline-studio.js`. Tests pass 100% (`tests/highwayCurveLab.test.js`).

## 2026-11-12 — Monkeys vs. Bats vs. Frogs Tic-Tac-Toe Game
**Patterns Updated**: `monkeys-vs-bats-ttt.md`.
**Files Updated**: `monkeys-vs-bats/index.html`, `monkeys-vs-bats/style.css`, `monkeys-vs-bats/script.js`, `games.html`, `.agents/wiki/index.md`, `partials/footer.html`.

**Changes**:
- Added 3rd animal champion: Tree Frogs (Canopy Croakers 🐸) with custom toxic lime/emerald styling (`#22c55e`), high-detail SVG tree frog avatar with water lilypad, and vector frog marker.
- Synthesized resonant deep ribbit/croak sound with Web Audio API dual-pulse frequency modulation and custom frog victory fanfare.
- Added 3-Player Battle Royale mode (`👑 3 Players`) allowing Monkeys, Bats, and Frogs to compete together in rotational turn sequence on the grid.
- Extended Solo Mode and 2-Player modes to allow choosing any animal champion (Monkey, Bat, or Frog) with responsive scoreboards and dynamic particle celebrations (lilies, water drops, frogs).

## 2026-11-11 — Highway Curve Lab (Day 54)
**Patterns Added**: `highway-curve-lab.md`.
**Files Added**: `Unit_2/highway_curve_lab/` (src.html, js/, css/, built index.html), `assets/vendor/three.min.js` (Three.js r160, deprecation warning line removed), `admin/highway_curve_lab_monitor.src.html` + built page, `tests/highwayCurveLab.test.js` (32 tests). **Updated**: `admin/index.html` (monitor card), `admin/sprint_progress_3d.html` (new activity).

**Changes**:
- 3D investigation built on the Centripetal Force Lab shell. Three.js off-ramp with dry, damp, wet, gravel, snow, icy and glare-ice roads (rain and snow particles), a car and a 4× heavier truck, velocity and friction arrows, skid marks, a tangent slide into a foam barrier, and 3D / Follow / Top cameras. A 2D canvas draws the same world from above when WebGL is missing.
- Instruments are SVG over the 3D view: speedometer (m/s outside, mph inside) and a tire grip gauge in kN with a red grip-limit mark, SLIP! lamp and magnifier.
- A fastest safe speed only enters the table with proof: a run that held and a run one step faster that slid.
- Played through start to finish for all three classes by an automated headless-Chrome script with WebGL (SwiftShader), at 1366 × 768 and 1366 × 650, on `src.html` and the built `index.html`: 10/10, certificate, no console errors.
- Scheduled in Classroom (all 7 periods, each posting at its own Thursday PRIDE TIME start; 10 points, due Fri 11/13 6:00 PM PST) with the new `deploy-assignment.js --schedule` option. `npm run verify` passed, then Day 54 was linked in `assets/lessons-data.js` and `Unit_2/outline.md`.

## 2026-11-10 — Centripetal Force Lab: Teacher & Preview Simulated Data + Step Jumper
**Patterns Updated**: `centripetal-force-lab.md`.
**Files Updated**: `Unit_2/centripetal_force_lab/src.html`, `Unit_2/centripetal_force_lab/js/physics.js`, `Unit_2/centripetal_force_lab/js/app-core.js`, `Unit_2/centripetal_force_lab/js/app-shell.js`, `Unit_2/centripetal_force_lab/js/app.js`, `Unit_2/centripetal_force_lab/css/style.css`, `Unit_2/centripetal_force_lab/index.html`, `tests/centripetalForceLab.test.js`.

**Changes**:
- Added `FL.sampleTable(tier, rig)` in `physics.js` and `A.fillSampleData(opts)` in `app-core.js` so teacher and preview sessions (`prof.teacher || prof.preview`) can populate realistic simulated trial data across all three tiers (`conceptual`, `cp`, `honors`) without manually running all 5–6 trials.
- Added a `🧪 Simulated Data` button in the header and a step-jump dropdown (`#stepJump`) in the task card header for teacher/preview mode, plus automatic population of `A.state.table` when clicking directly into `Graph It` with an empty table.
- Clicking `🧪 Simulated Data` fills the table, marks all trial points as plotted on the graph, and jumps directly to the first analysis step after plotting (`Straighten the curve` in Honors, `Find the slope` in CP, `Twice as fast` in Conceptual).

## 2026-11-09 — Centripetal Force Lab (Day 52)
**Patterns Added**: `centripetal-force-lab.md`. **Patterns Updated**: `student-app-standards.md` (reference apps).
**Files Added**: `Unit_2/centripetal_force_lab/` (src.html, js/, css/, built index.html), `admin/centripetal_force_lab_monitor.src.html` + built page, `tests/centripetalForceLab.test.js`. **Updated**: `admin/index.html` (monitor card), `admin/sprint_progress_3d.html` (new activity in the list), `Unit_2/outline.md` (Day 52).

**Changes**:
- First studio built as an investigation under the new measure → table → graph standards. Students run 5 or 6 trials, read a force dial, record in a checked table, plot their own points, answer from the graph, then predict and test a case they never ran.
- Guess-proofing: growing wait after a miss, a new arrow or station plus two right in a row after a missed pick, stations with tests that change nothing, a Mastery Check with new situations.
- Short screens: the page measures its height in rem and sets `compact` or `short` on `<html>`, so Projector mode's bigger text counts as a shorter screen. At 1366 × 650 the header and tabs get slimmer and the calculator's use-answer button moves into its title bar, which leaves room for a whole fraction line. Projector mode sizes its text from the screen.
- Played through in preview for all three classes, right answers and wrong-first, at 1366 × 768 and 1366 × 650. Jest suite added (21 tests).
- Not yet posted to Classroom or linked from Day 52; that waits for a confirmed due date, `deploy-assignment.js` and `npm run verify`.
- Posted to Classroom in all 7 periods (10 points, due Tue 11/10 at 6:00 PM PST). `npm run verify` passed every check, then Day 52 was linked in `assets/lessons-data.js` (link + assignment card; the handout card stays).

## 2026-11-08 — Day 51 Uniform Circular Motion Guided Notes & In-Class Handout
**Patterns Updated**: `low-stress-worksheet-skill.md`.
**Files Added/Updated**: `Unit_2/worksheets/Day51_Uniform_Circular_Motion_Guided_Notes.html`, `Unit_2/worksheets/Day51_Uniform_Circular_Motion_Guided_Notes.pdf`, `assets/lessons-data.js`, `unit2-dashboard.html`, `Unit_2/outline.md`, `partials/footer.html`.

**Changes**:
- Created a 2-page follow-along guided notes handout (`Day51_Uniform_Circular_Motion_Guided_Notes.pdf` and `.html`) aligned to Slides 1–50 of `Uniform Circular Motion Basics 2022.pptx`.
- Linked the SharePoint presentation deck and configured `Unit_2/worksheets/Day51_Uniform_Circular_Motion_Guided_Notes.pdf` as the active Day 51 **In-Class Handout** in `assets/lessons-data.js` and `Unit_2/outline.md`, and refreshed the cache-busting query string on `unit2-dashboard.html`.

## 2026-11-08 — Centripetal Acceleration Workshop (Day 51)
**Patterns Added**: `centripetal-acceleration-workshop.md`.
**Files Added**: `Unit_2/centripetal_workshop/` (src.html, js/, css/, built index.html), `admin/centripetal_workshop_monitor.src.html` + built page, `scripts/inline-studio.js`, `tests/centripetalWorkshop.test.js`. **Updated**: `admin/index.html` (monitor card).

**Changes**:
- New three-class studio for Day 51 with Firestore saving after every step, resume on any device, Desmos-checked answers, certificate, and a teacher-only monitor. Built from the Monkey Hunter Studio.
- New `scripts/inline-studio.js` builds the deployed page from `src.html`, so studio scripts stay readable as separate files while the deployed page is inlined.
- Not yet posted to Classroom or linked from Day 51; that waits for `deploy-assignment.js` and `npm run verify`.

## 2026-11-08 — Unit 2 Link & Placeholder Audit (All 55 Days)
**Files Updated**: `assets/lessons-data.js`, `Unit_2/outline.md`.

**Changes**:
- Removed the Describing Motion slides where they were relabeled as friction slides (Days 28–29), Newton's 3rd Law slides (Day 36), a unit review deck (Day 39), and an off-topic link on Day 41. That deck covers only vectors, distance and displacement.
- Fixed Day 40's broken Rocket Phase 2 path (`cardstock_rocket_phase2` → `rocket_phase2`) in the data and the outline.
- Removed the Fantasy Map vector calculator from Day 26, the constant-speed Two-Car Intercept app from Day 30, Operation Safe Heeler (Unit 4) from Day 39, and a "PDF" on Days 18–19 that actually opened the web app.
- Removed assignments and resources that had no file behind them (Days 12, 24, 28, 30, 49) and "(Planned In-Class)" placeholders in the outline. Day 21's turn-in now links to the P031 lab PDF.
- **Audit tip**: check the `practice` array and other URL fields too, not just `links`, `resources` and `assignments`.

## 2026-11-08 — Unit 2 Days 51–55 Rework: Circular Motion, Spin Art & No Placeholder Links
**Patterns Updated**: `student-app-standards.md` (new section: "Lesson links on dashboards and outlines").
**Files Updated**: `assets/lessons-data.js`, `Unit_2/outline.md`, `unit2-dashboard.html`.

**Changes**:
- Rewrote Days 51–55: centripetal acceleration (51), centripetal force stations (52), highway curve speed limits with banking as a Period 0 extension (54), and a spin art reward + catch-up day (55). Removed the comprehensive Unit 2 exam at the teacher's request.
- Added Weeks 9–11 (Days 41–55) to the outline and synced Day 40 with the dashboard.
- Removed the Rotation Oracle links (it's a who-goes-first picker, not a physics sim) and every filler link on days whose materials aren't built yet. The Google Slides deck `10-afry9hEiN…` is *Fantasy Map Ideas and Tips*; removed it where it was mislabeled as equilibrium notes (Day 26) and a friction/pavement guide (Day 30). It now appears only on Days 1–4.

## 2026-11-06 — Day 50 CAST Projectile Data Analysis: Spanish Versions (_ES) & Honors Calibration
**Patterns Updated**: `low-stress-worksheet-skill.md`, `the-gradest-bubble-scanner.md`.
**Files Added/Updated**: `Unit_2/worksheets/Day50_Projectile_Data_Analysis_Guided_ES.html` & `.pdf`, `Unit_2/worksheets/Day50_Projectile_Data_Analysis_CP_ES.html` & `.pdf`, `Unit_2/worksheets/Day50_Projectile_Data_Analysis_Honors_ES.html` & `.pdf`, `Unit_2/worksheets/Day50_CAST_CER_Sentence_Starters_ES.html` & `.pdf`, `assets/lessons-data.js`, `partials/footer.html`.

**Changes**:
- **Spanish Packets (_ES) Matching Exact English Layout**:
  - Generated print-ready Spanish HTML & PDF versions for all three differentiated tiers: **Forma A (`Guided_ES.pdf`)**, **Forma B (`CP_ES.pdf`)**, and **Honors (`Honors_ES.pdf`)**, plus the student reference card **Inicios de Oración CER (`Sentence_Starters_ES.pdf`)**.
  - Tuned CSS font sizes (`8.9pt–9.0pt`) and padding to accommodate ~15–20% longer Spanish text while strictly enforcing the **2-page limit** for worksheets and **1-page limit** for the reference card.
  - Visually confirmed zero page spillover and zero bottom margin clipping via `pdftoppm` rendering.
- **Scanner Compatibility Across English & Spanish Sheets**:
  - Replicated the 50%-larger `The_Gradest` OMR bubble card (`3.42in × 4.51in`) with the exact same QR payload (`"CAST Projectile Data Analysis"`) and `viewBox="0 0 250 330"` coordinates, enabling mixed-language single-pass scanning in `The_Gradest`.
- **Honors Calibration**:
  - Toned down the Period 0 Honors worksheet: replaced non-linear free-fall height scaling and full algebraic range derivation with reading multi-series graph slopes (slope = flight time), finding velocity components at 60° via trig (`v_ox = v_o cos θ`, `v_oy = v_o sin θ`), and completing missing table rows.
- **Curriculum Metadata**:
  - Linked all Spanish PDF and HTML resources under Day 50 (`2026-11-06`) in `assets/lessons-data.js`.

## 2026-11-05 — Day 50 Projectile Motion CAST Data Analysis Suite (3 Differentiated Tiers + Sentence Starters + Master Key)
**Patterns Updated**: `low-stress-worksheet-skill.md`.
**Files Added/Updated**: `Unit_2/worksheets/Day50_Projectile_Data_Analysis_Guided.html` & `.pdf`, `Unit_2/worksheets/Day50_Projectile_Data_Analysis_CP.html` & `.pdf`, `Unit_2/worksheets/Day50_Projectile_Data_Analysis_Honors.html` & `.pdf`, `Unit_2/worksheets/Day50_CAST_CER_Sentence_Starters.html` & `.pdf`, `Unit_2/worksheets/Teacher_Master_Key_Day50_Projectile_Data_Analysis.html` & `.pdf` (gitignored), `assets/lessons-data.js`, `partials/footer.html`.

**Changes**:
- **Differentiated 2-Page CAST Data Analysis Packets (`g = 10 m/s²`)**:
  - **Form A — Guided (`Day50_Projectile_Data_Analysis_Guided.pdf`)** for Periods 1–3 (no "Conceptual" label on sheet): Whole-number cliff launch table, visual coordinate locator arrows on Graph 1, stacked math boxes, and built-in fill-in-the-blank CER sentence starters.
  - **Form B — Standard CP (`Day50_Projectile_Data_Analysis_CP.pdf`)** for Periods 4–6: Multi-series horizontal cliff launches from two heights (`Platform A: h = 5 m, t = 1 s` vs. `Platform B: h = 45 m, t = 3 s`), slope-as-flight-time derivation, and a 3-zone CER evaluating complementary launch angles (`30°` vs. `60°`).
  - **Honors (`Day50_Projectile_Data_Analysis_Honors.pdf`)** for Period 0: Non-linear free-fall height scaling (`t ∝ √h`), missing telemetry calculation, quadratic apogee height scaling (`y_max ∝ v_oy²`), and algebraic derivation of `Δx = (2 v_ox v_oy) / g`.
- **Desk Reference & Teacher Master Key**:
  - Created a 1-page printable **CAST CER Sentence Starters & Formula Guide** (`Day50_CAST_CER_Sentence_Starters.pdf`) and a confidential 2-page **Teacher Master Key & 50-Minute Pacing Guide** (`Teacher_Master_Key_Day50_Projectile_Data_Analysis.pdf`, excluded from git and student links).
- **Integrated `The_Gradest` OMR Bubble Card on Page 1**:
  - Embedded a 100% scanner-compatible `The_Gradest` OMR bubble card (`viewBox="0 0 250 330"`, `MAX SCORE: 10`, 6-digit Student ID grid, 2-column Score grid, asymmetric square/circle corner fiducials, and embedded QR code routing to `"CAST Projectile Data Analysis"`) directly into the top-right corner of Page 1 across all three worksheet versions so students do not need to staple a separate bubble card.
- **SVG Subscript & Card Tag Pattern**:
  - Documented `<tspan dy="2">` subscript rendering inside inline SVG `<text>` labels and `white-space: nowrap; flex-shrink: 0;` on `.card-tag` header pills.

## 2026-11-05 — 3D 100m Dash Class Progress & Hall of Champions Arena (Three.js)
**Patterns Updated**: `classroom-projection-and-high-contrast-theming.md`.
**Files Added/Updated**: `admin/sprint_progress_3d.html`, `admin/monkey_hunter_monitor.html`, `admin/projectile_range_monitor.html`, `admin/vector_decomposition_monitor.html`, `admin/index.html`, `partials/footer.html`.

**Changes**:
- **Anonymous 3D 100m Sprint Track (`admin/sprint_progress_3d.html`)**:
  - Built a Three.js 3D stadium 100m dash monitor for studio assignments (`unit2_monkey_hunter_studio`, `unit2_projectile_range_studio`, `unit2_vector_decomposition_studio`) where active runners on the track (`0m–99m`) have zero name labels to preserve student anonymity.
- **Progressive Sparkling Stars & Magic Dust Trail by Pack Frontness**:
  - Computed a continuous `frontness` score (`0.0` to `1.0`) for each runner based on distance ratio (`s.meters / leader1Meters`) and pack rank order.
  - Added two procedural sprite particle systems (`createStarSpriteTexture()` 4-point glowing star flare + `createMagicDustTexture()` radial fairy-dust glow) plus 6 orbiting 3D star-crystals (`THREE.OctahedronGeometry`) in each runner's wake. Trail length, backward velocity, helical swirl, and star crystal count grow progressively as runners get closer to the front of the pack.
- **Unclipped Auto-Scaled 3D Sign Textures & Multicolored Hall of Champions Fireworks**:
  - Upgraded `makeLabelTexture()` to a `768 × 144` canvas with an auto-scaling font loop (`ctx.measureText(text).width <= maxTextWidth`) so `"🏆 HALL OF CHAMPIONS"` and `"🏁 100m FINISH • CHAMPIONS GATE"` never clip.
  - Added ascending 3D firework rockets and multicolored spherical/double-ring starburst explosions over the Hall of Champions (`x = 113, z = 0`) with dynamic `THREE.PointLight` stadium flashes and a 4-shell celebratory salvo whenever a student crosses the `100m` finish line.

## 2026-11-03 — Student App Standards & Definition of Done
**Patterns Updated**: `student-app-standards.md` (new).
**Files Added/Updated**: `.agent/workflows/create-student-webapp.md`, `.agents/AGENTS.md`, `.agents/wiki/index.md`.

**Changes**:
- Collected the teacher's standards from past reviews into one wiki page, and added a Definition of Done to the student webapp workflow.
- Corrected the workflow's old instruction that had student pages write the admin-only parent doc.

## 2026-11-03 — Projectile Range Studio: Back Button, Stacked Math, Calculator Fit, Certificate
**Patterns Updated**: `projectile-range-studio.md`.
**Files Added/Updated**: `Unit_2/projectile_range_studio/`, `admin/projectile_range_monitor.html`, `tests/projectileRange.test.js`.

**Changes**:
- Added Back on every step, kept the calculator clear of the buttons on short windows, and stacked calculations one step per line.
- Added a PDF completion certificate with the same rules as the Vector Decomposition Studio.
- Posted to Classroom for all 7 periods (10 pts, due Nov 4, 6:00 PM), passed `npm run verify`, and linked from Day 47.

## 2026-11-02 — Projectile Range Studio: Three-Class Hang Time & Range on One Flight
**Patterns Updated**: `projectile-range-studio.md` (new).
**Files Added/Updated**: `Unit_2/projectile_range_studio/`, `admin/projectile_range_monitor.html`, `admin/index.html`, `tests/projectileRange.test.js`.

**Changes**:
- Pushed for teacher testing only. The Day 47 links in `assets/lessons-data.js` are held back until the teacher is ready to assign it.
- Added a guided studio where Conceptual (P1–3) counts seconds with no trig, CP (P4–6) reads v<sub>ox</sub> and v<sub>oy</sub> from a vector diagram, and Honors (P0) decomposes with sin and cos. All three end with ΔX = v<sub>ox</sub> × t.
- Added a teacher-only monitor. The `?demo` sample data runs only on localhost.
- Not deployed to Classroom yet, so `npm run verify` has not run for this assignment.

## 2026-11-02 — Day 46 Angled Projectiles: Low-Cognitive-Load 2-Page Follow-Along Guided Notes & Slide Deck Integration
**Patterns Updated**: `low-stress-worksheet-skill.md`.
**Files Added/Updated**: `Unit_2/worksheets/Day46_Angled_Projectiles_Guided_Notes.html`, `Unit_2/worksheets/Day46_Angled_Projectiles_Guided_Notes.pdf`, `assets/lessons-data.js`, `partials/footer.html`.

**Changes**:
- **Spacious 2-Page Follow-Along Guided Notes (`Day46_Angled_Projectiles_Guided_Notes.html` & `.pdf`)**:
  - Designed a spacious, low-cognitive-load 2-page US Letter follow-along handout aligned 1:1 with the 37-slide `Projectile Motion 2 angles.pptx` presentation:
    - **Page 1 (Concepts & Vector Trigonometry, Slides 1–22)**: Cliff/drop trajectory comparison with growing vertical gravity vectors (`1x`, `2x`, `3x`), 3 hang-time factors (`X`<sub>`o`</sub>, `X`<sub>`f`</sub>, `v`<sub>`oy`</sub>) with diagram label slots, large right-triangle vector decomposition diagram with horizontal fill-in boxes, stacked fraction templates for `sin θ` and `cos θ`, and a bold summary formula banner.
    - **Page 2 (4-Step Guided Worked Example, Slides 23–37)**: Compact single-line running header, `18 m/s` at `65°` cannon problem banner with degree-mode reminder, Step #1 open triangle sketch canvas, Step #2 dual `v`<sub>`oy`</sub> / `v`<sub>`ox`</sub> workspaces, Step #3 hang-time card (`X`<sub>`f`</sub> `= X`<sub>`o`</sub> `+ v`<sub>`o`</sub>`t + (1/2)at²`), and Step #4 horizontal range card (`v = ΔX / Δt`) mirroring the exact left/right givens-and-equation layout of the slides.
  - Strictly enforced zero LaTeX (clean HTML `<sub>`/`<sup>`, Unicode `θ`, `Δ`, `°`, CSS stacked `.vfrac` fractions, unslashed zeros), zero external CDN dependencies, zero teacher answer spoilers on student sheets, and verified exact 2-page PDF fit via headless Chrome print rendering and visual page inspection.
- **Curriculum Integration (`assets/lessons-data.js`)**:
  - Linked `Projectile Motion 2 angles (Slides)` SharePoint deck and the printable `Angled Projectiles Guided Notes` (`.pdf` and `.html`) into Day 46 (`links` and `resources`).

## 2026-10-29 — Horizontal Projectile Ramp Lab: Hard Checkpoint Gate Enforcement & Cross-Session Bleed Elimination
**Patterns Updated**: `cast-aligned-webapp-design.md`, `firebase-auth-gotchas.md`.
**Files Added/Updated**: `Unit_2/projectile_target_range/js/student-app.js`, `Unit_2/projectile_target_range/js/teacher-board.js`, `admin/horizontal_projectile_ramp_monitor.html`, `partials/footer.html`.

**Changes**:
- **Hard Checkpoint Gate Enforcement (Steps 3 & 6)**:
  - Eliminated the critical fallback `periodApprovals['table_' + state.tableNum]` which previously evaluated to Table 1's approval for every student in the period because student Chromebooks defaulted to Table 1.
  - Checkpoint approvals are now strictly keyed by individual student IDs (`myId`, group leader, and registered group members) across parent config broadcast and direct student Firestore documents.
  - Added strict progression guards in `student-app.js`: Step 3 approval can NEVER evaluate to `true` if a group has not yet reached Step 3 (`maxUnlockedStep < 3`), and Step 6 approval can NEVER evaluate to `true` if a group has not reached Step 6 (`maxUnlockedStep < 6`).
  - Added hard alerts and snap-back logic in `unlockAndGoToStep()` and button locking in `renderStepRail()` to prevent skipping checkpoints via manual clicks.
- **Shared Chromebook LocalStorage Isolation**:
  - Scoped `localStorage` keys per student (`${STORAGE_KEY}_${studentId}`) rather than a single device-wide key, preventing approvals from a Period 0 student bleeding into a Period 1 student using the same Chromebook.
  - Forced clean-state re-verification on user sign-in to prevent stale approval inheritance.
- **Teacher Dashboard & Ramp Monitor Direct Fan-Out**:
  - `approveTableCheckpoint()` on both `teacher-board.js` and `horizontal_projectile_ramp_monitor.html` now writes approvals directly to each group member's specific student ID in `approvals_p${period}` AND fans out updates to each member's `student_results` document via batch write.
- **Database Cleanup**:
  - Audited and cleaned generic `table_*` approval keys from parent Firestore doc `student_results/unit2_projectile_target_range` and reset premature approval flags on affected student documents.

## 2026-10-29 — Horizontal Projectile Ramp Lab: Classroom Progress & Pacing Runway Monitor with Customizable Countdown Timer
**Patterns Updated**: `classroom-projection-and-high-contrast-theming.md`, `cast-aligned-webapp-design.md`.
**Files Added/Updated**: `admin/horizontal_projectile_ramp_monitor.html`, `Unit_2/projectile_target_range/monitor.html`, `Unit_2/projectile_target_range/dashboard.html`, `Unit_2/projectile_target_range/README.md`, `admin/index.html`, `partials/footer.html`.

**Changes**:
- **Classroom Progress & Pacing Monitor (`admin/horizontal_projectile_ramp_monitor.html`)**:
  - Built a dedicated whole-classroom overhead projector dashboard for `unit2_projectile_target_range`.
  - **Giant Customizable Countdown Timer**: Large `MM:SS` display with preset pacing shortcuts (10m, 15m, 25m, 35m, 45m), step adjustments (+1m, +5m, -1m), and custom min/sec entry. Features dynamic color thresholds (>2m cyan, <=2m amber pulse, <=30s rose-red urgency, 00:00 completion alert banner) and zero-asset Web Audio synth alert chimes.
  - **9-Stage Station Progress Runway View**: Visual track with animated marble runners representing each lab table advancing across milestones 0 through 9, with checkpoint icons at Step 3 (curved ramp exit lip) and Step 6 (floor meter stick alignment).
  - **Table Team Cards Grid View**: Dual view mode showing cards for each table with group members, `⚡ N Devs` consolidation badges, Step 3 & 6 approval states, calibration sample counts, and round scores.
  - **Live Checkpoint Approval Strip**: Integrated 1-click approvals for Step 3 and Step 6 directly from the monitor without switching away from the timer.
  - **Smart Group Consolidation**: Seamlessly de-duplicates multiple student Chromebooks at the same table using normalized sorted roster signatures (`memberIds.sort().join('::')`) and absorbs solo/subset draft entries.
  - **Classroom Readability**: High-contrast Light Mode (WCAG AAA with deep slate on pure white), Dark Mode, and Universal Root Font Scaler (`🖥️ Normal / Large / Projector`).
- **Hub & Dashboard Navigation Links**:
  - Added redirect shortcut at `Unit_2/projectile_target_range/monitor.html`.
  - Added Hub Card link to the Ramp Lab Monitor in `admin/index.html`.
  - Added `⏱️ Pacing Monitor` action button in `Unit_2/projectile_target_range/dashboard.html`.
- **Project Documentation**:
  - Updated `Unit_2/projectile_target_range/README.md` to document the progress monitor, timer options, and Unicode-compliant physics notation.

## 2026-10-29 — Horizontal Projectile Ramp Lab: Multi-Group Conflict Detection, Smart Roster Deduplication & Subset Absorption
**Patterns Updated**: `classroom-projection-and-high-contrast-theming.md`, `firebase-auth-gotchas.md`.
**Files Updated**: `Unit_2/projectile_target_range/index.html`, `Unit_2/projectile_target_range/js/student-app.js`, `Unit_2/projectile_target_range/dashboard.html`, `Unit_2/projectile_target_range/js/teacher-board.js`, `Unit_2/projectile_target_range/css/style.css`, `partials/footer.html`.

**Changes**:
- **Smart Roster Deduplication & Subset Absorption (`teacher-board.js`)**:
  - Implemented normalized roster signatures (`memberIds.sort().join('::')`) so multiple teammates logging in on separate Chromebooks (e.g. Erica, Jaylene, and Ajani) automatically collapse into a single unified group row displaying the farthest progress and combined approvals (`⚡ N Devices Synced`).
  - Added smart subset absorption: when students create solo/subset groups before joining their main table (e.g. Matthew alone vs Matthew + Josue), larger groups seamlessly absorb smaller duplicate subsets without clobbering progress.
- **Cross-Group Conflict Detection & Resolution UI (`dashboard.html` & `style.css`)**:
  - Detects students claiming membership across multiple distinct groups.
  - Flags conflicting students with high-contrast animated alert badges (`⚠️ [Name] (In N Groups)`) on the leaderboard.
  - Added a prominent top alert banner (`#conflictAlertBanner`) with 1-click `⚡ Clean Up Inactive Duplicates` and `🔍 Resolve Conflicts`.
  - Added the `#conflictModal` dialog displaying all groups claiming a student, with 1-click actions to remove the student or disband duplicate teams.
- **Per-Group Disband / Delete Capability**:
  - Added individual group disband buttons (`btn-disband-row` and in `#groupModal`) allowing the teacher to delete specific duplicate or orphan group documents from Firestore without clearing the whole class period.
- **Student App Protection & Auto-Claim Gate (`student-app.js` & `index.html`)**:
  - Broadcasts active claimed students per period (`claimedStudents_p${period}`) to `student_results/unit2_projectile_target_range` in real-time.
  - Added `#alreadyClaimedBanner` on Step 0: when a student logs into their Chromebook after a partner has already registered them, it clearly informs them they are on their partner's team and directs them to work together on the lead Chromebook (`👀 View Team Data` or `🚪 Leave Team`).
  - In Step 0 autocomplete, claimed classmates are labeled `(Already in [Lead]'s group)`, and attempts to add an already-claimed student are blocked with an immediate diagnostic warning.

## 2026-10-28 — Horizontal Projectile Ramp Lab: Student Group Management, Roster Verification & Live Board Refinements
**Patterns Updated**: `cast-aligned-webapp-design.md`, `classroom-projection-and-high-contrast-theming.md`.
**Files Updated**: `Unit_2/projectile_target_range/index.html`, `Unit_2/projectile_target_range/js/student-app.js`, `Unit_2/projectile_target_range/dashboard.html`, `Unit_2/projectile_target_range/js/teacher-board.js`, `Unit_2/projectile_target_range/css/style.css`, `Unit_2/projectile_target_range/img/curve-cut-guide.png`, `partials/footer.html`.

**Changes**:
- **Privacy & Student View Cleanup**:
  - Removed all 6-digit student ID numbers from student-facing UI (auth badge, teammate lists). Classmate addition displays verified names with `✓ Roster Linked` badge.
  - Removed manual Period and Table Number dropdowns from student view; period is resolved automatically from the signed-in student's Firestore roster document.
- **Roster Directory & Teammate Autocomplete**:
  - Synced a sanitized `rosterDirectory` (Periods 0–6) to `student_results/unit2_projectile_target_range`.
  - Added `<datalist id="classmateSuggestions">` autocomplete for real names in `addTeammateFromInputs()` and prevented arbitrary non-student names from linking.
- **Visual Diagram Enhancements (Steps 2 & 3)**:
  - Step 2: Clarified cardstock dimensions (11 in long × 2.83 in wide), lengthwise fold in thirds, overlapping like shingles (not end-to-end), and removed misleading tape placement.
  - Step 3: Embedded `img/curve-cut-guide.png` showing scissor snips on track sidewalls to create a smooth, gentle bottom curve.
- **Dynamic Group Listing on Teacher Dashboard**:
  - Replaced fixed pre-numbered `Group 1..9` / `Table 1..9` placeholders with dynamic rendering of actual student-created groups (`primaryStudentId`).
  - Rows and modals are titled by student names (`👥 [Student Names]`), eliminating group overwrites.
  - Added `🗑️ Clear Period Teams` button for resetting period test data.
- **Data Table Keystroke & Input Fix**:
  - Prevented local Firestore echo snapshots and focused DOM teardowns from interrupting Step 8 calibration table typing.
  - Replaced `type="number" step="0.5"` with `type="text" inputmode="decimal"` and debounced Firestore sync.
- **Graph & CSS Layout Refinements**:
  - Fixed graph tracer to follow cursor along the horizontal x-axis on the blue fitted curve rather than jumping vertically.
  - Eliminated hover horizontal scrollbar on the teacher leaderboard table caused by row translation.
  - Applied `minmax(0, ...)` constraints on Step 9 grid so High-DPI canvas scales cleanly without pushing round cards outside the container card.
  - Fixed `Broadcast Target` to overwrite previously randomized per-group targets.

## 2026-10-28 — Streamlined 9-Step Horizontal Projectile Ramp Slideshow with Teacher Checkpoint Gates & Single-Computer Group Roster Fan-Out
**Patterns Updated**: `cast-aligned-webapp-design.md`, `classroom-projection-and-high-contrast-theming.md`, `firebase-auth-gotchas.md`.
**Files Updated**: `Unit_2/projectile_target_range/index.html`, `Unit_2/projectile_target_range/js/student-app.js`, `Unit_2/projectile_target_range/dashboard.html`, `Unit_2/projectile_target_range/js/teacher-board.js`, `Unit_2/projectile_target_range/css/style.css`, `assets/lessons-data.js`, `sync-classroom/student-rules-check.js`, `partials/footer.html`.

**Changes**:
- **9-Step Guided Slideshow (`Unit_2/projectile_target_range/index.html` & `js/student-app.js`)**:
  - Replaced the single-screen open-ended workbench with a linear, 1-step-at-a-time guided slideshow (`Slide 0` Group Setup + `Steps 1–9`) featuring custom SVG visual diagrams for each build stage.
  - **Single-Computer Group Login & Roster Tracking**: Only one student per table signs in with Google (`@orangeusd.org`), auto-loads their name and period from Firestore `roster/{studentId}`, and adds all teammates by Name and 6-digit Student ID (`groupMembers` array).
  - **Hard Teacher Approval Pauses at Step 3 & Step 6**: Students cannot advance past Step 3 (bottom ramp curve cut & taped) or Step 6 (meter stick taped to floor) until Mr. Mudry approves their group on his dashboard (`step3Approved` / `step6Approved`).
  - **Step 8 Empirical Calibration Table & Step 9 Target Prediction Graph**: Requires at least 4 valid calibration drops at 10 cm intervals before unlocking Step 9, where students use their fitted curve to predict release marks for Rounds 1, 2, and 3.
- **Teacher-Only Control & Scoring Dashboard (`Unit_2/projectile_target_range/dashboard.html` & `js/teacher-board.js`)**:
  - Locked behind a strict teacher-only authentication gate (`rmudry@orangeusd.org` / `ryan.mudry@gmail.com`).
  - **Live Step 3 & Step 6 Approval Queue**: Displays flashing approval cards whenever a group pauses at Step 3 or Step 6, plus inline `Approve Step 3` and `Approve Step 6` buttons for every table (Tables 1–9).
  - **Multi-Student Group Roster Verification & Grade Fan-Out**: Automatically matches `groupMembers` against the period's `roster` collection, lets Mr. Mudry add/remove students from a period roster dropdown, and fans out all step approvals and Round 1–3 scores (`totalScore`, `score`, `maxPoints: 30`, `percentage`) to **every group member's individual Firestore document** (`student_results/unit2_projectile_target_range/students/{studentId}`).
- **Day 44 Curriculum Alignment (`assets/lessons-data.js`)**:
  - Updated Day 44 (`2026-10-29`, Block Schedule for Periods 0, 1, 3, 5) to feature the streamlined Horizontal Projectile Marble Ramp Lab (`Unit_2/projectile_target_range/index.html`).

## 2026-10-28 — Unit 2 Dashboard & Lesson Data Link Integration for Projectile Target Range Lab
**Patterns Updated**: `dashboard-layout.md`.
**Files Updated**: `unit2-dashboard.html`, `assets/lessons-data.js`, `Unit_2/projectile_target_range/index.html`, `partials/footer.html`.

**Changes**:
- **Unit 2 Dashboard Link & Cache-Busting**: Added prominent Hero action button (`🎯 Target Range Solver & Calibration Lab ↗`) on `unit2-dashboard.html`, refreshed the `assets/lessons-data.js?v=20261028` cache-buster query string, and linked `Unit_2/projectile_target_range/index.html` directly inside the `assignments` array for Day 43 (`2026-10-28`) and Day 44 (`2026-10-29`) so it renders as an active clickable assignment card rather than a planned notice.
- **Navigation Fix**: Updated the `← Unit 2` back-link in `Unit_2/projectile_target_range/index.html` to point to `../../unit2-dashboard.html`.

## 2026-10-28 — Paper Roller Coaster Engineering Challenge (Day 44 P1, 3, 5)
**Patterns Updated**: low-stress-worksheet-skill.md, classroom-projection-and-high-contrast-theming.md, cast-aligned-webapp-design.md.
**Files Added/Updated**: assets/lessons-data.js, Unit_2/worksheets/Day44_Paper_Roller_Coaster_Challenge.html, Unit_2/paper_roller_coaster/index.html, partials/footer.html.

**Changes**:
- **Day 44 Lesson Plan Differentiation (assets/lessons-data.js)**:
  - Pivoted Day 44 regular physics (Periods 1, 3, 5) from the tabletop projectile target lab to a hands-on Paper Roller Coaster Engineering Challenge.
  - Codified the 3 strict non-negotiable engineering requirements: (1) Hill drop > 20 cm, (2) Complete 360-degree vertical loop without falling, (3) Uphill finish climbing >= 20 cm above the lowest track point.
  - Configured energy conservation AI mentor concept chat bell-ringer and aligned NGSS standards (HS-PS3-2, HS-PS3-3, HS-ETS1-2, HS-PS2-1).
- **Print-Ready Low-Stress Student Worksheet (Day44_Paper_Roller_Coaster_Challenge.html)**:
  - Strict 2-page letter print layout with atomic budgets and zero second-page spillover.
  - Page 1: Student metadata header, 3 design constraint callouts, physics core formulas (E_p = mgh, E_k = 0.5mv^2, v_top >= sqrt(gr)), track elevation Table 1 with rule checks, and scaled engineering blueprint dot-grid canvas.
  - Page 2: Compact running header, 3-step iteration & troubleshooting log, 3-run official verification table, official teacher sign-off card, and CER energy accounting conclusion.
- **Teacher Projector Arena & Build Deck (Unit_2/paper_roller_coaster/index.html)**:
  - High-contrast classroom projector dashboard with giant visual requirements banner (Hill > 20 cm, Vertical Loop, Finish >= 20 cm).
  - Classroom countdown build timer with 15m, 30m, 45m, 60m, 75m presets and Web Audio chime alert.
  - Live Table Verification Tracker (Tables 1-9) with 3-checkbox verification and instant 1-click teacher certify button with audio fanfare.
  - Physical loop energy architecture SVG schematic illustrating potential vs kinetic energy trade-offs.

## 2026-10-28 — Projectile Target Range: Round-Based Accuracy Scoring System (3 Rounds + Tie-Breaker)
**Patterns Updated**: cast-aligned-webapp-design.md, classroom-projection-and-high-contrast-theming.md.
**Files Added/Updated**: Unit_2/projectile_target_range/index.html, Unit_2/projectile_target_range/dashboard.html, Unit_2/projectile_target_range/css/style.css, Unit_2/projectile_target_range/js/student-app.js, Unit_2/projectile_target_range/js/teacher-board.js, partials/footer.html.

**Changes**:
- **Round-Based Accuracy Scoring Architecture (0–10 Points)**:
  - Transitioned scoring from single 100-pt drops to a multi-round tournament structure: 3 base rounds (max 30 pts) plus an optional Round 4 (Tie-Breaker) to settle ties between top lab tables.
  - Points awarded per round based on accuracy: 10 pts (Bullseye / direct in cup, error <= 1.5cm), 9 pts (Lip / rim-in <= 3.5cm), 8 pts (Rim graze <= 6cm), 7 pts (<= 9cm), 6 pts (<= 12cm), 5 pts (<= 16cm), 4 pts (<= 20cm), 3 pts (<= 25cm), 2 pts (<= 30cm), 1 pt (<= 35cm), 0 pts (Miss > 35cm).
- **Teacher Projector Dashboard (dashboard.html & teacher-board.js)**:
  - Added dedicated Round Navigation Deck: Round 1, Round 2, Round 3, and Tie-Breaker (R4) tab controls with instant Firestore broadcasting.
  - Round-specific target controls: Universal target setting and randomized table distance generation (Tables 1–9) tailored to each round.
  - Multi-Round Table Leaderboard: Renders individual round scores (R1, R2, R3), cumulative Total Score (out of 30 pts), and Tie-Breaker column with active round column highlighting and gold rank medals.
  - Fast Drop Scoring Modal: Complete 0–10 quick accuracy point button grid with real-time measured distance calculator (error delta x and auto-scoring preview as teacher types).
- **Student Workbench (index.html & student-app.js)**:
  - Live Round Scorecard Deck: Displays real-time round statuses, individual round targets and predictions, points earned (0–10), and running total (out of 30 pts) + Tie-Breaker indicator.
  - Auto-synchronizes with teacher broadcast round: automatically updates target distance and prediction inputs, preserving previous rounds scores.
  - Real-time graph reading verification and submission lock-in.
- **Strict Compliance**: Zero LaTeX notation throughout, zero unpkg.com, zero in-browser Babel, and WCAG AAA high-contrast light mode.

## 2026-10-27 — Projectile Target Range: 2-Page Student Workbench & Teacher Projector Arena
**Patterns Updated**: `cast-aligned-webapp-design.md`, `classroom-projection-and-high-contrast-theming.md`.
**Files Added/Updated**: `Unit_2/projectile_target_range/index.html`, `Unit_2/projectile_target_range/dashboard.html`, `Unit_2/projectile_target_range/css/style.css`, `Unit_2/projectile_target_range/js/student-app.js`, `Unit_2/projectile_target_range/js/teacher-board.js`, `Unit_2/projectile_target_range/js/audio-synth.js`, `assets/lessons-data.js`, `partials/footer.html`.

**Changes**:
- **Separated Student Workbench & Teacher Projector Board Architecture**:
  - `index.html` (Student Tool): Zero-clutter lab tool on Chromebooks/phones. Auto-calculates theoretical air time (t = √(2Δy / 10)). Dynamically plots empirical calibration curve through measured trials. Students read release height h directly from their graph rather than relying on an algebraic equation solver. When a target distance Δx is entered, a horizontal dashed target guide line and curve intersection indicator are drawn. When students type their read release height, an interactive prediction pin appears on the graph with real-time visual alignment feedback (validating whether their point sits directly on the curve). Supports Tier 2 elevated targets, and locks in predictions with real-time Firestore sync.
  - `dashboard.html` (Teacher Arena): Projector-ready whole-room board (`font-projector` scaling). Controls active period (P0–P6), broadcasts universal or randomized table distances (preventing cross-table copying), renders a live 1D floor impact target radar strip with table pins, features 1-click live drop scoring (Swish, Rim, Rings, Miss) or metric error entry (±cm), and drives live class energy with zero-asset Web Audio API sound FX (metallic clink, fanfare arpeggio, rim bounce, buzzer).
- **Strict Compliance**: Pure Vanilla JS, zero `unpkg.com`, zero in-browser Babel, WCAG AAA high-contrast light mode with ink-slate text on crisp white cards, and strictly zero LaTeX notation throughout.


## 2026-10-27 — Cannon Duel Rebuild: Projectile Battles with Online Class Lobby
**Files Added/Updated**: `Cannon_duel/` (`index.html`, `css/style.css`, `js/engine.js`, `js/game.js`, `js/online.js`, `js/mock-firebase.js`; old game kept as `classic.html`), `firestore.rules` (section 12), `games.html`.

**Changes**:
- **Modes**: Single player vs Cannonbot (Easy/Medium/Hard, aims by simulation and improves each shot), two players on one device, and online class battles.
- **Physics**: g = 10 m/s², no air resistance, launch from the cannon pivot. Recon/📐 gives Δx and Δy pivot to pivot; landing flags report meters short/long; faded ghost paths show the last 3 shots. Heavy and triple ammo follow the same trajectory (mass independence).
- **Online**: `cannon_lobbies/{CODE}` (teacher-only create), `/teams/{uid}` (each team writes its own), `/matches/{id}` (only its teams update; pairing fields locked by rules). The shooter resolves a shot and stores it in a transaction that checks the turn; everyone replays the stored result. Turn timer with auto-skip, odd team plays Cannonbot, pairing avoids rematches, standings computed from match docs. `?join=CODE` links and reload auto-rejoin.
- **Testing**: `?mock=1&user=<name>` swaps in a localStorage Firebase stand-in so multiple tabs can play each other without sign-in (`user=rmudry` = teacher).


## 2026-10-27 — Impact Velocity Workbench: Subscript HTML Rendering & CSS Typography Normalization
**Patterns Updated**: `classroom-projection-and-high-contrast-theming.md`.
**Files Updated**: `Unit_2/impact_velocity_workbench/js/app.js`, `Unit_2/impact_velocity_workbench/css/style.css`, `partials/footer.html`.

**Changes**:
- **Fixed Subscript HTML Escaping in Scenario Header**: Resolved raw literal `<sub>` tag rendering (`v<sub>y</sub> ÷ v<sub>x</sub>`) in `.question-prompt` and `#levelTitle` by changing `.textContent` to `.innerHTML` in `app.js` (`loadScenario`).
- **Normalized `<sub>` and `<sup>` Baseline Typography**: Added standardized CSS typography rules (`font-size: 78%; line-height: 0; position: relative; vertical-align: baseline; bottom: -0.22em`) to `style.css` to prevent subscript elements from disrupting line-heights or creating uneven vertical gaps across desktop and Chromebook screens.


## 2026-10-27 — Impact Velocity & Vector Angle Workbench: Dedicated 2D Vector Simulator & Diagnostic Suite
**Patterns Updated**: `cast-aligned-webapp-design.md`, `classroom-projection-and-high-contrast-theming.md`.
**Files Added/Updated**: `Unit_2/impact_velocity_workbench/` (all 6 files: `index.html`, `css/style.css`, `js/audio.js`, `js/calculation-engine.js`, `js/calculator.js`, `js/canvas-sim.js`, `js/scenarios.js`, `js/app.js`), `impact-velocity/index.html`, `assets/lessons-data.js`, `partials/footer.html`.

**Changes**:
- **Dedicated Impact Velocity & Angle Interactive Workbench**: Created an inquiry simulation focused exclusively on 2D horizontal projectile impact velocity ($v_y = 10 \times t$, $v = \sqrt{v_x^2 + v_y^2}$, $\theta = \tan^{-1}(v_y \div v_x)$).
- **Picture-in-Picture (PiP) Velocity Vector HUD & Resultant Vector Guarantee**: Added a real-time inset card pinned to the top-right of the canvas, rendering the right triangle components ($v_x$, $v_y = 10 \times t$, hypotenuse $v$, and angle $\theta$). Guaranteed the resultant velocity vector $v$ is prominently rendered with a dedicated badge (`v = ... m/s`) alongside the purple hypotenuse arrow; at $t=0$ (before launch), the PiP displays the scenario's full impact right triangle preview rather than collapsing, and during flight renders both the active growing vector and background impact target guide.
- **Continuous Simulation Time Slider & Playback Scrubber**: Added a high-precision timeline scrubber bar allowing students to scrub flight time backward and forward ($t = 0.00\text{ s}$ to $t_{\text{impact}}$), step by $\pm 0.05\text{ s}$, or play/pause to observe the dynamic elongation of vertical speed $v_y$ at any millisecond.
- **Strictly Zero LaTeX Notation**: Applied clean plain-text/Unicode formulas throughout (`Δy`, `Δx`, `v = √(v_x² + v_y²)`, `θ = tan⁻¹(v_y ÷ v_x)`).
- **Hero Magnified 2D Vector Triangle**: Canvas simulation visualizes the real-time right triangle with component vectors ($v_x$ blue, $v_y$ orange, resultant $v$ purple, angle $\theta$ green arc) upon ground impact. Includes interactive hover/click 2.5x magnifier.
- **High-Visibility Trajectory Strobe Ghosts & Projections**: Fixed invisible strobe ghosts on short flights ($t < 0.5\text{s}$) by implementing dynamic adaptive strobe intervals ($\Delta t = 0.1\text{s}$ for short drops, $0.2\text{s}$, $0.25\text{s}$, up to $0.5\text{s}$ for high drops). Enhanced ghosts with semi-transparent ball bodies, center crosshairs, high-contrast time badges (`t=0.2s`), floor projections demonstrating constant horizontal velocity ($\Delta x = v_x \times \Delta t$), cliff ruler projections demonstrating accelerating vertical gravity ($y = \Delta y - 5t^2$), and faint dashed preview rings along the predicted trajectory.
- **Embedded Desmos Scientific Calculator**: Integrated the standard district-approved Desmos Scientific Calculator (`https://www.desmos.com/api/v1.9/calculator.js`) with DEG degree-mode preset, dark/light adaptive theming, large touch targets, and expression clearing.
- **Cognitive Misconception Diagnostics**: Targeted hints recognize when students linearly add $v_x + v_y$, omit square roots, have calculators in radians mode, or measure from the vertical wall.
- **High-Contrast Light Mode (WCAG AAA) & Projector Mode**: High-contrast saturated accents, dynamic canvas palette re-rendering, text scaling, Web Audio synthesizer, and speech synthesis narration.

## 2026-10-27 — Horizontal Projectile Workbench: Student Progress Sync & Firestore Rules Verification
**Patterns Updated**: `cast-aligned-webapp-design.md`, `classroom-projection-and-high-contrast-theming.md`.
**Files Added/Updated**: `Unit_2/horizontal_projectile_workbench/` (all 12 app files), `sync-classroom/verify-assignment-auth.js`, `partials/footer.html`.

**Changes**:
- **Added Horizontal Projectile Workbench Webapp**: Comprehensive student inquiry apparatus combining strobe photogate data collection (Lab 1 & 2) and guided 2-step target launch missions (M1–M6, H1–H2).
- **Verified Firestore Student-Permission Compliance**: Document ID strictly adheres to `studentId = email.split('@')[0]` with subcollection path `student_results/unit2_day42_horizontal_projectile_workbench/students/{studentId}`. Zero parent document writes from student sessions.
- **Immediate & Debounced Progress Saving**: Hard actions (step submissions, answers, mission advances, hints) flush immediately (`queueSave(true)`) to prevent lost work. User input modifications (data entry, sliders, crosshairs) debounce 800ms. Tab switching and Chromebook lid close immediately flush via `visibilitychange`, `pagehide`, and `beforeunload`.
- **Pre-Flight Verification**: Passed synthetic student authentication write and read-back against deployed Firestore security rules with zero permission or `undefined` payload errors.

## 2026-10-25 — Worksheet Generator & Templates: 5 Targeted Cognitive Dissonance & Precision Fixes
**Patterns Updated**: `low-stress-worksheet-skill.md`, `cast-data-analysis-practice-suite.md`.
**Files Updated**: `.agents/skills/low-stress-worksheet/SKILL.md`, `.agents/skills/low-stress-worksheet/scripts/render_worksheet.py`, `cast-data-practice/index.html`, `cast-data-practice/css/styles.css`, `cast-data-practice/js/app.js`, `cast-data-practice/js/scenarios.js`.

**Changes**:
- **Fixed String Concatenation in Custom CER Zone Headers (`ZONE BEVIDENCE` Bug)**: All CER code paths (both default template and custom override branches in `app.js` and `render_worksheet.py`) now enforce strict prefix formatting: `"☐ ZONE A — CLAIM: "`, `"☐ ZONE B — EVIDENCE: "`, and `"☐ ZONE C — REASONING: "` with an explicit space/em-dash separator, stripping any malformed leading prefix from custom prompts.
- **Synchronized Numeric Precision Between Data Tables and Question Prompts**: Updated Table 1 numeric formatting in both screen and print views (`app.js`) to dynamically detect decimal precision or use column overrides, ensuring 2-decimal values (e.g. Chemical Kinetics Trial 5 rate `2.75 mL/s`) display with full precision rather than truncating to `2.8` while Question 5 cites `2.75 mL/s`.
- **Dynamic Clearance for 2-Line Question Prompts (Q3 Overlap Fix)**: Expanded `.prompt-line` bottom margin to `8px` (`line-height: 1.35;`) and added `margin-top: 6px; clear: both;` to `.ws-calc-box`, ensuring multi-line prompts never collide with calculation workspace borders.
- **Standardized Symmetrical Blank Substitution Fraction in Q3**: Standardized blank fill-in slots across HTML and JS templates to `= ( ____ − ____ ) / ( ____ − ____ )` with uniform widths, and verified the helper watermark reads `"Show work: substitution, arithmetic & unit simplification"`.
- **Sanitized Chemical Equations & Preserved Case-Sensitive Element Formulas in Titles**: Cleaned chemical reaction strings (`Mg(s) + 2HCl(aq) → MgCl₂(aq) + H₂(g) + Heat.`) and removed `text-transform: uppercase` from `#pTableCaption` to ensure formulas like `HCl` and `MgCl₂` never get corrupted into `HCL` or `MGCL₂`.
- **Dashed Line Segment for Trendline Legend Key**: Configured custom Chart.js legend label generators in both the screen and print snapshot engines (`app.js`) to render dashed line segments (`- -`) for best-fit trendline series (`borderDash: [8, 5]`, `pointStyle: 'line'`) rather than circular point markers, establishing 1:1 visual fidelity between the legend and the plotted line.

## 2026-10-25 — Worksheet Generator Agent & Rendering Pipeline: Subscripts, Checkboxes, Table Numbering & Font Legibility
**Patterns Updated**: `low-stress-worksheet-skill.md`, `cast-data-analysis-practice-suite.md`.
**Files Updated**: `.agents/skills/low-stress-worksheet/SKILL.md`, `.agents/skills/low-stress-worksheet/scripts/render_worksheet.py`, `cast-data-practice/index.html`, `cast-data-practice/css/styles.css`, `cast-data-practice/js/app.js`, `cast-data-practice/js/scenarios.js`.

**Changes**:
- **Banned Programmer Underscore Variables & Enforced Scientific Subscripts**: Replaced all instances of `F_net` and `P_rate` with standard symbols (`F`, $F_{\text{net}}$ / `F<sub>net</sub>`, and $R_{\text{O}_2}$ / `R<sub>O₂</sub>`), and formatted chemical formulas (`O₂`, `CO₂`, `NaHCO₃`, `H₂O`). Added a post-processing regex sanitizer (`([A-Za-z]+)_([A-Za-z0-9]+) -> \1<sub>\2</sub>`) in both JS (`app.js`) and Python (`render_worksheet.py`) that scrubs duplicate prefix tokens (`F_ F_net`).
- **Fixed Missing Spaces in CER Zone Headers**: Updated zone headers in HTML and JS to ensure consistent em-dash separators and spacing (`ZONE A — CLAIM:`, `ZONE B — EVIDENCE:`, `ZONE C — REASONING:`).
- **Isolated Multi-Line Prompt Containers from Workspace Boxes**: Ensured `.prompt-line` has `height: auto; overflow: visible; margin-bottom: 6px;` and verified calculation scratch watermark text reads `"Show work: substitution, arithmetic & unit simplification"` with zero typo bugs.
- **Eliminated Double Checkboxes & Added 2-Column Grid for Q5 Options**: Stripped any leading `☐` or `[ ]` characters from option strings before rendering, ensuring exactly one checkbox is prepended. Formatted concise options into a responsive 2-column CSS grid (`grid-template-columns: 1fr 1fr; gap: 4px 16px;`).
- **Synchronized Table 1 Numbering Across All Scenarios**: Standardized all primary experimental data tables on Page 1 as `Table 1: [Title]` across all 8 scenarios so Page 1 tables match the `"from Table 1"` prompt reference in Question 4.
- **Suppressed Slashed Zeros on Coordinate Readouts**: Applied `font-variant-numeric: normal; font-feature-settings: "zero" 0;` and a clean sans-serif font stack (`Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`) on all coordinate boxes, values, and numerals so zeros render as crisp open ovals rather than slashed zeros resembling Greek theta ($\theta$).

## 2026-10-25 — Worksheet Generator Agent & HTML/CSS Template: 7 Layout & Cognitive Dissonance Invariants
**Patterns Updated**: `low-stress-worksheet-skill.md`, `cast-data-analysis-practice-suite.md`.
**Files Updated**: `.agents/skills/low-stress-worksheet/SKILL.md`, `.agents/skills/low-stress-worksheet/scripts/render_worksheet.py`, `cast-data-practice/index.html`, `cast-data-practice/css/styles.css`, `cast-data-practice/js/app.js`, `cast-data-practice/js/scenarios.js`.

**Changes**:
- **Fixed Prompt Text Wrapping & Flex Alignment (CSS Bug)**: Converted all `.prompt-line` blocks to 2-column flex rows (`align-items: flex-start; gap: 8px;`) with `.prompt-badge-group` (`flex-shrink: 0; white-space: nowrap;`) holding `☐ (N) VERB` and `.prompt-body` holding text, preventing wrapped lines from rendering above numbers or checkboxes.
- **Eliminated Formula-vs-Unit Dissonance in Q3 (CALCULATE)**: Replaced hardcoded `Δy / Δx` with dynamic symbolic formula generation matching target units (e.g., `Speed = ΔDistance / ΔAge = (x₂ − x₁) / (y₂ − y₁)` for `km/Ma`, vs `Slope = Δa / ΔF = (a₂ − a₁) / (F₂ − F₁)` for `(m/s²)/N`).
- **Simplified Page 1 "Experimental Controls"**: Limited controls to at most 2 plain-English bullet points at an 8th-to-10th grade reading level, stripping out sensor tolerances and equipment jargon.
- **Cleaned Up Graph Axis Labels & Duplicate Legend Symbols**: Formatted axis labels strictly as `[Variable Name] ([Unit Symbol])` (e.g. `Oceanic Crust Age (Ma)` and `Distance from Ridge Crest (km)`); matched single geometric point style per series across data table, graph legend, and prompt text.
- **Unpacked Q4 CER Paragraph into Embedded Zone Checklists**: Truncated main Q4 prompt to 1 single sentence; placed checkable criteria micro-items (`☐`) directly into headers of `ZONE A — CLAIM`, `ZONE B — EVIDENCE`, and `ZONE C — REASONING`.
- **Fixed Sub-Header Typos & Standardized Unicode Ballot Boxes**: Cleaned Zone C header text and replaced ASCII `[ ]` brackets in Q2 and Q5 with uniform Unicode ballot boxes (`☐`).
- **Removed Redundant Header Repetition on Page 2**: Replaced multi-line title banners on Page 2 with a compact single-line running header (`Title | Student: _____ | Period: ___ | Page 2 of 2`), freeing 0.75+ inches of vertical handwriting space.

## 2026-10-25 — CAST Data Practice Suite: Cognitive Dissonance Layout Fixes & Low-Stress Worksheet Integration
**Patterns Updated**: `cast-data-analysis-practice-suite.md`.
**Files Updated**: `cast-data-practice/index.html`, `cast-data-practice/css/styles.css`, `cast-data-practice/js/app.js`.

**Changes**:
- **Eliminated Cognitive Dissonance & Friction Points on Printed 2-Page Worksheets**:
  - **Stacked Table-Graph Proximity & Zero Truncation (Page 1)**: Moved Investigation Narrative and Experimental Controls side-by-side into a compact Setup Grid (`.p-setup-grid`), enabling Table 1 to span full page width directly stacked above the Graph. All 6 trials (including `500.0 km`) fit with generous padding and zero row clipping.
  - **Clean Vertical Fraction & Open Scratch Area (Question 3)**: Replaced cramped text strings (`Δy/Δx = ( )/( )`) with a true vertical fraction template (`\frac{y_2 - y_1}{x_2 - x_1} = \frac{(___ - ___)}{(___ - ___)}`) with horizontal fraction bars, followed by an open, unlined calculation workspace box with subtle italic watermark for student scratch work.
  - **Open Scaffolding for CER Argumentation (Question 4)**: Completely eliminated confusing bracketed cloze choices (`[faster than / slower than]`, `[Atlantic Age] Ma old`) from student print copies. Replaced with a clean single-line Claim starter (`Claim: ...`), explicit rubric guidance cues, and discrete physical ruled lines for Evidence and Reasoning.
  - **Coordinate Locator Accuracy (Question 1)**: Corrected given X coordinate extraction from `anatomy.locatorPrompt` (e.g. `300 km`), preventing Y values (e.g. `4.5`) from incorrectly displaying as the given X coordinate.
  - **Accessible Graph Key Accuracy**: Renamed `Prey / Series` to `Dataset / Series` for multi-disciplinary validity (Earth Science, Physics, Chemistry). Fixed multi-word series slope matcher so rates (e.g. `0.050 Ma/km (20 km/Ma)`) populate into the `Model Rate` column without blank cells.
  - **Strict 2-Page Budgeting**: Guaranteed exact 2-page fit with zero 3rd-page spillover.

## 2026-10-25 — Low-Stress Worksheet Generator Skill: Antigravity Skill + Script Architecture
**Patterns Added**: `low-stress-worksheet-skill.md`.
**Files Added**: `.agents/skills/low-stress-worksheet/SKILL.md`, `.agents/skills/low-stress-worksheet/resources/worksheet_schema.json`, `.agents/skills/low-stress-worksheet/scripts/render_worksheet.py`, `.agent/skills/low-stress-worksheet` (symlink), `output/test_worksheet.json`, `output/test_worksheet.html`.

**Changes**:
- **Integrated Antigravity Native Skill + Script Architecture**:
  - Implemented the three-tier split: `SKILL.md` (instructions & cognitive heuristics), `resources/worksheet_schema.json` (declarative contract), and `scripts/render_worksheet.py` (deterministic compiler).
  - Maintained discovery in `.agents/skills/low-stress-worksheet/` with `.agent/skills/` symlink compatibility.
- **Enforced Hard Formatting Invariants**:
  - **Atomic Containers**: Enforced `estimated_total_height_in <= 8.0` inches per problem card (`keep_together_atomic: true`), backed by automated CLI exit code `2` failure if a problem exceeds page bounds.
  - **Split-Attention Elimination**: Stimulus context restricted to $\le 2$ sentences, with extracted givens cards and embedded diagram tags.
  - **One Verb Per Prompt**: Enforced atomic command verbs (`Calculate`, `Sketch`, `Identify`) per sub-prompt.
  - **Signal Constraints**: Automatic conversion of `*italic constraints*` to styled inline constraint elements.
  - **Strict No-LaTeX Policy**: Integrated site-wide Unicode standard (`Δ`, `²`, `³`, `·`, `−`, `x₀`) across JSON schema and HTML output.
- **Dynamic Workspace Sizing Heuristics ("Solve Before Sizing")**:
  - Enforced that teacher solutions and step counts are drafted before workspace heights are calculated.
  - Built archetypes: `zoned_calculation` (`max(1.25, step_count * 0.55)` in), `dot_grid_canvas` (radial gradient dot grids), `ruled_prose` (`ruled_line_count = step_count + 1`), `claim_evidence_reasoning`, and `short_value_box`.
  - Added faded scaffolding stems on Problem 1 with independent graduation on Problem 2.
- **Deterministic Python Compiler (`render_worksheet.py`)**:
  - Zero external dependencies (`html`, `json`, `re`, `sys`, `pathlib`).
  - Compiled and verified a 2-problem test worksheet (`output/test_worksheet.html`, `output/test_worksheet.pdf`) confirming multi-column zoned flex boxes, 14px radial dot grids, and screen-only teacher key toggle.

## 2026-10-25 — CAST Data Practice Suite: 2-Page Print Standard, Semantic Colors & B&W Accessibility
**Patterns Updated**: `cast-data-analysis-practice-suite.md`.
**Files Updated**: `cast-data-practice/index.html`, `cast-data-practice/css/styles.css`, `cast-data-practice/js/app.js`, `tests/test_cast_data_practice.js`, `partials/footer.html`.

**Changes**:
- **Semantic Prey / Condition Color Mapping (`resolveSeriesVisuals`)**:
  - Solved color mismatch where series colors were assigned arbitrarily by array index (e.g. Green Prey plotted as cyan, Blue Prey plotted as green).
  - Implemented dynamic semantic color detector scanning series labels for natural color keywords (`green`/`emerald`, `red`/`crimson`, `blue`/`azure`, `yellow`/`amber`, `orange`, `purple`, `pink`, `black`/`dark`) with high-contrast WCAG AAA light and dark mode adaptations.
- **Black & White / Photocopy Accessibility & Dual-Coding**:
  - Added distinct geometric marker shapes (`circle ●`, `rect ■`, `triangle ▲`, `rectRot ◆`, `crossRot ✕`) and distinct line dash patterns (`Solid []`, `Dashed [8, 4]`, `Dotted [3, 3]`, `Dash-Dot [10, 3, 2, 3]`, `Long-Dash [14, 5]`).
  - Increased marker point size to `pointRadius: 8`, `pointHoverRadius: 11`, with `pointBorderWidth: 2.5` white borders for crisp visual separation even when curves overlap.
  - Formatted Chart.js legend with marker symbols and line style text (e.g. `● Green Prey (Solid Line)`).
  - Added dedicated **Accessible Graph Key** (`#pGraphAccessLegend`) beneath the graph on Page 1 explicitly listing marker symbols, dataset names, line patterns, and rate of change models.
- **2-Page Printable Worksheet Architecture (`#printWorksheet`)**:
  - Replaced cramped 1-page layout with a structured, professional **2-Page Letter Portrait Standard** (`@page { size: letter portrait; margin: 0.38in 0.45in; }`):
    - **Page 1**: Header block, Investigation Procedure & Setup narrative, Evidence Grid (Data Table + Large Graph Box scaled from 1.85in up to 4.8in + Accessible Legend Key), and Page 1 Footer (`Page 1 of 2`).
    - **Page 2**: Running Header with Title and Student/Period/Score fields, Question 1 (Graph Reading & Decoding with wide blank), Question 2 (Pattern Selection with `[ ]` checkboxes), Question 3 (Quantitative Rate of Change with boxed Setup Work formula `Δy / Δx = ( ___ − ___ ) / ( ___ − ___ )`), Question 4 (Structured 3-part CER with Claim underline, 6 ruled lines for Evidence, 5 ruled lines for Reasoning, and 4-point Rubric bar), Question 5 (Prediction & Synthesis), and Page 2 Footer (`Page 2 of 2`).
  - Increased base typography from unreadable 6-7pt to clean 8.8–9pt (1.35 line height) with ruled writing guides.
  - Guaranteed clean page breaks (`page-break-after: always` on Page 1, `page-break-before: always` on Page 2).
    - Upgraded Page 1 to a **2-Row Sequential Investigation Layout**: Row 1 contains the Data Table (55–63%) and Experimental Controls (35–43%) side-by-side; Row 2 contains the full-width widescreen landscape Graph snapshot (1000×460, 2:1 aspect ratio) and 3-column Accessible Graph Key with zero text truncation.
    - Synchronized dual-coded marker symbols (●, ■, ▲) into Table 1 column headers in both on-screen and print modes to bridge the semantic gap between tabular data and graph lines.
    - Added left-column Experimental Controls & Protocol Verification panel (`#pTableControlsBox`) balancing the page height alongside Table 1.
    - Converted Accessible Graph Key into a crisp 3-column table (`32%`, `40%`, `28%`) with non-wrapping headers and abbreviated rate units (`org/gen`).
    - Enforced Productive Pedagogical Friction: blank worksheets strictly output `Setup Work: Δy / Δx = ( ___ − ___ ) / ( ___ − ___ )` with zero coordinate leakage.
    - Expanded Page 2 CER writing guides to 7 ruled lines for Evidence and 6 ruled lines for Reasoning with exact 10.18in page budgeting.
- **Automated Validation**:
  - Verified 100% pass on `tests/test_cast_data_practice.js` including new unit tests for `resolveSeriesVisuals`.
  - Verified 2-page print rendering via headless Puppeteer and visual `pdftoppm` inspection.

## 2026-10-23 — Student Data Audit: Hot Wheels Air Brake Lab Forensics & Remediation Protocol (`admin/reports/`)
**Patterns Updated**: `student-data-audit-report.md`.
**Files Created/Updated**: `admin/reports/Hot_Wheels_Air_Brake_Lab_Data_Audit_Report.html`, `admin/reports/Hot_Wheels_Air_Brake_Lab_Data_Audit_Report.pdf`, `admin/reports/index.html`, `scripts/compile-hot-wheels-report-pdf.js`.

**Changes**:
- **Comprehensive Cross-Period Telemetry Audit (Periods 1, 2, 3)**:
  - Audited 35 student datasets from `student_results/unit2_day37_hot_wheels_air_resistance` joined with `roster` schema.
  - Established Period 1 baseline benchmark: **Zayd Abuebaid (403767)** (`159.7 → 105.7 → 94.0 → 78.0 cm`, -51.2% monotonic aerodynamic decay).
  - Detected and categorized 7 anomalous/corrupted datasets across sections:
    - **Period 1 (1 anomaly)**: Airan Morales (385835) recorded stopwatch seconds/meters (`1.1, 1.0, 1.0, 0.5`) rather than track centimeters.
    - **Period 2 (2 anomalies)**: Anthony Baez (389113) entered partner decimal typo `1.07` vs `107 cm` (Pod 2C); Jacqueline Cabrera (425747) experienced sudden Fan 3 crash/stall to `13.7 cm` vs `126.3 cm`.
    - **Period 3 (4 anomalies in Pod 3D + 1 corrupted draft)**: Pod 3D (Lesslie Enriquez Rodriguez, Emily Miranda Silio, Jimena Herrera Morales, Marleny Vazquez Ibarra) recorded unphysical Fan 2 surge (`175.0 cm > 161.0 cm`), Lesslie entered mixed units, Marleny entered partner typo `1` on Fan 1, and Kimberly Bonola-Pinto (397380) submitted a stray single-entry draft.
- **Engineered Standardized 2-Page Letter Report**:
  - Generated `admin/reports/Hot_Wheels_Air_Brake_Lab_Data_Audit_Report.html` following strict Print CSS budget (`@page { size: letter portrait; margin: 0.22in 0.28in; }`, zero overflow).
  - **Page 1**: Telemetry KPIs (35 analyzed, 21 authentic [60%], 7 flagged [20%], 7 drafts [20%]), Section Pacing Matrix, and Master Anomaly Directory strictly sorted by period (P1 &rarr; P2 &rarr; P3).
  - **Page 2**: Dedicated In-Class Teacher Remediation Protocol in a 2-column layout (Morning P1/P2 vs P3/Pedagogical Anchors) featuring exact student-desk verbal coaching scripts and draft checklists.
  - Compiled exact 2-page PDF `admin/reports/Hot_Wheels_Air_Brake_Lab_Data_Audit_Report.pdf` via Puppeteer.
- **Reports Vault Integration**:
  - Linked interactive web report and downloadable PDF card at top of `admin/reports/index.html`.

## 2026-10-23 — Curriculum Progression: Day 40 CAST 3D Performance Task Bell-Ringer (`assets/lessons-data.js` & `Unit_2/outline.md`)
**Patterns Updated**: `bell-ringer-config.md`.
**Files Updated**: `assets/lessons-data.js`, `Unit_2/outline.md`, `unit2-dashboard.html`, `partials/footer.html`.

**Changes**:
- **Upgraded Day 40 Bell-Ringer to Authentic CAST 3D Performance Task**:
  - Replaced the passive "deep breath / formula check" text prompt on Day 40 with a multi-step **CAST 3D Performance Task: Autonomous Delivery Pod Emergency Braking & Stopping Distance Telemetry** (`cast_challenge`).
  - Aligned 3D components: `HS-PS2.A: Forces & Motion` (DCI), `SEP-5: Mathematical & Computational Thinking` (SEP), `CCC-2: Cause & Effect / Scale & Proportion` (CCC).
  - Configured 4 scaffolded performance steps:
    1. **Part 1 (Cloze Dropdown)**: Vector directions and signs (stopping force opposite forward motion, negative deceleration), and inverse mass scaling ($F_{\text{net}} = m \cdot a \implies$ doubling mass cuts acceleration in half and increases stopping distance).
    2. **Part 2 (Data Calculation)**: Quantitative deceleration calculation ($a = (v - v_0) / \Delta t = -6.0\text{ m/s}^2$, target magnitude $6.0\text{ m/s}^2$).
    3. **Part 3 (Data Calculation)**: Net horizontal braking force calculation ($F_{\text{net}} = m \cdot a = 800\text{ kg} \cdot 6.0\text{ m/s}^2 = 4,800\text{ N}$).
    4. **Part 4 (AI Reasoning Chat)**: Defending Newton's 3rd Law road-tire interaction pairs ($F_{\text{road on tires}} = -F_{\text{tires on road}}$) with the AI Physics Mentor.
  - Strictly enforced the site-wide No-LaTeX policy (Unicode `Δt`, `v₀`, `m/s²`, standard fractions).
  - Synchronized `Unit_2/outline.md` Day 40 documentation, bumped cache buster in `unit2-dashboard.html` (`v=20261023`), and refreshed footer deployment timestamp.

## 2026-10-22 — Interactive Game Architecture: Epic 3D Tic-Tac-Toe 2077 & 4×4×4 Qubic Rebuild (`epic-ttt/`)
**Patterns Added**: `epic-3d-ttt-and-qubic.md`.
**Patterns Updated**: `classroom-projection-and-high-contrast-theming.md`.
**Files Created/Updated**: `epic-ttt/index.html`, `epic-ttt/styles.css`, `epic-ttt/game.js`, `partials/footer.html`.

**Changes**:
- **Rebuilt Game Architecture from Bloated Vite Bundle to Clean Native Vanilla Stack**:
  - Replaced the fixed 400x500px React bundle with a modular, responsive vanilla webapp (`epic-ttt/index.html`, `epic-ttt/styles.css`, `epic-ttt/game.js`).
  - Added **4×4×4 Qubic Mode (64 cells, 76 lines)** alongside 3×3×3 Classic (27 cells, 49 lines), solving the first-player center-trick forced win and offering chess-like depth.
  - Implemented **3 AI Difficulty Tiers**: Rookie (Easy), Tactician (Medium), and Cyber-Master (Unbeatable / Expert) featuring Minimax Alpha-Beta pruning for 3x3x3 and 2-ply threat-lookahead with fork detection for 4x4x4 Qubic.
  - Added **Local 2-Player Pass & Play Mode** for peer challenges and classroom tournaments.
  - Added **Interactive Dual-View Board**: 3D perspective cube with mouse/touch drag rotation, camera quick-snaps, elevation/gap slider, auto-spin, alongside an exploded 2D layer slice view with synchronized cross-layer hover and coordinate inspector.
  - Integrated **Real-Time Threat Radar**: Highlights lines with $N-1$ marks to train 3D spatial reasoning.
  - Integrated zero-asset **Web Audio API polyphonic sound synthesizer** (move clicks, threat pings, win/loss fanfares).
  - Enforced full site compliance: WCAG AAA High-Contrast Light Mode (`#btn-theme-toggle`), universal root font scaling (Normal, Large, Projector), zero unpkg, zero Babel.

## 2026-10-22 — Curriculum Progression: Day 39 Differentiated Schedule (Rocket Launch P0,4,5,6 & Catch-Up Studio P1,2,3)
**Files Updated**: `assets/lessons-data.js`, `Unit_2/outline.md`, `unit2-dashboard.html`, `partials/footer.html`.

**Changes**:
- **Single Source of Truth (`assets/lessons-data.js`) Day 39 Alignment**:
  - Differentiated Day 39 (`2026-10-22`) curriculum for the two distinct cohort tracks:
    - **Periods 0, 4, 5, 6 (Physics & Honors Physics)**: **Cardstock Rocket Phase 2 Launch Operations**. Outdoor pneumatic launches at 80–100 PSI testing isolated engineering variables (mass ballast, fuselage length, fin profile, or nose cone), recording 3-timer flight telemetry (hang time, apogee altitude, ground range), and placing touchdown coordinates on the Leaflet campus recovery map (`Unit_2/rocket_phase2/index.html`).
    - **Periods 1, 2, 3 (Conceptual Physics)**: **Unit 2 Catch-Up & Lab Revision Studio**. Dedicated in-class work session for completing, revising, and submitting the **Hot Wheels Coasting Baseline Lab** (`Unit_2/hot_wheels_coasting/index.html`) and **Hot Wheels Wind Resistance & Air Brake Lab** (`Unit_2/hot_wheels_air_resistance/index.html`), supported by dual-layer local and cloud auto-save.
  - Formatted daily lesson card with clear track headers (`🚀 Periods 0, 4, 5, 6` and `🏎️ Periods 1, 2, 3`), distinct essential questions, structured assignments, and practice tools.
  - Included explicit NGSS standards array: `["HS-PS2-1", "HS-ETS1-2", "HS-PS2-2"]`.
  - Upheld all site policies: zero LaTeX syntax (plain text / Unicode formulas only), zero teacher keys exposed.
- **Coursework Outline & Dashboard Cache Busters**:
  - Updated `Unit_2/outline.md` Day 39 entry to document both tracks.
  - Bumped cache buster in `unit2-dashboard.html` to `v=20261022` to ensure immediate browser hydration.
  - Refreshed site footer deployment timestamp via `node scripts/update-timestamp.js`.

## 2026-10-21 — Curriculum Alignment: Day 31, Day 36 & Day 37 Dashboard & Outline Cleanup (`assets/lessons-data.js` & `Unit_2/outline.md`)
**Changes**:
- **Linked Cardstock Rocket Engineering Google Doc & Cleaned Day 31**:
  - Linked Google Doc `https://docs.google.com/document/d/1fsDiE0mtPhklifH_eB5T-gsIUCMKgAzTz2M_CIUKpMU/edit?usp=sharing` directly to the Day 31 assignment card (`Open Google Doc ↗`) in `assets/lessons-data.js` and in Day 31 links within `Unit_2/outline.md`.
  - Retained the printable 2-page student worksheet PDF in `resources` for physical classroom distribution.
  - Removed `Unit_2/Cardstock_Rocket_Physics_Tie_Ins.md` from Day 31 dashboard links, resources, and outline.
- **Removed Action-Reaction Collision Investigation Sheet from Day 36**:
  - Removed "Action-Reaction Collision Investigation Sheet" from Day 36 `assignments` in `assets/lessons-data.js` and from Day 36 Links in `Unit_2/outline.md`.
  - Day 36 is now focused purely on the two active inquiry webapps: Hot Wheels Coasting Baseline (Periods 1, 2, 3) and Cardstock Rocket Phase 2 (Periods 0, 4, 5, 6).
- **Removed Third Law Paradox & System Boundaries from Day 37**:
  - Removed legacy "Resolving the Third Law Paradox & System Boundaries" topic, "The Horse-and-Cart Dilemma" bell-ringer, "Resolving the Third Law Paradox Worksheet", and "System Boundaries & The Horse-Cart Paradox Guide" from Day 37.
  - Re-anchored Day 37 cleanly to actual dual-track classroom investigations:
    - **Periods 1, 2, 3**: Hot Wheels Wind Resistance & Air Brake Lab (`Unit_2/hot_wheels_air_resistance/index.html`), focusing on aerodynamic drag and net deceleration forces (`F_net = F_friction + F_drag`).
    - **Periods 0, 4, 5, 6**: Cardstock Rocket Phase 2 Controlled Variable Forensics Studio (`Unit_2/rocket_phase2/index.html`), focusing on Rocket A vs. B precision fabrication and flight stability balance.
  - Synchronized `Unit_2/outline.md` with `assets/lessons-data.js` single source of truth.
  - Refreshed site deployment timestamp in `partials/footer.html`.

## 2026-10-21 — Substitute Plan App: Unit 2 Physics Vocabulary & Concept Word Search Quest (`Unit_2/physics_word_search/`)
**Patterns Added**: `physics-word-search-quest.md`.
**Patterns Updated**: `student-task-engagement.md`, `assignment-registry.md`, `classroom-projection-and-high-contrast-theming.md`.

**Changes**:
- **Multi-Mission Aggregation & Live Cloud Backup**:
  - Enforced completion of **all 3 missions** (30 words total: Kinematics, Newton's Laws, Aerospace) to earn full 10/10 points and submit final grade.
  - Submitting before all 3 are completed is blocked with an informative breakdown modal displaying per-mission progress while preserving work in the cloud.
  - Continuous Firestore cloud auto-save (`student_results/unit2_day38_physics_word_search/students/{studentId}`) stores and restores all 3 missions' found words, coordinates, and hint usage.
  - Strictly limited free hints to 1 per mission with persistent lock (`💡 0 Hints Left (Used)`).
- **Engineered Interactive Physics Word Search Application (`Unit_2/physics_word_search/index.html` & `physics-word-search/index.html`)**:
  - Purpose-built substitute assignment for Day 38 (Wednesday, Oct 21) across all physics periods (Periods 0 through 6).
  - 3 Themed Missions:
    - **Mission 1: Kinematics & 1D Motion** (`VELOCITY`, `ACCELERATION`, `DISPLACEMENT`, `SCALAR`, `VECTOR`, `FREEFALL`, `TRAJECTORY`, `INTERVAL`, `ORIGIN`, `DECELERATION`).
    - **Mission 2: Newton's Laws & Dynamics** (`INERTIA`, `NETFORCE`, `FRICTION`, `NORMAL`, `ACTION`, `REACTION`, `EQUILIBRIUM`, `TERMINAL`, `AIRRESISTANCE`, `TENSION`).
    - **Mission 3: Aerospace & Safety** (`MOMENTUM`, `IMPULSE`, `APOGEE`, `AERODYNAMICS`, `BALLAST`, `CRUMPLE`, `STABILITY`, `PRESSURE`, `RESTORING`, `TOLERANCE`).
  - **Procedural Word Search Engine (`js/word-search-engine.js`)**: 8-directional placement (H, V, and 4 diagonals) with collision validation and weighted English letter filler.
  - **Touch & Pointer Drag Mechanics (`js/app.js`)**: Real-time vector angle snapping, `touch-action: none;` without scroll interference, and 10 high-contrast pastel found-word themes.
  - **Dual Gameplay Modes**: Standard "Word Bank Mode" and AVID-style "🕵️ Clue Mode" (shows physics definitions/formulas to deduce terms).
  - **Web Audio API Synthesizer (`js/audio-manager.js`)**: Zero audio file dependencies; synthesizes letter drag ticks, 4-note major chord discoveries, mistake thuds, and grand victory fanfares.
  - **Classroom Substitute Teacher Mode**: 1-click **🖨️ Print Worksheet** button generating a clean 1-page paper version with student name/period lines.
  - **Tamper-Resistant Digital Completion Certificate**: Cryptographic verification hash (`CAST-WS-XXXX-10PTS`) and score receipt.
- **Unified Classroom Deployment & Verification**:
  - Deployed to Google Classroom across all 7 periods (Periods 0 to 6) under `unit2_day38_physics_word_search`, Topic "Unit 2: Motion", 10 max points.
  - All 6 pre-flight gates passed with 100% green checks on `npm run verify -- --id unit2_day38_physics_word_search --app Unit_2/physics_word_search`.
- **District Web Filter & Security**:
  - 100% compliant with District Web Filter policy (zero unpkg.com, zero in-browser Babel).
  - Verified student-permission law: doc IDs = email prefix, zero parent writes, zero undefined values.
- **Curriculum Stores & Course Outline**:
  - Updated `Unit_2/outline.md` and `assets/lessons-data.js` Day 38 entry with substitute plan badge and app links.
  - Refreshed site footer deployment timestamp.

## 2026-10-20 — Google Classroom Deployment: Hot Wheels Wind Resistance & Air Brake Lab (Periods 1, 2, 3)
**Patterns Updated**: `hot-wheels-wind-resistance-air-brake-lab.md`, `assignment-registry.md`.

**Changes**:
- **Google Classroom Coursework Deployment**:
  - Deployed coursework titled **"Hot Wheels Wind Resistance & Air Brake Lab"** across Periods 1, 2, and 3 via `sync-classroom/deploy-assignment.js` under assignment ID `unit2_day37_hot_wheels_air_resistance`.
  - Max Points: 10 pts, Topic: "Unit 2: Motion", Activity URL: `https://rrmudry.github.io/Unit_2/hot_wheels_air_resistance/`.
  - Created coursework entries:
    - Period 1 (`875053274185`): Coursework ID `893484948804`
    - Period 2 (`819978306673`): Coursework ID `893486385506`
    - Period 3 (`875053206741`): Coursework ID `893486095431`
- **Firestore Registry & Pre-Flight Verification**:
  - Passed all 6 pre-flight gates via `npm run verify -- --id unit2_day37_hot_wheels_air_resistance --app Unit_2/hot_wheels_air_resistance`:
    - Roster schema compatibility verified (`class_period`).
    - Period 0 and standard period resolution verified.
    - Zero `undefined` payload values verified.
    - Real student token (`isStudentOwner`) tested against DEPLOYED security rules.
  - Registered single source of truth in `assignment_registry/unit2_day37_hot_wheels_air_resistance`, `student_results/unit2_day37_hot_wheels_air_resistance`, and `gradest_assignments`.
  - Validated dry-run grade sync via `npm run sync -- "Hot Wheels Wind Resistance & Air Brake Lab" --dry-run` discovering existing student submissions from today's in-class testing.
- **Curriculum Outline Alignment**:
  - Updated Day 37 in `Unit_2/outline.md` reflecting the Hot Wheels Wind Resistance & Air Brake inquiry lab and links for Periods 1, 2, 3 alongside Cardstock Rocket Phase 2 for Periods 0, 4, 5, 6.
  - Refreshed site footer deployment timestamp.

## 2026-10-20 — CAST Data Analysis Practice Suite: Multi-Dataset Tables & Comparative Multi-Series Graphing (`cast-data-practice/`)
**Patterns Updated**: `cast-data-analysis-practice-suite.md`.

**Problem Addressed**:
- Science teachers needed the ability to specify multiple datasets (e.g., 2 comparative series or 3-condition series) in the data table and plotted graph, matching authentic CAST comparative performance tasks (such as comparing rough vs. smooth surfaces, enzyme activity across multiple concentrations, or spreading rates across different mid-ocean ridges).

**Changes Implemented**:
- **Dataset Count Selector & Quick Presets**:
  - Added `#aiDatasetsSelect` (1 Single Series, 2 Comparative Multi-Series, 3 Three-Condition Comparative) to the AI Scenario Studio modal.
  - Added one-click quick presets: `📈 2 Datasets (Comparative)` and `📊 3 Datasets` to automatically set the selector and append instructional prompts.
  - Added `#teacherDatasetsSelect` to the Manual Scenario Builder with multi-dataset CSV format guidance (`X, Y1, Y2` or `X, Y1, Y2, Y3`).
- **Multi-Dataset Schema & AI Prompt Architecture**:
  - Updated `buildAiPromptPayload()` to accept `datasetCount` and generate explicit multi-series rules:
    - Data table schema with shared independent variable ($X$) column and $N$ dependent variable ($Y$) columns with `seriesId`.
    - Data table rows containing `trial`, `x`, and $y_1, y_2, y_3$.
    - `graphConfig.multiSeries: true` with series configurations (labels, IDs, distinct point styles).
    - Comparative prompt instructions for Question 3 (quantitative rate comparison) and Question 4 (comparative CER).
- **Dynamic Multi-Series Chart.js Graphing**:
  - Generalizing `renderChart()` to dynamically detect the X-axis (`isX: true`) and plot multi-series datasets without hardcoded column names (fixing previous bug where `distance` was hardcoded).
  - Implemented 5-color high-contrast saturated palette (`#0284c7`, `#ea580c`, `#10b981`, `#7c3aed`, `#e11d48`) with distinct point styles (`circle`, `triangle`, `rectRot`, `cross`, `star`) for projector readability and colorblind accessibility.
- **UI & 1-Page Printable Sync**:
  - Header displays `#multiSeriesBadge` (`📈 2 Datasets`) when a multi-dataset scenario is active.
  - Scenario dropdown prefixes `[2 Datasets]` or `[3 Datasets]` tag.
  - Honors 1-Page printable worksheet dynamically formats multi-column tables and captures multi-series graph canvas snapshots within the 10.36in height budget.
- **Verification**:
  - Added automated unit tests to `tests/test_cast_data_practice.js` covering 2-dataset and 3-dataset prompt payloads, presets, and resets.
  - Ran `audit-firestore-rules-coverage.js` and `audit-web-filter-cdn.js` (100% compliant).

## 2026-10-20 — CAST Data Analysis Practice Suite: AI Investigation Special Requests & Target Grade-Level Adaptation (`cast-data-practice/`)
**Patterns Updated**: `cast-data-analysis-practice-suite.md`.

**Problem Addressed**:
- Teachers needed the ability to customize AI-generated CAST investigations to match varying grade levels and student needs (e.g. lowering target grade level to 7th–8th grade, requiring integer data only, simplifying vocabulary for ELD learners, or selecting everyday household/kitchen lab contexts).

**Changes Implemented**:
- **Target Grade / Rigor Level Selector**:
  - Implemented dropdown selector in Scenario Studio (`#aiGradeLevelSelect`) supporting High School (9–12 Standard CAST), Middle School (6–8 Accessible Vocabulary & Clean Numbers), Upper Elementary (4–5), Honors / AP Science, and Foundations / ELD Support.
  - Automatically adapts `systemInstruction`: instructs Gemini to adjust reading level, describe intuitive classroom equipment (spring scales, beakers, stopwatches, ramps) instead of abstract electronic sensors, use clean integer or single-decimal numbers for easy slope calculations, and align with Middle School NGSS codes (`MS-PS2-2`, `MS-LS1-5`).
- **Special Customization Requests Input & Presets**:
  - Added free-form textarea (`#aiSpecialRequestsInput`) allowing teachers to specify arbitrary constraints and differentiation requests.
  - Added one-click quick preset pills: 🎒 *Lower to 7th-8th Grade*, 🔢 *Whole Numbers Only*, 🗣️ *ELD / Simple Vocabulary*, 🍳 *Everyday / Kitchen Lab*, 📉 *Inverse Trend*, 🎓 *Honors / AP Rigor*, and ✕ *Clear*.
  - Helper `setAiSpecialPreset()` automates updating the dropdown and appending instructions to the textarea.
  - Added `buildAiPromptPayload()` helper function that strictly incorporates teacher special requests with priority weighting in both system instructions and user prompt.
- **UI & Print Sync**:
  - Scenario dropdown prefixes grade-level indicator `[Middle School]` for non-standard scenarios.
  - Main investigation view displays `#gradeBadge` badge next to discipline badge.
  - Honors 1-page printable PDF layout incorporates target grade level in worksheet header subtitle.
  - Manual scenario builder includes `teacherGradeLevelSelect` for full parity.
- **Verification**:
  - Expanded `tests/test_cast_data_practice.js` to test `buildAiPromptPayload()`, `setAiSpecialPreset()`, and grade-level adaptations. 100% green tests. Zero audit violations.


## 2026-10-20 — Hot Wheels Multi-Day Continuous Autosave & Dual-Layer Persistence Fix (`Unit_2/hot_wheels_coasting/`, `Unit_2/hot_wheels_air_resistance/`)
**Patterns Updated**: `cast-aligned-webapp-design.md`, `assignment-registry.md`.

**Problem Resolved**:
- Students' laboratory trial measurements, vehicle specifications, and predictions from Day 36 (`Unit_2/hot_wheels_coasting/index.html`) were lost overnight when students closed their Chromebooks without submitting Stage 5.
- Root causes:
  1. No continuous input auto-save: Firestore writes were deferred entirely to the final Stage 5 submit button.
  2. No client-side `localStorage` caching for form state.
  3. Incomplete cloud restoration in `loadExistingSubmission` (`weight_data.t0` was omitted; custom car names, checklist state, and champion data were not re-hydrated; Stage 5 retention card remained blank; `points >= existingScore` gate prevented draft updates if a student hadn't beaten prior high score).
  4. Mismatched IDs in Day 37 fan lab (`test-car-name`, `test-card-orient` vs `car-name`, `card-orientation`) and non-functional prediction radios.

**Changes Implemented**:
- **Dual-Layer Persistence (Instant Local + Debounced Cloud)**:
  - Instant `localStorage` serialization (`hw_coasting_draft_*`, `hw_air_resistance_draft_*`) on every single keystroke/change, guaranteeing zero data loss even if the Chromebook is abruptly shut or network drops.
  - Debounced (1200ms) automatic Firestore cloud save on input for signed-in students with visual status dot indicators (`● Cloud Ready`, `● Saving Draft...`, `● Cloud Synced`, `● Saved Locally`).
  - Score preservation rule: draft updates and answers are always merged without reducing a previously achieved higher score (`Math.max(currentScore, existingScore)`).
  - Immediate local draft re-hydration on `DOMContentLoaded` before network latency, followed by cloud restoration on auth state resolution.
  - Zero-data migration: if a student worked offline or before signing in, their local draft is automatically pushed to Firestore as soon as they sign in.
- **Complete Re-hydration**:
  - Restored baseline `t0` distance, custom car names, checklist checkboxes, prediction choices, character counts, and Tuesday retention card.
- **Cross-Activity Continuity**:
  - Day 37 (`Unit_2/hot_wheels_air_resistance/index.html`) automatically looks up the student's Day 36 champion car and baseline coasting distance from `student_results/unit2_day36_hot_wheels_coasting/students/{studentId}` and displays an interactive banner to load their baseline car into Day 37 fan testing.

## 2026-10-20 — Hot Wheels Wind Resistance & Air Brake Lab (`Unit_2/hot_wheels_air_resistance/index.html`)
**Patterns Added**: `hot-wheels-wind-resistance-air-brake-lab.md`.
**Patterns Updated**: `classroom-projection-and-high-contrast-theming.md`, `cast-aligned-webapp-design.md`, `assignment-registry.md`.

**Changes**:
- **Constructed Hot Wheels Wind Resistance & Air Brake Web Application (`Unit_2/hot_wheels_air_resistance/index.html`) for Periods 1, 2, 3**:
  - Implemented 5 structured stages adapted for conceptual physics students exploring aerodynamic drag:
    1. **Stage 1 (Air Brake & Headwind Fan Setup)**: Mounting an index card taped vertically or horizontally across the roof of the Hot Wheels car, placing a variable-speed floor fan facing directly down the track toward the car, and establishing a fair testing release height.
    2. **Stage 2 (Predictions & Aerodynamic Hypotheses)**: Qualitative hypothesis selection (Hypothesis A: Higher fan speeds exert greater opposing air resistance force, stopping the car sooner; Hypothesis B: Car mass and momentum easily overpower wind; Hypothesis C: Wind only affects tall vehicles) with student-authored rationale and car/card spec tracking.
    3. **Stage 3 (Fan Speed Data Collection & Visualizer)**: 4 fan speed tiers (Fan Off 0 m/s, Speed 1 Low ~1.5 m/s, Speed 2 Med ~3.0 m/s, Speed 3 High ~4.5 m/s) with 3 release trials each, dynamic average calculation, interactive HTML5 Canvas animated track runner with rotating fan blades and headwind streamlines, and real-time comparative bar chart.
    4. **Stage 4 (Free-Body Diagram & Net Deceleration Force)**: Qualitative FBD highlighting that both rolling friction ($F_f$) and aerodynamic drag ($F_{\text{drag}}$) point backward in the same direction ($F_{\text{net}} = F_f + F_{\text{drag}}$), producing greater negative acceleration (deceleration) and tighter strobe dot spacing.
    5. **Stage 5 (Synthesis & Grade Submission)**: 3 synthesis questions linking fan speed to deceleration rate, cross-sectional area, and real-world automotive efficiency, coupled to a 10-point auto-grading engine submitting directly to Firestore `student_results/unit2_day37_hot_wheels_air_resistance/students/{studentId}`.
- **District Web Filter & Accessibility**:
  - Zero `unpkg.com` and zero in-browser Babel; 100% clean audit on `node scripts/audit-web-filter-cdn.js`.
  - High-Contrast Light Mode toggle (WCAG AAA) with dynamic canvas re-rendering.
  - Universal Root Font Scaling (Normal `16px`, Large `19px`, Projector `23px`).
  - Synthesized Web Audio API sound effects (no external audio assets).
- **Curriculum Stores & Course Outline**:
  - Updated Day 37 in `assets/lessons-data.js` with Hot Wheels Wind Resistance & Air Brake links, assignments, and resources.
  - Refreshed site footer deployment timestamp via `node scripts/update-timestamp.js`.

## 2026-10-19 — CAST Printable Worksheet: Gold-Standard Architecture & Spacing Blueprint (`cast-data-practice/`)

## 2026-10-18 — Hot Wheels Coasting Baseline: Deceleration & Friction Webapp (`Unit_2/hot_wheels_coasting/index.html`)
**Patterns Added**: `hot-wheels-coasting-deceleration-lab.md`.
**Patterns Updated**: `classroom-projection-and-high-contrast-theming.md`, `assignment-registry.md`, `cast-aligned-webapp-design.md`.

**Changes**:
- **Constructed & Refined Hot Wheels Coasting Baseline Web Application (`Unit_2/hot_wheels_coasting/index.html`) for Periods 1, 2, 3**:
  - Implemented 5 structured stages adapted for conceptual physics students:
    1. **Stage 1 (4-Track Launch Ramp Setup)**: 4 connected track pieces forming a launch ramp (20–30 cm high propped on chair/books) that curves onto the open classroom floor where cars coast to a stop. Removed station numbers (identified by period and partner names).
    2. **Stage 2 (The Car Shootout)**: 3-car comparison (Die-Cast Muscle, Light Plastic, Boxy Truck) with 3 release trials each across open floor, bumper tape markers, average stopping distance calculation, and interactive HTML5 Canvas animated track simulation.
    3. **Stage 3 (The Weight Challenge Hook)**: Pre-test conceptual prediction with 2 hypotheses (A: Stops sooner due to friction, B: Rolls farther due to momentum; removed C), empirical testing with +0, +2, +4, +6 pennies, dynamic scatter chart, and open-ended physics reflection.
    4. **Stage 4 (Understanding Deceleration / Slowing Down)**: Purely qualitative concepts without algebraic formulas or calculations (moving forward vs pushing backward friction, positive vs negative acceleration), with strobe/ticker-tape trail visualizer.
    5. **Stage 5 (Tuesday Wrap-Up & Synthesis)**: Directive banner to leave baseline stopping tape on the floor for Tuesday, 3-question synthesis ticket (Q1: Friction as backward force; Q2: Empirical penny observations & reasoning; Q3: Fair testing / controlled variables without pushing), and 10-point auto-grading engine submitting to Firestore.
- **Unified Classroom Deployment & Pre-Flight Verification**:
  - Deployed coursework across Periods 1, 2, and 3 via `sync-classroom/deploy-assignment.js` under assignment ID `unit2_day36_hot_wheels_coasting` with 10 max points and topic "Unit 2: Motion".
  - Created coursework entries for P1 (`874079718847`), P2 (`874079753513`), and P3 (`874079762233`) and linked in `assignment_registry`.
  - Executed `npm run verify -- --id unit2_day36_hot_wheels_coasting` with 100% green checks (registry verified, roster schema verified, synthetic student write tested, zero undefined values).
- **Security & Firestore Rules Alignment**:
  - Client-side submit workflow writes directly to subcollection `student_results/{id}/students/{student_id}` without attempting to write to the admin-only top-level parent doc, preventing student permission-denied errors.
- **District Web Filter & Accessibility**:
  - Zero `unpkg.com` and zero in-browser Babel; 100% clean audit on `node scripts/audit-web-filter-cdn.js`.
  - High-Contrast Light Mode toggle (WCAG AAA > 14:1 contrast ratio) with dynamic canvas re-rendering.
  - Universal Root Font Scaling (Normal `16px`, Large `19px`, Projector `23px`).
  - Synthesized Web Audio API sound effects (no external audio assets).
- **Curriculum Stores & Course Outline**:
  - Updated Day 36 in `assets/lessons-data.js` with Hot Wheels Coasting Baseline link, assignment, and resource entries.
  - Updated Day 36 in `Unit_2/outline.md` reflecting the lab activity and conceptual focus for Periods 1, 2, and 3.
  - Refreshed site footer deployment timestamp via `node scripts/update-timestamp.js`.

## 2026-10-18 — Cardstock Rocket Phase 2: Stage 2 Sticky Technical Blueprint Tracking (`Unit_2/rocket_phase2/index.html`)
**Patterns Updated**: `cardstock-rocket-phase2-forensics.md`.

**Changes**:
- **Stage 2 Sticky Technical Blueprint (`main.stage-2-active #dualBlueprintCard`)**:
  - Implemented dynamic sticky positioning (`position: sticky; top: 65px; z-index: 100`) on `#dualBlueprintCard` activated exclusively when Stage 2 is active.
  - When students scroll down the tall left column into the Fin Drafting Studio at the bottom of Stage 2, the Technical Blueprint smoothly moves down alongside them, keeping the 1cm × 1cm CAD projection and real-time Center of Mass/Center of Pressure stability meters continuously in view while dragging fin handles.
  - **Stage-Specific Isolation**: Strictly restricted to Stage 2 (`main.stage-2-active`). On Stage 4, `#dualBlueprintCard` reverts to `position: static` so that both the Blueprint and Satellite Recovery Map stack and scroll naturally beside the CER questions.
  - **Mobile Degradation**: Media query (`@media (max-width: 960px)`) resets `#dualBlueprintCard` to `position: static` on smaller screens and mobile viewports.

## 2026-10-18 — Cardstock Rocket Phase 2: Stage-Gated Tool Visibility & Student-Authored CER Evidence (`Unit_2/rocket_phase2/index.html`)
**Patterns Updated**: `cardstock-rocket-phase2-forensics.md`.

**Changes**:
- **Stage-Gated Right Column Tool Visibility (`switchStage`)**:
  - **Stage 1 (Squad & Variable)**: Both Technical Blueprint and Satellite Recovery Map hidden. Layout switches to focused single-column centered container (`main.single-col-stage`, `max-width: 980px`).
  - **Stage 2 (Measurements)**: Shows **Technical Blueprint ONLY** (Satellite map hidden) so students focus on metric teardown and CAD stability calibers.
  - **Stage 3 (Launch Operations)**: Shows **Satellite Recovery Map ONLY** (Blueprint hidden) so students focus on stopwatch timers, azimuths, and touchdown pins.
  - **Stage 4 (CER Conclusion)**: Shows **BOTH Technical Blueprint AND Satellite Map** stacked on the right column next to the CER response questions.
- **Student-Authored Evidence (Zero Pre-Filled Text)**:
  - Removed auto-populated prewritten paragraph from `cerEvidence` textarea. The textarea now starts empty so students write their own evaluation.
  - Added a read-only `cerDataRefBox` directly above the Evidence box showing live numbers (Mass A/B, Hang A/B, Range A/B, Apogee A/B, Stability Margins, Delta Range) for students to cite in their response.
  - Balanced Stage 4 completion scoring across Claim (6%), Evidence (7%), and Reasoning (7%).

## 2026-10-18 — Cardstock Rocket: 0 cm Cone Height & Blunt Nose Blueprint Rendering (`rocket_phase2` & `rocket_recovery`)
**Patterns Updated**: `cardstock-rocket-phase2-forensics.md`.

**Changes**:
- **Resolved Falsy 0 Fallback Defect (`0 || 6.5 => 6.5`)**:
  - In `Unit_2/rocket_phase2/index.html` and `Unit_2/rocket_recovery/index.html`, inputs were parsed using `parseFloat(...) || 6.5`. Entering `0` or `0.0` for cone height caused `0 || 6.5` to evaluate to `6.5`, incorrectly drawing a 6.5 cm pointed cone when students built and tested flat/blunt rockets.
  - Implemented `parseNumWithDefault(elId, fallback)` and `parseIntWithDefault(elId, fallback)` to verify if the trimmed input string is truly empty (`''`) before defaulting, safely preserving `0` as an authentic engineering specification.
  - Updated blueprint generation (`drawDualBlueprint`), Firestore payload serialization (`submitFinalReport`), and student draft restore logic (`loadStudentProgress`) to preserve `0` values across all numeric fields.
- **Blunt Nose Technical Blueprint Projection**:
  - When `specs.H_nose <= 0.5` (such as `0 cm`), the CAD engine suppresses the protruding conical polygon and instead renders a flat blunt cap line (`<line x1="50" ...>`) directly on the cylinder edge at 0 cm on the ruler.
  - Blueprint label badge updates dynamically to display `• BLUNT NOSE (0 cm)`.
  - Suppressed zero-length arrow dimension callouts when cone height is 0.
  - Enhanced scaffolded CER evidence generator to recognize `nose_shape` and explicitly describe blunt/flat vs pointed nose profiles.

## 2026-10-18 — Cardstock Rocket Phase 2: One-Click Fin Matching for Non-Fin Variables (`Unit_2/rocket_phase2/index.html`)
**Patterns Updated**: `cardstock-rocket-phase2-forensics.md`.

**Changes**:
- **Automatic & One-Click Fin Synchronization for Non-Fin Variables**:
  - Implemented `copyRocketAFinsToB()` to copy fin polygon coordinates (`phase2FinPointsA` to `phase2FinPointsB`), numeric dimensions (`finHeight`, `finWidth`), offset from tail (`finOffset`), and fin count from Rocket A to Rocket B in one click.
  - Added dedicated action buttons:
    - **In-page Stage 2 Fin Studio**: Displays `[🔄 Match Rocket B Fins to A]` inside a prominent `🔗 Matched Fin Rule` banner whenever the squad isolates a non-fin variable (e.g. Fuselage Length, Mass, Nose Cone).
    - **Fullscreen Fin CAD Studio Modal**: Added `[🔄 Match B to A]` in both the modal header actions and in the modal notice banner.
    - **Fin Target Toggle**: Added `[🔄 Reset B to Match A]` so squads testing fin shape/dimensions can quickly reset Rocket B to baseline before making variations.
  - Automatically mirrors Rocket A fins to Rocket B whenever the squad switches to a non-fin independent variable in Stage 1 or clicks `🔄 Sync Controls`.

## 2026-10-18 — Cardstock Rocket Phase 2: Restored Desktop 2-Column Layout & Integrated Fullscreen Fin CAD Studio (`Unit_2/rocket_phase2/index.html`)
**Patterns Updated**: `cardstock-rocket-phase2-forensics.md`, `cardstock-rocketry-engineering-and-telemetry.md`.

**Changes**:
- **Restored Desktop 2-Column Side-by-Side Layout**:
  - Resolved nesting defect at line 906 where an unclosed `<div>` in Rocket A specs caused the entire Right Column (Dual Blueprint & Satellite Map) to be swallowed inside the Left Column, collapsing the interface into a single vertical column.
  - Adjusted the grid media query breakpoint from `@media (max-width: 1100px)` to `@media (max-width: 960px)` so standard Chromebook screens ($1024\text{px}-1366\text{px}$) cleanly preserve the side-by-side console.
- **Ported Fullscreen Fin CAD Studio & Dimensional Specifier Modal from Phase 1 (`Unit_2/rocket_recovery/index.html`)**:
  - Reused the interactive modal architecture with live millimeter drag handles, grid dimension callouts (Root chord, Leading edge cut line, Trailing edge cut line, Outer flat edge), and manual centimeter input fields (`specRootChord`, `specSpan`, `specTipChord`, `specSweepOffset`, `specOffsetBottom`).
  - Added dedicated target toggle (`🔴 Rocket A` vs `🔵 Rocket B`) so students can shape fins individually when fin shape/dimensions is the isolated variable, or automatically synchronize both rockets when testing non-fin variables.
- **Connected Custom Fin Geometry Directly to Technical Engineering Blueprint**:
  - Implemented 1:1 true-to-scale mathematical fin projection in `drawDualBlueprint()` (`renderRocketSvg`), mapping the active polygon coordinates from `phase2FinPointsA` and `phase2FinPointsB` directly onto the fuselage tube on the 1cm × 1cm grid.
  - Custom swept, trapezoid, delta, straight, or hand-dragged fin profiles now render in real time on Rocket A and Rocket B blueprints.

## 2026-10-18 — Cardstock Rocket Phase 2: Controlled Variable Forensics Webapp & Deployment (`Unit_2/rocket_phase2/index.html`)
**Patterns Added**: `cardstock-rocket-phase2-forensics.md`.
**Patterns Updated**: `cardstock-rocketry-engineering-and-telemetry.md`, `assignment-registry.md`.

**Changes**:
- **Built Cardstock Rocket Phase 2 Web Application (`Unit_2/rocket_phase2/index.html`)**:
  - Implemented 4-stage engineering workflow: (1) Squad Formation (max 3) & Single-Variable Selection, (2) Dual Rocket Physical Teardown & CAD Specifications, (3) Launch Operations & Dual Touchdown Satellite Recovery Map, (4) Head-to-Head Comparative CER Synthesis.
  - **Single-Variable Control Isolation**: Rocket A acts as the baseline/control; modifying Rocket A parameters propagates automatically to Rocket B unless the property is the actively selected independent variable (highlighted with gold border and badge).
  - **Dual-Rocket Scaled 1cm × 1cm CAD Blueprint**: Real-time SVG rendering of Rocket A and B simultaneously (or focus-toggled), showing live Center of Mass (CM), Center of Pressure (CP), stability calibers, and gold variable callout tags.
  - **Dual-Pin Campus Recovery Map**: Leaflet satellite map of Orange High School quad with Green Launch Pad, Red Pin (Rocket A), Blue Pin (Rocket B), flight vector lines, ground range ($d_A, d_B$), flight azimuths, performance delta ($\Delta d$), and apogee altitudes.
  - **District Web Filter Compliance**: Zero `unpkg.com`, zero in-browser Babel, local vendored Leaflet, and inline SVG data URI layer switcher icons to eliminate 404s on missing PNGs.
  - **Security & Integrity**: Multi-event anti-paste blocking (`paste`, `drop`, `beforeinput`), client writes restricted to subdocument `students/{student_id}` to comply with Firestore rules.
- **Unified Classroom Deployment & Verification**:
  - Successfully deployed assignment `unit2_day36_rocket_phase2` to Periods 0, 4, 5, and 6 in Google Classroom with 10 max points and due date Oct 23.
  - Verified pre-flight student auth and synthetic student writes via `npm run verify -- --id unit2_day36_rocket_phase2` with 100% passing checks.
- **Curriculum Stores & Course Outline**:
  - Updated `assets/lessons-data.js` for Days 36, 37, and 38 with Phase 2 assignments, resources, practice tools, and NGSS standards (`HS-PS2-1`, `HS-ETS1-2`, `HS-ETS1-3`).
  - Updated `Unit_2/outline.md` documenting the 3-day Phase 2 project schedule, rain contingency notes for Wednesday, and links.
- **Period 0 (Honors) Launch Pad Correction**:
  - Calibrated Period 0 launch station GPS coordinates across `Unit_2/rocket_recovery/index.html`, `Unit_2/rocket_phase2/index.html`, and `Unit_2/worksheets/Cardstock_Rocket_Autopsy_Lab.html` to `33°47'50.5"N 117°50'48.7"W` (`33.797361, -117.846861`) labeled as **"Basketball Courts"**.
  - Recompiled printable PDF `Unit_2/worksheets/Cardstock_Rocket_Autopsy_Lab.pdf` via Puppeteer with updated launcher coordinates.
  - Refreshed site footer timestamp via `node scripts/update-timestamp.js`.

## 2026-10-16 — Firestore Security Rules: Drop Client-Side Parent Doc Writes (`Unit_2/rocket_recovery/index.html`)
**Patterns Updated**: `cast-aligned-webapp-design.md`, `proctor-assessment-question-bank.md`.

**Changes**:
- **Eliminated Client-Side Parent Document Write in Student Submit Flow**:
  - In `firestore.rules`, the top-level parent document `student_results/{ASSIGNMENT_ID}` is admin-write-only (`allow write: if isAdmin()`), while students only have permission to write their own subcollection document `student_results/{ASSIGNMENT_ID}/students/{student_id}`.
  - Removed client-side `db.collection('student_results').doc(ASSIGNMENT_ID).set(...)` from the student submission workflow in `Unit_2/rocket_recovery/index.html`.
  - Parent document creation is handled ahead of time during automated deployment via `sync-classroom/deploy-assignment.js` (running with Firebase Admin credentials). This ensures students never encounter `permission-denied` exceptions upon final score submission.

## 2026-10-19 — Department-Wide CAST Data Analysis & Graphing Practice Suite (`cast-data-practice/`)
**Patterns Added**: `cast-data-analysis-practice-suite.md`.
**Patterns Updated**: `index.md`.

**Changes**:
- **Department-Wide Assessment Suite Architecture (`cast-data-practice/index.html`)**:
  - Developed a standalone web application designed for high school science departments to consistently practice and evaluate CAST-style data analysis and scientific graphing.
  - Implemented 8 multi-disciplinary phenomena scenarios spanning **Physics** (Newton's 2nd Law, Braking Distance), **Biology** (Catalase Enzyme Kinetics, Photosynthesis Saturation), **Chemistry** (Reaction Rate vs. Concentration, Water Heating Curve), and **Earth & Space Science** (Seafloor Spreading, Atmospheric CO₂ vs. Temperature).
- **Real-Time Automated 4-Point Evidence & Rubric Checking Engine (`js/evidence-checker.js`)**:
  - Automatically analyzes free response student writing against a 4-point CAST rubric: (1) Scientific Claim, (2) Authentic numerical data cited ($\pm 3\%$ matching against table values), (3) Scientific measurement units, and (4) Comparative analysis & mechanism reasoning.
  - Generates live checklist badges (`✅ Claim`, `⏳ Cite Two Data Points`) and actionable guidance to help students achieve mastery.
- **Teacher Mode & Custom Scenario Builder**:
  - Modal drawer allowing department teachers to create, preview, and export custom inquiry scenarios in JSON format for common assessments.
- **Classroom Projector Mode & WCAG AAA High-Contrast Light Mode**:
  - Integrated 3-tier font scaling (Normal: 16px, Large: 20px, Projector: 24px) via root `rem` scaling, high-contrast ink-slate on white, and dynamic Chart.js theme re-rendering.
- **Firestore Student-Permission Law Compliance & Honors 1-Page Printable PDF**:
  - Direct student subdoc writes to `practice_results/cast_data_practice/students/{studentId}` with zero parent writes and sanitized payloads.
  - Implemented an uncluttered **1-Page Letter Portrait PDF** layout modeled after `Honors_Kinematics_Graphing_Challenges_1_and_2.html` (`height: 10.36in`, balanced side-by-side data table & graph snapshot, 4-point CER rubric pills, and student fill-in header fields) with zero spillover onto page 2.


## 2026-10-16 — Anti-Paste Response Protection, Fin Terminology Alignment & Web Filter Hardening (`Unit_2/rocket_recovery/index.html`)
**Patterns Updated**: `cast-aligned-webapp-design.md`, `classroom-projection-and-high-contrast-theming.md`.

**Changes**:
- **Multi-Layered Anti-Paste Response Box Protection (`initPastePrevention`)**:
  - Implemented anti-paste listeners intercepting `paste`, `drop`, and `beforeinput` (`insertFromPaste`, `insertFromDrop`) events across student response boxes (`qMassEffect`, `qFinEffect`, `cerClaim`, `cerEvidence`, `cerReasoning`, and all `<textarea>` elements).
  - Triggers a crimson shake border animation (`.paste-blocked`) and displays a fixed toast banner docked directly under the header: `🚫 Pasting is disabled on response boxes. Please type your response in your own words.`
  - Programmatic input assignments (e.g. claim scaffolding from behavior dropdowns) operate without firing paste events.
- **Fin Terminology Correction**:
  - Replaced `"hand-drawn fins"` with **`"cardstock fins"`** across the auto-generated CER Evidence synthesizer and Firestore schema restoration.
  - Simplified Step 1 fin group title and intro to focus on modeling rocket fin dimensions without misleading "drawn" terminology.
- **Launch Pressure Calibration & District Filter Compliance**:
  - Standardized launch pressure strictly to **80–100 PSI** across all telemetry HUDs, map markers, evidence generators, and worksheets.
  - Verified 100% compliance with district web filter policy: Leaflet assets locally vendored (`assets/vendor/leaflet/`), zero `unpkg.com` dependencies, and zero in-browser Babel.

## 2026-10-15 — Fin Placement Offset from Fuselage Bottom & Dynamic CP Shifting (`Unit_2/rocket_recovery/index.html`)
**Patterns Updated**: `cast-aligned-webapp-design.md`, `classroom-projection-and-high-contrast-theming.md`.

**Changes**:
- **Fin Placement Offset Input (`finOffsetBottom` & `specOffsetBottom`)**:
  - Added user input for distance from the bottom of the fuselage (cm) in both Step 1 Autopsy and the Fullscreen Fin CAD Studio modal.
  - Default `0.0 cm` corresponds to fins aligned flush with the fuselage bottom / tail; allows positive entries when students taped fins higher up the body tube.
- **Dynamic 1:1 Scaled Fin Projection on Blueprint**:
  - The SVG blueprint immediately slides the fins forward along the fuselage tube by the exact offset distance.
  - Displays a high-contrast gold dimension line (`+X.X cm from bottom`) with extension arrows and dashed guidelines whenever fins are not flush with the tail.
- **Authentic Center of Pressure (CP) Recalibration**:
  - Moving fins forward along the fuselage shifts the fin aerodynamic restoring force forward toward the nose ($\Delta CP = -0.75 \times \text{finOffset}$).
  - Live stability margin ($\text{Margin} = CP - CM$) updates in real time, demonstrating directly to students how attaching fins higher up shrinks the stability margin and induces tumble or corkscrew wobble.
- **Worksheet & Report Alignment**:
  - Added fin alignment checkboxes (`[ ] Flush with tail  [ ] Shifted _____ cm up from tail`) to Table 1 of `Cardstock_Rocket_Autopsy_Lab.html` and recompiled the print PDF.
  - Linked fin alignment to Step 2 Forensics explanations and Google Classroom clipboard synthesis.

## 2026-10-15 — Fullscreen Fin CAD Studio, Height/Width Terminology, 1cm x 1cm Blueprint Grid & Realistic Flight Forensics (`Unit_2/rocket_recovery/index.html`)
**Patterns Updated**: `cast-aligned-webapp-design.md`, `classroom-projection-and-high-contrast-theming.md`.

**Changes**:
- **Adopted 1 cm × 1 cm True-to-Scale Technical Engineering Blueprint Grid**:
  - Replaced the disconnected background CSS grid overlay with an authentic, SVG-native 1cm × 1cm coordinate grid pattern (`#bpGrid1cm`) locked directly to the rocket's longitudinal centerline and nose tip origin (`originX = 50`, `centerY = 120`).
  - Added major 5cm bold grid pattern (`#bpGrid5cm`) and an integrated bottom centimeter ruler axis with tick marks every 1cm and numeric labels at `0, 5, 10, 15, 20, 25, 30, 35, 40 cm`.
  - Every centimeter of drawn fin height, fin width, nose height, and fuselage length spans exactly 1 grid square (1 square = 1 cm × 1 cm).
  - Updated Section B of companion worksheet `Cardstock_Rocket_Autopsy_Lab.html` to physical `1cm 1cm` CSS grid paper (`background-size: 1cm 1cm`), allowing students to use standard classroom metric rulers directly on the printed paper.
- **Adopted Student-Accessible Fin Terminology (Zero Aerospace Jargon)**:
  - Eliminated unfamiliar aerospace jargon ("Root Chord", "Semi-Span", "Tip Chord", "Leading Sweep") across both the webapp and printable lab worksheet.
  - Replaced with high-school accessible terminology: **Fin Height (along body)**, **Fin Width (sticking out)**, **Outer Flat Edge**, and **Front Slant Offset**.
  - Updated CAD dimension callout tags to clean badges (`Height 4.0cm`, `Front 5.7cm`, `Back 4.0cm`, `Outer 2.0cm`).
- **Realized Authentic Flight Behavior Options**:
  - Replaced artificial flight behaviors with 6 typical cardstock rocket launch observations: High vertical climb with wind drift, Long arching flight across campus (boosted glide), Tight spiral / corkscrew spin, Hard banking curve / turn, End-over-end tumbling somersault, and Structural blowout (nose cone or fin ripped off at 40 PSI).
- **Replaced Irrelevant Mass & Balance Forensics**:
  - Replaced mass & ballast forensics with **Fuselage Fit & Pressure Seal Forensics** (Snug airtight seal vs. loose wobbly fit with air leakage vs. high pipe friction).
- **Removed Automatic Touchdown Zone Guessing**:
  - Replaced automated zone guessing with live, authentic **Touchdown GPS Coordinates** derived from the student's satellite map touchdown pin.

## 2026-10-13 — Prominent Video Tutorial Card & Thumbnail Pattern
**Patterns Updated**: `dashboard-layout.md`.

**Changes**:
- **Prominent Video Thumbnail on Today's Lesson Card (`index.html`)**:
  - Upgraded `#today-widget-container` / `today-card` on the homepage to detect companion video tutorials in daily lesson data (`day.video` or `day.imageType === 'video'`).
  - Renders a prominent 16:9 thumbnail preview with a glowing red play button overlay, "▶ YOUTUBE TUTORIAL" badge, video title bar, and "🎬 Watch Construction Video ↗" call to action.
- **Unit 2 Dashboard Pacing Card & Modal Video Player (`unit2-dashboard.html`)**:
  - Replaced the tiny `max-h-28` "🎨 EXEMPLAR" badge with a 16:9 video frame (`aspect-video`), red border glow, central play button, and title pill.
  - Upgraded `openLessonModal(day)` to embed an interactive 16:9 YouTube iframe player with "OPEN ON YOUTUBE ↗" header link.
- **Local Thumbnail Vendoring (`assets/images/better_paper_rockets_thumb.jpg`)**:
  - Downloaded `hqdefault.jpg` locally to prevent district Chromebook filter blocks on `img.youtube.com`, with automated online fallback.

## 2026-10-13 — Bell-Ringer: Period 4 Activity Excusal & Full Credit Protocol
**Patterns Updated**: `bell-ringer-config.md`.

**Changes**:
- **Granted Full Credit to All Period 4 Students in Firestore (`bellringers/{studentId}_2026-10-13`)**:
  - All 40 students in Period 4 were awarded 100% full credit (`effortScore: 100`, `score: 1`, `excused: true`, `isExcused: true`, `studentResponse: "Excused - In-Class Activity (Full Credit)"`) due to an in-class activity that prevented them from running the normal bell-ringer.
- **Added Excused Activity Quality Engine Bypass (`sync-classroom/sync-bellringers.js`)**:
  - `evaluateSubmission(sub)` immediately grants `{ isGenuine: true, type: ..., reason: 'excused_full_credit' }` when `sub.excused` or `sub.isExcused` is true, ensuring excused days count toward genuine totals for Google Classroom sync without tripping quality filters.
- **Added One-Click Teacher Dashboard Controls (`Bell-Ringer/dashboard.html` & `Bell-Ringer/teacher.html`)**:
  - Added single-click "✨ Excuse Period (Full Credit)" buttons and student tile badge support so any period can be excused on demand in real time.

## 2026-10-15 — Cardstock Rocket Recovery & Flight Forensics: Student Google Auth & Firestore Sync
**Patterns Updated**: `cardstock-rocketry-engineering-and-telemetry.md`, `cast-aligned-webapp-design.md`.

**Changes**:
- **Interactive Student Google Auth & School Domain Enforcement (`Unit_2/rocket_recovery/index.html`)**:
  - Integrated official Firebase Auth SDK loaded from `gstatic.com` (100% compliant with District Web Filter policy, zero unpkg/Babel).
  - Enforced `@orangeusd.org` Google Workspace authentication with teacher bypass for `rmudry@orangeusd.org` and `ryan.mudry@gmail.com`.
  - Added user profile chip in header showing student name, period, and ID with sign-out support.
- **Bi-Directional Firestore Persistence (`student_results/unit2_day35_rocket_recovery`)**:
  - Implemented automatic roster lookup checking `class_period ?? period` to auto-resolve student period (Period 0 Honors vs Periods 4–6 Physics) and dynamically relocate the launch pad marker to Period 0 coordinates (`33°47'50.6"N 117°50'48.7"W`) or Quad center (`33°47'48.8"N 117°50'48.4"W`).
  - Implemented debounced auto-saving (1.5s delay) capturing teardown measurements, fin geometry coordinates, satellite touchdown pin, trajectory style diagnostics, and CER scientific synthesis.
  - Added explicit "🚀 Submit to Google Classroom" button with high-contrast confirmation modal and grade recording.
  - Sanitized all Firestore payload properties to guarantee zero `undefined` values.
- **Launcher Pressure Calibration Update (80–100 PSI)**:
  - Corrected all occurrences of launcher pressure across the interactive studio (`rocket_recovery/index.html`), printable worksheet (`Cardstock_Rocket_Autopsy_Lab.html` & `.pdf`), curriculum outline (`outline.md`), lesson store (`lessons-data.js`), and tie-in references from 40 PSI to the actual operating pressure of 80–100 PSI.

## 2026-10-13 — Missing Work Tool: Eliminate unpkg/Babel Dependency (District Web Filter Hotfix)
**Patterns Updated**: `dashboard-layout.md`.

**Changes**:
- **Resolved Blank Screen & `ReferenceError: Babel is not defined` (`missing-work.html`)**:
  - Root cause: `missing-work.html` relied on React 18 and `@babel/standalone` loaded from `unpkg.com` with in-browser JSX transpilation (`<script type="text/babel">`). School district web filters and firewalls block `unpkg.com`, causing script load failures and an unhandled `ReferenceError: Babel is not defined` at line 15, leaving the page completely blank.
  - Converted the entire recovery tool to native Vanilla JavaScript with zero external script dependencies.
  - Retained the identical Tailwind design system, glass-panel cards, gradient animations, and 3-tier link categorization (Graded Work, Slide Decks, Practice).
  - Added full multi-unit filter dropdown (Units 1, 2, 4, 5, 6, 7) and URL query parameter auto-fill (`?start=YYYY-MM-DD&end=YYYY-MM-DD&unit=N`).

## 2026-10-12 — Bell-Ringer Concept Chat: Grading Fairness & Inverted Incentive Hotfix
**Patterns Updated**: `bell-ringer-config.md`.

**Changes**:
- **Eliminated 70% Default Score for Non-Responding Students (`Bell-Ringer/teacher.html`)**:
  - Root cause: `autoGradePendingSubmissions()` counted raw `sub.chatMessages.length`. Because every chat session is initialized with 1 AI tutor greeting prompt, a student who never typed anything had `msgCount = 1`, which fell through to `scoreVal = 70`. Non-responding students were awarded 70% passing credit.
  - Resolved by filtering strictly for student user messages (`m.role === 'user' || m.sender === 'user'`). Students with 0 user responses or explicit opt-outs receive 0% (zero credit).
  - Minor good-faith attempts (1 genuine response) receive 70% passing credit, 2 genuine turns receive 85%, and 3+ turns receive 100%.
- **Corrected Live Turn Counting on Classroom Dashboard (`Bell-Ringer/dashboard.html`)**:
  - Filtered turn count to student user messages so unstarted sessions accurately display `💬 0 turns (Waiting)` instead of falsely displaying `1 turns`.
  - Added explicit red `0% (❌)` failure status indicator for 0 scores.
- **Fixed AI Evaluation Rubric & Fallback Floor (`Bell-Ringer/index.html`)**:
  - Updated Gemini grading prompt rubric: 1 genuine attempt is explicitly designated as passing participation credit (70–79%), preventing the AI from penalizing honest minor attempts with failing grades (e.g. 60%).
  - Replaced hardcoded fallback score of 70 with deterministic user turn scoring (`0 turns = 0%, 1 turn = 70%, 2+ turns = 85%`).
- **Hardened Google Classroom Gradebook Sync (`sync-classroom/sync-bellringers.js`)**:
  - Replaced arbitrary `< 15` character penalty on single turns with opt-out dictionary validation, preventing legitimate short scientific answers (e.g. "stopwatch", "scale", "friction") from being rejected.
  - Flagged any submission with score < 70% or 0 user turns as ineligible for participation credit.

## 2026-10-11 — Week 7 Preparation: Cardstock Rocketry Capstone & AVID Reading Pattern
**Patterns Updated/Added**: `cardstock-rocketry-engineering-and-telemetry.md`.

**Changes**:
- **AVID Annotated Close Reading Worksheet (`Cardstock_Rocket_Annotated_Reading.html`, `.pdf`, and `.md`)**:
  - Re-architected to mirror the teacher's authentic Google Doc format: continuous text with generous annotation margins, no artificial UI boxes.
  - Exactly 5 paragraphs, 402 words in English and 462 words in Spanish, covering pneumatic seal tolerances, mass-to-thrust ratios ($a = F_{\text{net}} / m$), Center of Mass ($CM$) vs. Center of Pressure ($CP$) stability, the 20–30 g sweet spot, and inertia coasting through air drag.
  - Page 2 concludes with AVID reading checklist and a spacious rectangular reflection write-in box for FNT Phase 4.
  - Provided clean copy-paste markdown master and integrated the live teacher Google Doc link directly into `assets/lessons-data.js` Day 31.
- **Cardstock Rocket Lab Guide & Telemetry Log (`Cardstock_Rocket_Lab_Guide.html` & `.pdf`)**:
  - Designed and compiled a companion 2-page engineering lab guide.
  - Page 1: Step-by-step fabrication protocol, mass budget log ($g \to kg$), dimensional check, and 5-point teacher pre-flight certification badge.
  - Page 2: Launch squad roles banner, multi-timer data table (canceling human reaction time error), kinematics calculation matrix, and CER evaluation box.
- **Curriculum & Schedule Alignment**:
  - Updated `Unit_2/outline.md` to an 8-week (40-day) progression with Week 7 dedicated to Cardstock Rocketry and Week 8 dedicated to Newton's 3rd Law, Crash Engineering, and the Summative Assessment.
  - Updated `assets/lessons-data.js` for Days 31–35 (Cardstock Rocketry) and Days 36–40 (Third Law and Summative Exam) with full NGSS standards (`HS-PS2-1`, `HS-ETS1-2`), DOK levels, WICOR strategies, Bell-Ringers, and links.
  - Accounted for Wednesday's End of Quarter Minimum Day (30-min periods) by dedicating Wednesday to in-class assembly, ballast balance, and pre-flight QC, scheduling outdoor launch day for Thursday.
  - Updated site deployment timestamp.

## 2026-10-09 — Google Classroom: "Newton's 2nd Law Quiz" Multi-Period Deployment
**Patterns Updated**: `classroom-gradebook-sync.md`.

**Changes**:
- **Deployed Coursework Across All 7 Periods (`post-newtons-second-law-quiz.js`)**:
  - Generated Google Classroom coursework titled **"Newton's 2nd Law Quiz"** across all 7 courses.
  - Periods 0, 4, 5, 6: Configured with **20 points possible** linked to `newtons_second_law_quiz` results data.
  - Periods 1, 2, 3: Configured with **12 points possible** linked to `cp_newtons_second_law_quiz` results data.
  - Attached verified live Student Dashboard material link (`https://rrmudry.github.io/student_dashboard.html`).
- **Registered Single Source of Truth in Firestore**:
  - `assignment_registry`: Added entries for `newtons_second_law_quiz`, `cp_newtons_second_law_quiz`, and master `Newton's 2nd Law Quiz`.
  - `student_results` & `gradest_assignments`: Linked parent document coursework maps and max point values.
- **Enhanced `sync-cli.js` Scoring & Query Matching**:
  - Supported `data.total_points` alongside `maxPoints` to accurately calculate raw percentages for quiz documents.
  - Added normalized numeral-to-word matching (`2nd` ↔ `second`) so `npm run sync -- "Newton's 2nd Law Quiz"` resolves and synchronizes both Standard/Honors and CP quiz collections in a single command.
  - Verified dry-run execution with 100% success across all periods.

## 2026-10-09 — THE_PROCTOR Dashboard: CP Quiz Score Rendering & Firestore Restoration
**Patterns Updated**: `proctor-assessment-question-bank.md`.

**Changes**:
- **Resolved "LOCKED_BY_PROCTOR" Displayed as Score (`admin/proctor_dashboard.html`)**:
  - Root cause: The dashboard computed score via `isFinished && s.status ? s.status.replace('COMPLETED: ', '') : ...`. If `s.status` was `"LOCKED_BY_PROCTOR"` (from a previous period lock), `.replace('COMPLETED: ', '')` left the string unchanged, causing the card and report modal to literally display "LOCKED_BY_PROCTOR" as the student's score.
  - Added `getStudentScoreDisplay(s)` helper that prioritizes numeric `score` / `total_points` and strictly validates `COMPLETED:` prefixes before string extraction, ensuring system lock statuses are never displayed as scores.
  - Hardened `lockStudent` and `acknowledgeStudent` to check `isStudentFinished` and preserve completed test status and scores.
  - Removed duplicate `isCritical` condition in `updateGrid`.
- **Restored 36 Completed Student Records in `cp_newtons_second_law_quiz`**:
  - Restored `status: "COMPLETED: X / 12"`, `isCompleted: true`, and `details.status: "COMPLETED: X / 12"` for all 14 completed students in Period 3, 9 completed students in Period 1, and 13 completed students in Period 2.

## 2026-10-09 — THE_PROCTOR: Completed Status Preservation & Session Question Persistence
**Patterns Updated**: `proctor-assessment-question-bank.md`.

**Changes**:
- **Fixed Done Ribbon & Completed Status Erased on Dashboard (`proctor_dashboard.html`)**:
  - Identified that batch lock (`setBatchLock`), period lock (`togglePeriodLock`), and violation clear (`acknowledgeAll`) unconditionally overwrote student `status` to `LOCKED_BY_PROCTOR` or `CLASS_CLEARED`, stripping the `COMPLETED: X / Y` status and removing the emerald "Done" ribbon from completed cards across Periods 4, 5, and 6.
  - Updated lock and clear routines to preserve `status` for completed students, and prioritized `isFinished` in card rendering so submitted students maintain their score, green badge, and "Done" ribbon even under active classroom locks.
  - Backfilled and restored 90 completed student records across Periods 4, 5, and 6 in Firestore.
- **Fixed Test Resume Re-Shuffling Bug (`THE_PROCTOR_TEMPLATE.html`, `THE_PROCTOR_BETA.html`)**:
  - Identified that mid-test disconnections/reloads re-ran `fetchQuestions()`, re-shuffling the question bank and changing dynamic math variables, causing previously selected answers to fail re-attachment.
  - Persisted the active assigned question array inside `session_progress.questions` and updated `resumeSession()` to restore the exact question array upon reload.
  - Added explicit `isCompleted: true` and `completed_at` timestamp flags upon test submission.
- **Student Grade Adjustments**:
  - Updated a Period 6 student to `13 / 20` (`COMPLETED: 13 / 20`) per teacher verification.

## 2026-10-09 — THE_PROCTOR: Sync Pipeline Resilience, Watchdog, & Dashboard Period Normalization
**Patterns Updated**: `proctor-assessment-question-bank.md`.

**Changes**:
- **Resolved Sync Freeze on School Chromebooks (`THE_PROCTOR_TEMPLATE.html`, `THE_PROCTOR_BETA.html`)**:
  - Root cause: Intermittent Wi-Fi drops left Firestore `studentDocRef.set()` Promises pending indefinitely with no timeout. Because `isSyncing` was set to `true`, all subsequent answer submissions and heartbeat updates were discarded by `if (isSyncing) return;`.
  - Added an 8-second `Promise.race` rejection timeout on Firestore writes.
  - Added a 10-second watchdog timer to unconditionally reset `isSyncing = false` and recover the sync loop if a write hangs.
  - Enabled dynamic DOM score recalculation from checked radio inputs during every sync call to ensure current score is never stale.
  - Added offline retry queuing and an `online` window event listener to flush test progress immediately when Chromebook reconnects.
  - Strengthened `handleBlur` with a 300ms debounce, `document.hasFocus()` verification, and active element checks to prevent false focus penalties from ChromeOS notifications and Desmos interactions.
- **Proctor Dashboard Period 6 Normalization (`admin/proctor_dashboard.html`)**:
  - Replaced strict Firestore query filter `where('class_period', '==', 6)` with full roster fetching and in-memory regex normalization (`replace(/\D/g, '')`), handling both numbers and strings, and checking both `class_period` and `period`.
  - Added dual-key student matching (`s.id === liveStudent.id` or `s.student_id === liveStudent.id`) so students whose auth UID differs from roster ID are accurately displayed under Period 6.

## 2026-10-09 — THE_PROCTOR & Dashboard: Untimed Assessments & 15-Minute Timer Removal
**Patterns Updated**: `proctor-assessment-question-bank.md`.

**Changes**:
- **Eliminated Hardcoded 15-Minute Default Timer (`admin/THE_PROCTOR/THE_PROCTOR_TEMPLATE.html`, `THE_PROCTOR_BETA.html`)**:
  - Root cause: `TIME_LIMIT_MINS` was initialized to `15` and `fetchAssessmentConfig` used `parseFloat(data.time_limit_mins) || 15`, forcing untimed assessments (`time_limit_mins: null` in Firestore) to run a 15-minute countdown and auto-submit tests unexpectedly.
  - Initialized `TIME_LIMIT_MINS = null` and only activate countdown when `time_limit_mins` is an explicit positive number.
  - Added slug fallback in `fetchAssessmentConfig` matching `fetchQuestions` resolution (`altName = ASSIGNMENT_NAME.replace(/\s+/g, '_').toLowerCase()`).
  - Updated `startTimer()` to cleanly cancel intervals and display `Untimed` in muted slate (`text-slate-400 font-mono text-base font-bold`) when duration is null/0.
  - Hardened resume and session_progress synchronization to preserve untimed testing sessions without timer expiration.
- **Student Dashboard Label Clarity (`student_dashboard.html`)**:
  - Updated time limit badge to check `assessment.time_limit_mins || assessment.time_limit`, displaying "Untimed" when no time limit is specified.

## 2026-10-09 — Student Dashboard & THE_PROCTOR: Firestore Permissions Hotfix
**Patterns Updated**: `proctor-assessment-question-bank.md`.

**Changes**:
- **Resolved Firestore Permission-Denied for Students (`firestore.rules`)**:
  - Restored `allow read: if true;` for `assessments` and `questions` collections.
  - Previous audit had restricted `assessments` list and `questions` read to `isAdmin()`, causing `student_dashboard.html`'s `assessments.onSnapshot` listener to throw `[code=permission-denied]` and freeze student dashboard initialization.
  - Deployed updated rules directly to Firebase project `site-6e500`.
- **Dashboard Promise Resilience (`student_dashboard.html`)**:
  - Added explicit error handler to `db.collection('assessments').onSnapshot` ensuring initialization promise always resolves and never hangs student screens indefinitely.

## 2026-10-09 — THE_PROCTOR & Admin Suites: District Web Filter Lucide Resilience
**Patterns Updated**: `proctor-assessment-question-bank.md`.

**Changes**:
- **Multi-Tier Lucide Script Loaders (`admin/THE_PROCTOR/`, `admin/`)**:
  - Replaced single `unpkg.com` CDN script tags in `THE_PROCTOR_TEMPLATE.html`, `THE_PROCTOR_BETA.html`, `proctor_dashboard.html`, and `question_editor.html` with multi-tier fallbacks (`../../assets/lucide.min.js`, `../../assets/vendor/lucide.min.js`, jsDelivr, unpkg).
  - Eliminates failures when school Chromebook filters (Blocksi, GoGuardian, Securly) block unpkg.com.
- **Safe Icon Guard (`safeCreateIcons()`)**:
  - Wrapped all runtime `lucide.createIcons()` calls inside `safeCreateIcons()` in `THE_PROCTOR_TEMPLATE.html` and `THE_PROCTOR_BETA.html`.
  - Prevents `Uncaught ReferenceError: lucide is not defined` from throwing unhandled exceptions and halting test execution during authentication, camera setup, GPU warmup, and question rendering.

## 2026-10-08 — Hall's Carriage Modified Atwood Lab: Completion Certificate & Print System
**Patterns Updated**: `halls-carriage-modified-atwood-lab.md`.

**Changes**:
- **Added Completion Certificate Modal (`Unit_2/halls_carriage_lab/`)**:
  - Engineered anti-tamper **Certificate of Kinematic Mastery** modal for students completing the 5-configuration Modified Atwood Hall's Carriage lab (10/10 score).
  - Displays student investigator name, student ID, class period, verified mass configurations (5/5), experimental net force slope k (a vs. 1/M_total), theoretical pulling force (F_hang), completion timestamp, and unique security hash (`HC-XXXX-XXXX`).
  - Added **🖨️ Print / Save PDF Certificate** button calling `window.print()` and **📋 Copy Classroom Summary** button for Google Classroom turn-in comments.
  - Implemented `@media print` CSS rules in `style.css` to hide headers, HUD overlays, drawers, and buttons, rendering an ink-friendly double-bordered letter certificate.
  - Added persistent **📜 View Certificate** buttons in the bottom submission card and Google Auth completion handler.
- **Refreshed Timestamp**: Updated deployment timestamp via `scripts/update-timestamp.js`.

## 2026-10-08 — THE_PROCTOR: Newton's 2nd Law Quiz Bank Pruned (Pedagogical Alignment)
**Patterns Updated**: `proctor-assessment-question-bank.md`.

**Changes**:
- **Pruned 32 Out-of-Scope Questions from `newtons_second_law_quiz`**:
  - Removed questions introducing topics beyond foundational Newton's 2nd Law or possessing over-complicated/dense answer rationales:
    - *Free Fall & Vacuum Chamber*: Q329 (bowling ball vs. tennis ball $F/m$ ratio).
    - *Elevators & Apparent Weight*: Q319, Q320, Q321, Q368, Q369 (scale readings $N = m(g \pm a)$).
    - *Modified Atwood Systems*: Q323, Q324, Q372, Q373 (two-body system inertia and acceleration formulas).
    - *Multi-Step Kinematics Combinations*: Q340, Q364, Q365, Q366, Q367, Q376, Q377, Q378 (combining $F=ma$ with $v=at$, $\Delta x = \frac{1}{2}at^2$, $v^2=2ad$).
    - *Vertical Lifting*: Q370, Q371, Q375 (crane and rocket thrust against gravity).
    - *Drag / Terminal Velocity*: Q316, Q374.
    - *2D Perpendicular Vectors & Circular Motion*: Q330 (30 N + 40 N), Q336 (curve turning).
    - *Graph Slope Linearization*: Q311, Q312, Q313 ($F$ vs $a$, $a$ vs $F$, $a$ vs $1/m$).
    - *Off-Earth Gravitational Decimal Weight*: Q353, Q354 (Moon $1.6$, Mars $3.7$).
  - Bank pruned in Cloud Firestore `questions` collection and updated in `admin/scripts/populate_nsl_questions.js`.
  - Final bank size: 46 clean questions (23 static conceptual, 23 calculated $F=ma$ / 1D net force problems).
  - **Standardized Earth Gravity to Strictly $g = 10\text{ m/s}^2$**: Converted Q352, Q355, Q322, Q327, and Q410 to use $g = 10\text{ m/s}^2$ instead of $9.8$ across prompts, formulas, and distractors in both Firestore and local population scripts, permanently documenting the $g = 10\text{ m/s}^2$ classroom standard in `proctor-assessment-question-bank.md`.

## 2026-10-08 — THE_PROCTOR: CP Newton's 2nd Law Quiz (Accessible Bank & Static Option Shuffling)
**Patterns Updated**: `proctor-assessment-question-bank.md`.

**Changes**:
- **Created "CP Newton's 2nd Law Quiz" (`cp_newtons_second_law_quiz`)**:
  - Provisioned a dedicated lower-level Conceptual Physics assessment with a hard limit of `max_questions: 12`.
  - Synced assessment record to `assessments` and `gradest_assignments` with `maxScore: 12`.
- **40-Question Accessible Bank (IDs 401–440)**:
  - **20 Straightforward Conceptual MCQs (IDs 401–420)**: Clean, 1–2 sentence prompts focusing on core definitions ($F=ma$, units of N, kg, m/s²), direct relationships (push harder = faster acceleration, heavier = slower acceleration), direction of net force, balanced vs unbalanced forces, and mass vs weight.
  - **20 Low-Level Calculation Problems (IDs 421–440)**: Friendly, small integer arithmetic for $F = m \cdot a$, $a = F/m$, $m = F/a$, Earth weight ($W = m \cdot 10$ and $9.8$), opposing forces ($F_1 - F_2$), and push against friction.
  - All 40 questions have `has_calculator: true` with embedded Desmos calculator enabled and zero LaTeX notation.
- **Fixed Static Option Shuffling (All Questions Were Option A)**:
  - Identified that `processDynamicQuestions()` in `THE_PROCTOR_TEMPLATE.html` and `THE_PROCTOR_BETA.html` only shuffled options for `calculated` questions; static questions were returned with their original array order, which had the correct answer at index 0 (Option A).
  - Added runtime Fisher-Yates array shuffling for static questions in both proctor templates.
  - Randomized stored `options` order for all static questions across both `cp_newtons_second_law_quiz` and `newtons_second_law_quiz` in Firestore.

## 2026-10-07 — Kinematic Velocity Calculator: Auth Resilience & Lucide District Filter Armor
**Patterns Updated**: `dashboard-layout.md`, `mobile-responsive.md`.

**Changes**:
- **Resolved District Web Filter & Blocksi Lucide Crash**:
  - Replaced unpkg CDN script with local vendored `lucide.min.js`, multi-tier fallbacks (`assets/lucide.min.js`, jsDelivr), and an inline Unicode glyph shim in `kinematic_velocity_calculator/build-html.js`.
  - Added safety checks around all `lucide.createIcons()` invocations (`SpeechManager.updateSpeakButton`, `DOMContentLoaded`, level unlock modals), preventing `Uncaught ReferenceError: lucide is not defined` from halting login or preview mode.
- **Cross-Origin-Opener-Policy & Popup Auth Fallback**:
  - Configured Google Auth Provider with `hd: 'orangeusd.org'` domain hint.
  - Added automatic fallback to `fbAuth.signInWithRedirect(provider)` when popups are blocked or terminated by Chrome's `Cross-Origin-Opener-Policy` / Blocksi scanner.
  - Added `fbAuth.getRedirectResult()` handler on boot to complete sign-in smoothly upon redirection.
- **Chromebook Viewport Height & Vertical Scrolling Fix**:
  - Removed `overflow-hidden` from `<body>`, enabled `overflow-y: auto`, `my-auto` centering on view sections, and styled 8px high-contrast scrollbars.
  - Rebuilt `dist/index.html` and `index.html` via `build-html.js`.

## 2026-10-06 — Modified Atwood Hall's Carriage Lab
**Patterns Added**: `halls-carriage-modified-atwood-lab.md`.

**Changes**:
- **Hall's Carriage Modified Atwood Webapp (`Unit_2/halls_carriage_lab/`)**:
  - Engineered student lab activity modeled on `pull_back_toy_lab` for a horizontal modified Atwood machine setup using a blue plastic Hall's carriage and string laying over the table edge (no pulleys).
  - Maintained constant hanging pulling mass across 5 user-configurable carriage mass configurations.
  - Video timing protocol with precision digital stopwatch, fullscreen HUD, slow-mo 120/240 fps camera framing diagram, and time zeroing ($\Delta t = t_f - t_0$).
  - 3-step kinematic acceleration ladder ($v_{avg} = d/\Delta t$, $v_f = 2\cdot v_{avg}$, $a = v_f/\Delta t$) with 8% tolerance checking and instant feedback.
  - Dual-mode dynamic canvas graphs: $a$ vs. $M_{total}$ (inverse hyperbola) and $a$ vs. $1/M_{total}$ (linearized trendline through origin with slope $= F_{net}$).
  - Full WCAG AAA high-contrast light mode styling and updated curriculum integration in `assets/lessons-data.js` and `Unit_2/outline.md` under Day 28.

## 2026-10-06 — Transfer Student Baseline (Period 1)
**Patterns Updated**: `classroom-gradebook-sync.md`.

**Changes**:
- **59% Benefit-of-the-Doubt Transfer Baseline**:
  - Identified a transfer student in Period 1 Conceptual Physics.
  - Tagged Firestore `roster` record with `transfer_student: true`, `isTransferBaseline: true`, `transfer_baseline_pct: 59`.
  - Populated 59% baseline scores across 17 Firestore assignment collections (`student_results` and `physics_labs`).
  - Patched Google Classroom gradebook across all 18 API-managed Period 1 coursework items (`5.9/10`, `11.8/20`, and `47.2/80`).
  - Updated `sync-classroom/sync-cli.js` so automated Conceptual Physics curves (`60 + 0.40 * rawPct`) respect `isTransferBaseline` and do not alter transfer baseline grades.

## 2026-10-06 — Roster Reconciliation & Dropped Student Pruning
**Patterns Updated**: `classroom-gradebook-sync.md`.

**Changes**:
- **Google Classroom vs Firestore Roster Reconciliation**:
  - Implemented `sync-classroom/compare-roster.js` (`npm run check:roster`) to reconcile Firestore `roster` collection against Google Classroom API enrollments across Periods 0–6.
  - Resolved dual-enrollment for Christian Ortiz Flores (confirmed removed from Period 2 Classroom course, active in Period 3).
  - Backed up all 8 dropped student documents to `sync-classroom/backup-pruned-students-2026-10-06.json` (safely `.gitignore`d for FERPA compliance) and pruned them from Firestore `roster`.
  - Re-ran comparison confirming 100% parity: exactly 177 active students across both systems with 0 missing, 0 extra, and 0 period mismatches.

## 2026-10-06 — Bell-Ringer Weekly Grading: Week 6 & Week 7 Deployed and Synced
**Patterns Updated**: `bell-ringer-config.md`, `classroom-gradebook-sync.md`.

**Changes**:
- **Dynamic School Week Calendar Resolution**: Enhanced `sync-classroom/sync-bellringers.js` with `WEEK_CALENDAR` date window mapping and automatic `--weekly` mode activation when `--week=N` is supplied.
- **Week 6 Synced & Returned**: Evaluated 534 submissions (Sep 21–25, 20 pts max), filtered zero-effort bypasses, generated Firestore `student_results/bell_ringer_week_6`, created Classroom coursework across all 7 periods under `Unit 2: Motion`, and pushed/returned 177 student grades.
- **Week 7 Synced & Returned**: Evaluated 543 submissions (Sep 28–Oct 02, 20 pts max), filtered zero-effort bypasses, generated Firestore `student_results/bell_ringer_week_7`, created Classroom coursework across all 7 periods, and pushed/returned 177 student grades.
- **Refreshed Timestamp**: Updated deployment timestamp in `partials/footer.html`.

## 2026-10-06 — Day 11 Curriculum Pruning: Removed Planned Graph Matching Worksheet
**Patterns Updated**: `dashboard-layout.md`.

**Changes**:
- **Removed Planned In-Class Worksheet Entry**: Pruned planned "Position vs. Time Graph Matching & Slope Worksheet" from Day 11 `assignments` in `assets/lessons-data.js`, keeping the graded and live "Position vs. Time Graphing Studio" webapp as the primary deliverable.
- **Refreshed Timestamp**: Updated deployment timestamp in `partials/footer.html`.

## 2026-10-06 — Day 22 Curriculum Pruning: Removed Galileo Thought Experiment Slides
**Patterns Updated**: `dashboard-layout.md`.

**Changes**:
- **Removed Stand-in Lecture Slides**: Pruned "Galileo vs. Aristotle Thought Experiments" resource link from Day 22 in `assets/lessons-data.js`, keeping the authentic "Inertia Presentation Slides" and Julius Sumner Miller demonstration video.
- **Refreshed Timestamp**: Updated site deployment timestamp in `partials/footer.html`.

## 2026-10-06 — Newton's 2nd Law Calculator: Chromebook Viewport & Vertical Scroll Restoration
**Patterns Updated**: `mobile-responsive.md`.

**Changes**:
- **Resolved Viewport Height Clipping & Missing Scrollbar**:
  - Removed Tailwind's `overflow-hidden` class from `<body>` in `newtons_second_law_calculator/src/template.html` (which was compiling to `overflow: hidden;` and completely disabling the browser window scrollbar).
  - Explicitly declared `overflow-x: hidden; overflow-y: auto;` on `body` and `overflow-x: hidden; scroll-behavior: smooth;` on `html`.
  - Added `my-auto` to top-level sections (`#view-register`, `#view-workspace`) within the flex container so content centers when ample vertical space is available, but smoothly collapses to top alignment when content exceeds the viewport height on 1366×768 Chromebooks (550–650px usable browser height).
  - Rebuilt both standalone `newtons_second_law_calculator/index.html` and `dist/index.html` via `build-html.js`.
- **High-Contrast Visible Custom Scrollbars**:
  - Upgraded scrollbar track and thumb styling to 8px width with high-contrast semi-transparent thumbs (`rgba(255, 255, 255, 0.25)` in dark mode, `rgba(15, 23, 42, 0.28)` in light mode, with accent glow on hover).
  - Added standard `scrollbar-width: thin; scrollbar-color: ...` CSS declarations for non-WebKit browsers.
- **Automated Viewport Validation**:
  - Verified scrolling across standard Chromebook (1366×650), Level 2 + Desmos Open (1366×650), Split-Screen (1000×580), and low-height viewports (1280×500) with 100% test pass.

## 2026-10-06 — PRIDE Time Console: Local HTML5-QRCode Vendor & Scanner Resilience
**Patterns Updated**: `dashboard-layout.md`.

**Changes**:
- **Local HTML5-QRCode & Barcode Engine Bundling**:
  - Downloaded and vendored `html5-qrcode.min.js`, `lucide.min.js`, and `JsBarcode.all.min.js` locally in `pride-time/vendor/` and `assets/vendor/`.
  - Replaced unpkg CDN tags in `admin/pride_time.html` with local paths and jsdelivr fallback, eliminating `Html5Qrcode is not defined` crashes caused by district web filters blocking unpkg.
- **ScannerEngine State Guarding (`pride-time/pride-app.js`)**:
  - Added existence guards for `typeof Html5Qrcode === 'undefined'` in `ScannerEngine.start()` and `populateCameraList()` to display a clean warning rather than throwing unhandled `ReferenceError`.
- **Google Auth Redirect Fallback**:
  - Added automatic fallback to `signInWithRedirect` if popup authentication is blocked or rejected, plus domain hinting via `hd: 'orangeusd.org'`.
- **Tailwind Notice Filter**:
  - Suppressed harmless Play CDN console warning banner in `admin/pride_time.html`.

## 2026-10-06 — Calculator Resilience: Local Lucide Bundling, NGSS Root Path Fix & Auth Fallback
**Patterns Updated**: `dashboard-layout.md`, `cast-aligned-webapp-design.md`.

**Changes**:
- **Local Lucide Vendor & Resilience Shim**:
  - Saved local `assets/lucide.min.js` and `newtons_second_law_calculator/lucide.min.js` to eliminate failures caused by district web filters blocking unpkg CDN.
  - Added safe fallback shim for `window.lucide.createIcons()` so missing CDN scripts never throw `ReferenceError: lucide is not defined` or abort page initialization.
  - Guarded all `lucide.createIcons()` invocations throughout `src/app.js`.
- **Directory Root Path Resolution Fix (`assets/ngss-helper.js` & `assets/partials.js`)**:
  - Fixed `rootPath` calculation when web apps are accessed via trailing-slash directory paths (e.g. `/newtons_second_law_calculator/`) rather than explicit `/index.html`.
  - Dynamically detects script tag location via `document.currentScript` or segment extension checks, completely eliminating 404s when loading `ngss-explorer/standards-data.js`.
- **Google Auth Popup Resilience & Redirect Fallback**:
  - Configured `hd: 'orangeusd.org'` in Google Auth provider to streamline student domain sign-in.
  - Added automatic fallback to `fbAuth.signInWithRedirect` when popups are blocked by school Chromebook security policies or Cross-Origin-Opener-Policy restrictions, with `getRedirectResult()` handling on boot.
- **Console Warning Cleanup**:
  - Suppressed harmless Tailwind Play CDN development warning banner in student consoles.

## 2026-10-06 — Day 26 Promotion: Newton's 2nd Law Studio & Planned Placeholder Pruning
**Patterns Updated**: `dashboard-layout.md`.

**Changes**:
- **Elevated Newton's 2nd Law Studio on Day 26**:
  - Promoted `Newton's 2nd Law Studio — Mastery Arena` to the #1 primary active graded assignment in `assets/lessons-data.js` and `Unit_2/outline.md` on Day 26.
  - Made the studio prominently visible under Graded Coursework in the lesson modal and on dashboard lesson cards, instead of being tucked away as a side note under practice tools.
- **Pruned Day 26 Planned Placeholders**:
  - Removed obsolete placeholder `Balanced & Unbalanced Forces Challenge (Periods 1–6)` (`status: planned`) from Day 26 deliverables.
- **Refreshed Deployment Timestamp**:
  - Ran `scripts/update-timestamp.js` to update `partials/footer.html`.

## 2026-10-05 — Dashboard Subscript Formatting Fix & Day 27 Stand-In Link Pruning
**Patterns Updated**: `dashboard-layout.md`.

**Changes**:
- **Modal Header Subscript Formatting**:
  - Replaced `modalTitle.innerText` with `modalTitle.innerHTML` in `unit2-dashboard.html` to prevent raw `<sub>` tags from leaking as literal strings.
  - Added CSS rule for `#modal-title sub, .bg-clip-text sub` ensuring subscripts inside gradient-clipped text remain visible with high-contrast accent coloring (`#ccff00`).
  - Switched `assets/lessons-data.js` Day 27 and Day 28 topic strings to standard Unicode subscripts (`Fₙₑₜ = m · a`), guaranteeing seamless rendering across gradient headings, cards, and plaintext tooltips/labels.
- **Day 27 Stand-In Link & Planned Handout Cleanup**:
  - Removed obsolete `Modified Atwood Track Lab Report` (planned placeholder) from Day 27 `assignments` in `assets/lessons-data.js` and `Unit_2/outline.md`.
  - Removed placeholder `Atwood Machine System Analysis Guide` (which pointed to a stand-in slides link) from Day 27 `resources`.
  - Cleaned deliverables to showcase the two verified live student webapps: `Newton's 2nd Law Studio — Mastery Arena` and `Newton's 2nd Law Calculator (Fₙₑₜ = m · a)`.
  - Updated site deployment timestamp in `partials/footer.html`.

## 2026-10-05 — Newton's 2nd Law Studio: Roster Resolution & Firestore Payload Sanitization
**Patterns Updated**: `newtons-second-law-atwood-studio.md`.

**Changes**:
- **Roster Period Resolution**: Fixed `lookupPeriod(email)` in `Unit_2/newtons_second_law_studio/js/auth.js` to look for `d.class_period` (matching Firestore schema) instead of `d.period`, ensuring Period 0 Honors students get `honorsRequired: true`.
- **Firestore Payload Sanitization**: Guarded `class_period` and profile fields against `undefined` values (defaulting to `null`), eliminating `Cannot use "undefined" as a Firestore value` errors that would crash student save requests.

## 2026-10-05 — Google Classroom Sync & Daily Update
**Patterns Updated**: `classroom-gradebook-sync.md`.

**Changes**:
- **Firestore Slash ID Resolution**: Fixed Firestore document resolution in `sync-classroom/sync-cli.js` for date-named assignments with forward slashes (e.g. `9/28` -> `9%2F28`) by expanding `possibleIds` to include URL encoded and decoded variants.
- **Google Classroom API Past Due Date Handling**: Omitted `dueDate` for retrospective coursework to satisfy the Google Classroom API constraint (`dueDate: Due date must be in the future`).
- **The Gradest `9/28` Synced**: Successfully deployed `9/28` (20 pts) across all 7 periods and synced 74 student scores with 0 errors.
- **Daily Site Update**: Refreshed deployment timestamp (`partials/footer.html`) and verified Day 26 & 27 curriculum alignments in `assets/lessons-data.js`.

## 2026-10-05 — The Gradest: Zero-Latency Master Roster Fallback & Manual Grading Prioritization

**Patterns Updated**: `cloud-sync-architecture.md`, `cast-aligned-webapp-design.md`.

**Changes**:
- **Manual Grade Entry Roster Resolution & Prioritization**:
  - Re-architected roster resolution across 4 robust tiers: assignment roster (`state.roster`), cloud roster (`state.globalRoster`), hardcoded bundled master roster (`DEFAULT_GLOBAL_ROSTER`), and graded records (`state.grades`).
  - Dropdown options in `#manual-student-select` are grouped into `<optgroup label="⏳ Ungraded Students (N)">` at the top and `<optgroup label="✓ Already Graded (M)">` at the bottom.
  - Added a one-click toggle button (`#btn-toggle-roster-filter`) allowing teachers to show Ungraded Students only or toggle back to All Students.
  - Fixed assignment load roster normalization in `loadAssignment(name)` and `createNewAssignment()` to eliminate Map conversion bugs on serialized object arrays.

## 2026-10-04 — Newton's 2nd Law Studio: Accounts, Grading & Honors Differentiation

**Pattern Updated**: `newtons-second-law-atwood-studio.md`.

**Changes**:
- Added `js/auth.js`: Google sign-in / guest gate, roster period lookup, Firestore progress + score at `student_results/unit2_day27_newtons_second_law_studio/students/{id}` (10 pts: 2 per step + 0.8 per Arena tier, best kept). Not yet registered in `assignment_registry` / Classroom.
- Step 1 rebuilt to the teacher's sequence (no-mass inertia → right weight, mass × g → balance with a 5 s test → net force teaching → 3 examples), plus the ⭐ Honors "Direction matters" signed net force section (required for Period 0, opt-in for Periods 1–6).
- Desmos calculator + one-at-a-time hints on every calculation; read-aloud; formulas never wrap; force diagrams always on screen at Chromebook size.

## 2026-10-04 — Newton's 2nd Law Studio: Guided One-Task Engine & Force Diagrams

**Pattern Updated**: `newtons-second-law-atwood-studio.md`.

**Changes** (teacher feedback: too much on one screen, students click through, need FBDs):
- Replaced the all-at-once checklist with a one-task-at-a-time card (`js/lessons.js`). Wrong answers load a new scenario with different values and restart that part. The Arena follows the same rule.
- Added `js/fbd.js`: "Forces on the cart" picture + technically correct free-body diagram (F_N, F_g, tensions, hand/bumper force, to scale), with a legend of what exerts each force.
- Track overlay now shows ΣF on the cart (T_R − T_L), not the system's net force.
- Physics symbols use real subscripts everywhere (`js/text.js`); kept the term "photogate" with an explainer.

## 2026-10-04 — Newton's 2nd Law Studio: Dual-Pulley Horizontal Atwood Machine

**Pattern Added**: `newtons-second-law-atwood-studio.md`.

**Changes**:
- Built `Unit_2/newtons_second_law_studio/` from `Unit_2/newtons_second_law_studio_plan.md`: Step 1 Equilibrium (release + nudge), Step 2 Isolate Force (token transfers, M_total locked at 500 g), Step 3 Isolate Mass (cargo/equal pairs, F_net locked at 0.50 N), and a 5-tier randomized Mastery Arena with certificate + Classroom summary.
- Used g = 10 m/s² (class convention) instead of the plan's 9.8.
- Linked in `assets/lessons-data.js` (Day 26 links + practice; Day 27 links, assignment, practice), `Unit_2/outline.md` (Days 26–27), and `unit2-dashboard.html`. Refreshed footer timestamp.

## 2026-10-04 — Day 26 Curriculum Differentiation & Honors Inertia Observation Log

**Patterns Updated**: `printable-graphing-worksheets.md`, `dashboard-layout.md`.

**Changes**:
- **New 2-Page Honors Observation Table Handout (`Unit_2/worksheets/Inertia_Demonstration_Observation_Log.html` & `.pdf`)**:
  - Re-architected into a 100% black-and-white laser printer friendly **15-demonstration observation ledger**:
    - Top instruction card on Page 1 defines observer protocol once at the top, directing students to record how each demonstration utilizes inertia to be successful (resistance to acceleration, Newton's 1st Law, zero forward force).
    - Removed score column and condensed widgets to eliminate visual clutter.
    - Widened Column 1 (34% width) with long underline blanks for Presenter(s), Demo Title, and category checkboxes (Rest, Motion, Direction).
    - Expanded Column 2 (66% width) dedicated entirely to "How the Demonstration Utilizes Inertia to be Successful" with 3 wide dotted writing lines per demo.
    - Page 1 hosts Demos 1–8; Page 2 hosts Demos 9–15 (15 demos total across 2 pages), followed by Section B Honors Synthesis (minimizing unwanted force transfer + mechanical equilibrium condition ΣF = 0) and teacher verification bar.
  - Built with Puppeteer generator script (`scripts/generate_inertia_observation_log.js`) adhering strictly to 2-page letter portrait print budget with zero overflow.
- **Unit 2 Day 26 Curriculum Differentiation (`assets/lessons-data.js`, `Unit_2/outline.md`, `unit2-dashboard.html`)**:
  - Differentiated Period 0 Honors (live student inertia demonstrations with 2-page Observation Log, transitioning into net force and mechanical equilibrium) vs. Periods 1–6 CP Physics (forces, contact vs. field, net force summation F_net = ΣF, balanced vs. unbalanced forces).
  - Added `Inertia Demonstration Peer Observation Log (Period 0 Honors)` to Day 26 assignments, resources, and links.
  - Updated dashboard script cache buster in `unit2-dashboard.html` (`v=20261005`).

## 2026-10-04 — Single-Page Performance Task: Inertia Demonstration Planner

**Patterns Updated**: `printable-graphing-worksheets.md`.

**Changes**:
- **Single-Page Worksheet Re-architecture (`Unit_2/worksheets/Inertia_Demonstration_Planner.html` & `.pdf`)**:
  - Re-engineered the Inertia Demonstration Planner from 2 pages into a compact, high-density, strictly 1-page letter portrait format (`height: 10.56in` budget, `0.22in` top/bottom margins, `0.28in` left/right margins).
  - Adopted a clean 2-column balanced layout:
    - **Left Column (Build & Protocol)**: Phase 1 (Category Selection & Codename), Phase 2 (Bill of Materials & Apparatus Inventory), Phase 3 (Setup Blueprint & Vector Diagram with 13mm dot grid), Phase 4 (4-step Execution Protocol).
    - **Right Column (Defense & Synthesis)**: Phase 5 (Free-Body Diagram defense proving equilibrium vs. dynamic split-second action with explicit misconception warning on forward forces), Phase 6 (Scaffolded CER Claim-Evidence-Reasoning), Phase 7 (Automotive 3-Point Inertia-Reel Seatbelt engineering synthesis), Phase 8 (Demonstration scoring checklist with 10-point rubric and teacher score box).
  - Removed obsolete `preview_Inertia_Planner-2.png` and regenerated `preview_Inertia_Planner-1.png` via `pdftoppm` for 100% vector-faithful thumbnail preview.
  - Updated `assets/lessons-data.js` Day 25 descriptions and submission metadata to reflect "Single-Page Printable Planner".
  - Updated `scripts/generate_inertia_demonstration_worksheet.js` to compile the single-page student planner and exemplar key with automated PDF generation.

## 2026-10-04 — Dashboard Cleanup: Unit 2 Day 25 Inertia Demonstration Planner & Master Key Prohibition

**Patterns Updated**: `dashboard-layout.md`, `printable-graphing-worksheets.md`.
**Workspace Rules Updated**: `.agents/AGENTS.md`.

**Changes**:
- **Unit 2 Day 25 Dashboard Lesson Cleanup (`assets/lessons-data.js`, `Unit_2/outline.md`, `unit2-dashboard.html`)**:
  - Cleaned up Day 25 to focus strictly on the **Inertia Demonstration & Physics Defense Planner** (`Inertia_Demonstration_Planner.pdf`).
  - Removed discordant elements: Whiteboard FBD Sprint planned handout, Force Toolkit presentation slides, and Speed & Distance Studio practice sandbox.
  - Set custom exemplar metadata (`exemplarTitle` and `exemplarDescription`) with preview thumbnail image (`preview_Inertia_Planner-1.png`).
  - Aligned bell-ringer to concept chat: "Inertia Defense & The 'Forward Force' Trap" using the standardized AI Physics Mentor master persona.
- **Strict Master Key Prohibition Standard**:
  - Established a strict workspace rule prohibiting `Teacher Master Key`, `Teacher Key`, or `Answer Key` entries in student-facing lesson information, curriculum stores (`assets/lessons-data.js`), unit dashboards, or course outlines.
  - Purged all Teacher Master Key entries from `assets/lessons-data.js` (Day 19 and Day 25) and `Unit_2/outline.md` (Day 25).
  - Codified policy in `.agents/AGENTS.md`, `dashboard-layout.md`, and `printable-graphing-worksheets.md`.


## 2026-10-02 — The Inertia Showcase: Demonstration & Physics Defense Planner (Unit 2 Day 25)

**Pattern Applied**: `printable-graphing-worksheets.md` (Strict 2-page letter print budget, Puppeteer rendering, zero-LaTeX).

**Changes**:
- **New 2-Page Performance Task Worksheet (`Unit_2/worksheets/Inertia_Demonstration_Planner.html` & `.pdf`)**:
  - High-school student planner for engineering and defending a live physical proof of Newton's First Law.
  - Page 1: Mission briefing, 3-category selection (Rest, Motion, Direction), 4-column Bill of Materials & safety checklist, 14 mm dot-grid setup blueprint sketch, and 4-step execution protocol.
  - Page 2: Free-Body Diagram vector proof (Equilibrium vs. Split-Second Action), scaffolded CER scientific defense (Claim, Evidence, Reasoning), authentic everyday life & engineering synthesis (automotive seatbelts, hammerheads, tangent throw), and a 16-point demonstration scoring rubric.
- **New 2-Page Teacher Master Key & Guide (`Unit_2/worksheets/Teacher_Master_Key_Inertia_Demonstration.html` & `.pdf`)**:
  - Zero-prep physics closet supplies guide (beakers, 3x5 cards, steel washers, carts, pie pans).
  - 3 fully worked exemplars (The Coin-Drop Beaker Snap, The Ejection Seat Crash Cart, and The Cut-Tether Tangent Slingshot).
  - Common student pitfalls, FBD grading criteria (penalizing unphysical "forward inertia force" arrows), and quick 30-second teacher defense check-in interview questions.
- **Site Integration**: Added to Day 25 in `assets/lessons-data.js` and `Unit_2/outline.md`. Regenerated with Puppeteer, validated exact 2-page letter budgets, and updated site footer timestamp.

## 2026-10-01 — Halloween Theme Redesign: "Night at Orange High: The Graveyard of Dead Theories"

**Pattern Rewritten**: `seasonal-theming-architecture.md`.

**Changes**:
- Replaced `assets/halloween.css` and `assets/halloween.js`. The old theme's neon geometric webs, nav spiders, zombie hand, skeleton, and Creepster card titles are gone. It also no longer dims the Bell-Ringer card.
- **New moonlit scene on every `.hero`** (one canvas): harvest moon, stars, clouds, fog, bat flocks, and will-o'-wisps that act like charged particles (1/r² repulsion from the cursor).
- **Physics toys at class conventions (g = 10 m/s², 100 px = 1 m)**: a spider on a silk spring (damped mass-on-a-spring you can grab and fling), and jack-o'-lanterns that launch projectile-motion candy.
- **Signature idea**: a graveyard of six debunked theories (Aristotle's falling bodies, impetus, caloric, luminiferous aether, phlogiston, geocentrism). Each tombstone is an accessible button that opens a historically accurate epitaph.
- The spooky font (`Jolly Lodger`) is used only for the hero title and section headings; all card text and buttons keep normal fonts.
- **Self-expiring**: `partials.js` and `halloween.js` load the theme only in October (`?halloween=on` previews it, `?halloween=off` hides it). Removed the hard-coded 🎃 and "Spooky Season" text from `partials/header.html` and `partials/footer.html`, plus the direct theme includes and Halloween card from `index.html`.
- Calm mode and `prefers-reduced-motion` give a still scene. Sound is off by default. The loop pauses off-screen. Verified 60 fps, no console errors, and no horizontal scroll on phones.

## 2026-10-01 — Spooky Season: Halloween Physics Architecture & Interactive Ghouls

**Pattern Added**: `seasonal-theming-architecture.md`.

**Changes**:
- **Halloween Theming System (`assets/halloween.css`, `assets/halloween.js`)**:
  - Implemented an October special edition theme delivering Jack-O'-Lanterns, skeletons, zombies, and spooky physics effects with zero performance regression and full preservation of core academic functionality.
  - **Flickering Jack-O'-Lanterns**: Detailed vector SVG carved pumpkins with `@keyframes hw-flicker` candle illumination perched on cards; clicking a pumpkin triggers synthesized audio and a kinematic candy drop.
  - **Harmonic Pendulum Skeleton**: Animated vector skeleton suspended from the top viewport rocking in simple harmonic motion ($\theta(t) = \theta_0 \cos(\omega t)$); clicking rattles bones with a synthesized Web Audio xylophone arpeggio and displays physics torque quips ($\tau = I \alpha$).
  - **Creeping Zombie & Undead Ground Hand**: Animated undead hand bursting from the soil at the footer; on-demand roaming zombie with outstretched arms who recites kinematics definitions ($v = \Delta x / \Delta t$) when clicked.
  - **Atmospheric Visuals**: Glowing Harvest Blood Moon in the midnight sky, flapping silhouette bats on bezier flight arcs, drifting graveyard fog ribbons, corner cobwebs, and dangling spiders.
  - **Zero-Dependency Web Audio API Synthesizer**: Custom oscillator sound effects (skeletal xylophone rattle, low zombie moan, witch chuckle, bat chirp, and bubbly candy bounce) generated on-the-fly without external audio file requests.
  - **Kinematic Physics Candy Drop**: Interactive particle burst applying gravitational acceleration ($g = 980\text{ px/s}^2$), floor collision detection, restitution bounces ($e \approx 0.62$), and rotation.
  - **Spooky HUD Controller**: Floating badge with toggles for Spooky Theme (ON/OFF), Audio (🔊 ON/🔇 OFF), Candy Drop, and Ghoul Summoning, persisting user preferences via `localStorage`.
- **Site-Wide Header & Footer Integration (`partials/header.html`, `partials/footer.html`, `assets/partials.js`, `index.html`)**:
  - Added pumpkin brand badge in the navigation bar and October edition copyright tag in the footer.
  - Dynamically injected theme through `assets/partials.js` while maintaining instant direct load on `index.html`.
- **Site Deployment Timestamp Updated**: Executed `scripts/update-timestamp.js` updating deployment timestamp in `partials/footer.html`.

## 2026-09-30 — Mass, Weight & Zero-G Inertia Studio (Unit 2 Day 24)

**Changes**:
- **New Interactive Webapp (`Unit_2/mass_weight_studio/`)**: Built from `Unit_2/mass_weight_studio_plan.md`. Vanilla HTML/CSS/JS, no dependencies.
  - Station 1 Volume Chamber: isometric laser calipers (L × W × H) and a displacement tank (60 × 60 cm footprint, 3.6 L per cm). Mass is never shown here.
  - Station 2 Planetary Gravity Platform: damped analog needle + LED readout for Earth, Moon, Mars, Jupiter, and Deep Space, with a locked-mass vs. changing-weight banner (W = m · g).
  - Station 3 Zero-G Inertia Chamber: Nudge Test (identical push, drift speed depends only on mass) and Airlock Catch (0 N forward force, barrier dent grows with mass, cargo is lost through the airlock if not caught). Stays qualitative, with no F = m · a.
  - Mastery Arena (Mythbusters: Deep Space Edition): 5 questions with randomized numbers and option order, one locked-in answer each. Q4 ranks 3 randomized sealed crates (the biggest crate is never the most massive). Passing is 4 / 5, which awards a certificate with a SHA-256 verification code (FNV fallback) and a Copy Submission Summary button for Google Classroom.
  - An evidence log fills in automatically. State persists in `localStorage` so a refresh can't re-roll the crates. Retake generates new crates and scenarios and increments the attempt counter.
  - Includes high-contrast light mode, 16/20/24 px root font scaling, and a sticky dock.
- **Google Sign-In & Firestore Grading (`js/auth.js`)**: A full-screen sign-in gate requires an `@orangeusd.org` account (or a teacher email). Progress (`studioState`) saves with a 1.5 s debounce to `student_results/unit2_day24_mass_weight_studio/students/{studentId}`, with a per-student `localStorage` copy as an offline fallback (whichever has the newer `savedAt` wins on load). Grade is 10 pts: 5 pts × (filled Evidence Log cells / 42), where the cells are 7 objects × volume, Earth/Mars/Deep-Space weight, nudge speed, and barrier dent ('lost' doesn't count), plus 1 pt per correct question. Both halves are kept as best-ever values, so retakes never lower the grade. Writes `score` (0–10), `maxScore`/`maxPoints: 10`, and `percentage` for `sync-cli.js` and `data_export.html`. The parent doc and registry come from `deploy-assignment.js --id unit2_day24_mass_weight_studio`.
- **Guest Mode**: "Continue as Guest" on the sign-in gate saves only to `localStorage` (`mws_state_guest`) and never writes to Firestore or the gradebook. "Sign in for credit" reloads the page into the student's account, and their guest progress carries over if the account has no saved progress yet.
- **Task Clarity Scaffolding (for students who stall at the start)**: A "Read this first" mission briefing appears on the first visit. A mission bar (always at the top) shows the task, per-station progress tiles (Volume 7, Weight 21, Inertia 14, Arena 5), and a 👉 NEXT STEP line with a Go → button that switches tab/object/planet/mode and pulses the button to press. Each station panel opens with a "✅ DO THIS" box, object chips show ✓ or n/3 progress for the current station, and a toast confirms each new Evidence Log cell. Verified: pressing only Go → (plus the pulsed button) fills all 42 cells.
- **Site Integration**: Day 24 in `assets/lessons-data.js` (activity, link, active assignment), `Unit_2/outline.md`, `unit2-dashboard.html`, and `resources.html`. Timestamp refreshed.

## 2026-09-30 — Daily Lesson Update & Concept Chat Persona Compliance

**Changes**:
- **Daily Site Timestamp Updated**: Executed `scripts/update-timestamp.js` updating site deployment timestamp in `partials/footer.html` to `Sep 30, 2026, 8:48 AM PDT`.
- **Master Persona Synchronization (`assets/lessons-data.js`)**: Updated Days 12, 13, and 23 `concept_chat` bell-ringers to inject the full standard AI Physics Mentor master persona (`chatSystemInstruction`), ensuring 100% compliance across all concept chat activities.
- **Curriculum & NGSS Alignment Audit**: Verified all 139 daily lesson objects in `assets/lessons-data.js` for explicit `standards` array tagging.

## 2026-09-29 — Sound Wave Studio: Chromebook Tuning Fork Oscilloscope & Desmos Fitter

**Pattern Added**: `tuning-fork-oscilloscope-sinusoidal-modeling.md`.

**Changes**:
- **New Standalone Web Application (`sound-wave-lab/index.html`)**:
  - Developed a Chromebook- and mobile-ready sound wave laboratory solving the deprecated Vernier Logger Pro / missing microphone dilemma for math and physics teachers.
  - **Chromebook Audio Processing Bypass**: Configured WebRTC `getUserMedia` to explicitly disable `echoCancellation`, `noiseSuppression`, and `autoGainControl`, preventing Chrome from squelching pure tuning fork sine waves as background fan/hum noise.
  - **Zero-Hardware Virtual Tone Generator**: Built-in Web Audio synthesizer with standard scientific tuning forks (256 Hz C4, 288 Hz D4, 320 Hz E4, 341.3 Hz F4, 384 Hz G4, 426.7 Hz A4, 440 Hz Concert A, 512 Hz C5) with 1-click Direct Sampling into the oscilloscope buffer for students without physical tuning forks or mic access.
  - **Auto-Trigger & Vernier Calipers**: Rising-edge zero-crossing auto-trigger locks waves in place; draggable Calipers 1 & 2 measure Period $T = \Delta t$, Frequency $f = 1/T$, Peak-to-Peak $\Delta y$, Amplitude $A$, and Midline $D$.
  - **Sinusoidal Modeling Workbench**: Interactive parameter builder for both $y = A \sin(B(t - C)) + D$ and $y = A \cos(B(t - C)) + D$, live curve overlay on real audio data, "Auto-Set from Calipers" synchronization, and real-time $R^2$ accuracy scoring.
  - **In-App Non-Linear Least-Squares Regression**: Grid-search and linearized least-squares engine solves for optimal regression curve in $<5\text{ ms}$, rendering a benchmark curve to compare with student work.
  - **1-Click Desmos Integration**: Copies TSV table to clipboard optimized for Desmos (~100 points, zero-time alignment) with 1-click regression formula copying (`y_1 ~ a*sin(b*(x_1-c))+d`).
  - **Classroom Accessibility & Projection**: High-contrast Light Mode (WCAG AAA $\ge 14:1$), dark oscilloscope mode, universal root font scaling (Normal, Large, Projector), dynamic canvas re-rendering, and zero-scroll sticky top bar.
- **Site Integration (`index.html`, `unit6-dashboard.html`)**:
  - Added launch cards on the homepage simulator grid and Unit 6 Waves & Radiation dashboard.
- **Timestamp Refreshed**: Executed `scripts/update-timestamp.js` updating site deployment timestamp in `partials/footer.html`.

## 2026-09-28 — Daily Lesson Update & Alignment Verification

**Changes**:
- **Day 21 Bell-Ringer Lower-Friction Formula & Number Alignment (`assets/lessons-data.js`, `Unit_2/outline.md`)**:
  - Aligned the free-fall kinematic formula and gravitational acceleration directly with the [P031 Reaction Time Masterclass Guide](file:///c:/Users/rmudry/rrmudry.github.io/Unit_2/reaction_time_guide/index.html) ($g = 10\text{ m/s}^2$, $x = \frac{1}{2}gt^2 = 5t^2 \implies t = \sqrt{x / 5}$).
  - Lowered student execution friction by switching to clean, round catch distances: $x = 20.0\text{ cm} \implies 0.20\text{ m} / 5 = 0.04 \implies t = \sqrt{0.04} = 0.20\text{ s}$ ($200\text{ ms}$) for visual reflex, and $x = 45.0\text{ cm} \implies 0.45\text{ m} / 5 = 0.09 \implies t = \sqrt{0.09} = 0.30\text{ s}$ ($300\text{ ms}$) for phone distraction.
  - Simplified highway reaction distance math ($v_0 = 30\text{ m/s}$): alert distance $= 6.0\text{ m}$, distracted distance $= 9.0\text{ m}$ ($\Delta d = 3.0\text{ m}$, exactly 1 full car length).
- **Daily Site Timestamp Updated**: Executed `scripts/update-timestamp.js` updating site deployment timestamp in `partials/footer.html` to `Sep 28, 2026, 4:44 PM PDT`.
- **NGSS Standards Alignment Verification**: Audited and confirmed all 139 daily lesson objects in `assets/lessons-data.js` have 100% explicit `standards` array tagging and zero LaTeX syntax errors.
- **Security & Privacy Audit & Hardening**:
  - **FERPA Student PII Protection**: Excluded `admin/reports/*_Report.*` and `*.pdf` from Git tracking via `.gitignore` and removed cached audit reports containing student names and 6-digit IDs.
  - **Teacher Master Key Protection**: Added `*Teacher_Master_Key*` to `.gitignore` and untracked all worked solutions and keys across `Unit_2/honors_worksheets/` and `Unit_2/worksheets/` to prevent answers from being publicly accessible on GitHub Pages.
  - **Firestore Security Rules Hardening (`firestore.rules`)**:
    - Disallowed unauthenticated collection enumeration (`list: if isAdmin()`) across `student_results`, `practice_results`, `physics_labs`, and `roster`. Verified via REST curl testing that public attempts to scrape student rosters/results receive HTTP 403 Forbidden, while legitimate individual student lookups (`get`) and lab submissions (`create`/`update`) remain operational.
    - Locked down `/questions` and `/assessments` collections so unauthenticated clients cannot read the test question bank.
    - Deployed hardened rules to Firebase project `site-6e500` via Firebase CLI.

## 2026-09-27 — Inertia Studio: 3 Physical Categories of Newton's First Law

**Pattern Added**: `inertia-studio-three-categories.md`.
**Pattern Updated**: `honors-kinematic-displacement-worksheet.md`.

**Changes**:
- **Honors Kinematic Displacement Practice Worksheet Subscripts & Vertical Page Space Upgrade (`scripts/generate_kinematic_displacement_worksheet.js`, `Unit_2/honors_worksheets/`, `Unit_2/worksheets/`)**:
  - Replaced all raw underscore notation (e.g. `x_f`, `v_0`, `d_coast`, `d_accel`, `d_total`, `Area_rect`, `Area_tri`) with clean HTML subscripts (`x<sub>f</sub>`, `v₀`, `d<sub>coast</sub>`, `d<sub>accel</sub>`, `d<sub>total</sub>`, `Area<sub>rect</sub>`, `Area<sub>tri</sub>`) across all prompts, formulas, GUESS tables, and teacher solutions.
  - Eliminated the top vertical clustering by implementing flexbox distribution (`.page-content { flex: 1 1 auto; display: flex; flex-direction: column; justify-content: space-between; }` and `.problem-box { flex: 1 1 auto; display: flex; flex-direction: column; justify-content: space-between; }`).
  - Greatly expanded student workspace heights (`min-height: 52px` to `60px`), stage card heights, and $v\text{-}t$ SVG dimensions (`290x142`) to utilize the full $10.50\text{ in}$ vertical printable page height on both pages while strictly keeping a 2-page Letter budget (zero 3rd page spillover).
  - Recompiled and verified PDF and HTML releases for both student worksheet and teacher master key.
- **New Interactive Webapp (`Unit_2/inertia_studio/`)**:
  - Developed a standalone, dark-cosmic glassmorphic physics studio directly targeting common student misconceptions in Newton's First Law across 3 distinct physical categories:
    1. **Inertia of Rest**: Tablecloth pull and coin-beaker snap with Coulomb static/kinetic friction modeling, slip acceleration thresholds ($a > \mu_s g$), and tall object tipping torque.
    2. **Inertia of Motion**: Crash cart and braking simulation with seatbelt restraint toggle and prominent real-time vector HUD proving unrestrained forward motion has zero forward force ($F_{\text{fwd}} = 0\text{ N}$).
    3. **Inertia of Direction**: Whirling tether in uniform circular motion with instant tangent release trajectory, directly refuting the curved outward spiral misconception.
- **Mastery Challenge Arena & Gamification**:
  - Built a 3-tier progressive challenge satisfying the Student Task Engagement Law, awarding up to 100 points and issuing a downloadable/printable Certificate of Newton's First Law Mastery.
- **Zero-Dependency Web Audio Synthesis**:
  - Synthesized tablecloth whips, card snaps, glass clinks, crash screech/thuds, and success fanfare using the Web Audio API.
- **Crash Barrier Impact & Continuous Ejection Kinematics (`sim-motion.js`, `audio.js`)**:
  - Fixed rigid barrier collision detection so the vehicle's front bumper stops firmly against the front face of the barrier with front-hood crumple deformation, completely eliminating barrier penetration.
  - Resolved animation freeze bug where setting `state = 'ejected'` prematurely halted the update loop; unrestrained dummy ejection now runs continuously in a single seamless pass (sliding across cabin $\to$ launching through windshield $\to$ arcing over barrier $\to$ sliding along pavement to a stop).
  - Added synthesized `playCrash()` dual-layer thud & crunch noise effect to `audio.js`.
- **Penny & Beaker Center Alignment & Vertical Free Fall (`sim-rest.js`, `app.js`)**:
  - Fixed coordinate misalignment where the beaker was centered at $50\%$ width while the penny and card were placed at $33\%$ width, causing the penny to start off-target and fly past the beaker.
  - Aligned beaker, index card, and penny along the canvas centerline ($x = w \times 0.50$), with the penny resting directly above the beaker opening.
  - Refined rapid flick slip dynamics so horizontal velocity transfer is negligible ($\Delta x < 1\text{ px}$), ensuring the penny falls in pure vertical free fall straight into the beaker mouth with a satisfying glass clink.
- **Realistic Cabin Containment vs. High-Speed Ejection Threshold (`sim-motion.js`, `index.html`)**:
  - Eliminated cartoonish behavior where unrestrained dummies always ejected through the windshield regardless of stopping type or speed.
  - Implemented 3 realistic automotive physical regimes:
    1. **Emergency ABS Braking**: Dummy slides forward across the seat by inertia until contacting the steering wheel and dashboard inside the cabin ($x_{\text{rel}} = 2.15\text{ m}$), remaining pinned against the dashboard inside the vehicle for the remainder of the deceleration skid (zero ejection).
    2. **Low/Moderate Speed Barrier Collision ($v_0 < 22\text{ m/s}$ / $< 50\text{ mph}$)**: Laminated shatter-resistant safety glass and steering column contain the dummy inside the vehicle cabin; head/chest impact causes windshield spiderweb fracture lines with interior contact force HUD warnings.
    3. **High-Speed Severe Impact ($v_0 \ge 22\text{ m/s}$ / $\ge 50\text{ mph}$)**: Extreme kinetic energy ($E_k \ge 17\text{ kJ}$) breaches the windshield, launching the dummy in parabolic free fall over the barrier and sliding onto pavement.
- **P031 Reaction Time Lab PDF Replacement (`assets/lessons-data.js`, `unit2-dashboard.html`, `Unit_2/outline.md`, `resources.html`)**:
  - Replaced the external OneDrive Word doc (`.docx`) links across Days 19, 20, and 21 with the new local PDF `Unit_2/worksheets/P031_Reaction_Time_2026.pdf`.
  - Added dedicated quick-launch button on the Unit 2 Dashboard hero banner and added link to the *Kinematics & Motion* section in `resources.html`.
- **New Masterclass Webpage: Reaction Time Calculations & Grouped Graphing Guide (`Unit_2/reaction_time_guide/`)**:
  - Developed a standalone, step-by-step masterclass tailored for classroom projection with large high-contrast typography and sticky font size controls (`font-normal` [18px], `font-large` [22px], and `font-huge` [26px Projector Mode]).
  - Covers all 4 core instructional goals:
    1. **Average Drop Distance ($\bar{d}$)**: 3-trial addition, division, order-of-operations trap warnings, and live interactive calculator.
    2. **SI Unit Conversion ($\text{cm} \to \text{m}$)**: Explaining why $g = 10\text{ m/s}^2$ demands meters ($x = \text{cm} / 100$), avoiding $10\times$ calculation errors.
    3. **Reaction Time Solver ($t = \sqrt{x / 5}$)**: Simplified free-fall kinematics using classroom standard $g = 10\text{ m/s}^2$ ($x = \frac{1}{2}(10)t^2 = 5t^2 \implies t = \sqrt{x / 5}$), 2-step keystroke guide, reflex benchmark tiers, and live millisecond outputs.
    4. **Grouped Column Graphs**: Anatomy of clustered bar charts (Person 1–4, Undistracted vs. Distracted) with live HTML5 Canvas generator, distance vs. time mode toggles, sample class data loader, and PNG download.
    5. **CER Analysis**: Sentence frames for fastest/slowest reflex claims, numerical evidence citations, and neural signal processing reasoning connected to highway vehicle stopping distances.
- **Reaction Time Guide UX Enhancements (Tabs, Root Font Scaling, Light Mode, Vertical Math, Sticky Zero-Scroll Nav)**:
  - Fixed font size controls by switching class targets from `document.body` to `document.documentElement` (`font-normal` [16px], `font-large` [20px], `font-huge` [25px]), ensuring universal scaling across all `rem` layout tokens for projector use.
  - Converted the scrolling wall of text into a clean slide-style tabbed presentation (`#pane-1` to `#pane-5`) with top tabs and bottom Prev/Next Step buttons.
  - Streamlined and reduced wordiness into punchy, high-contrast step cards, big formula banners, and live widgets.
  - Implemented an ultra-high-contrast Light Mode theme (`html.theme-light`) with ink-slate text (`#0f172a`), solid borders, and theme-adaptive canvas graph rendering.
  - Replaced horizontal equation wrapping with vertically stacked column addition (`.vertical-math-stack`), vertical fractions (`.math-fraction`), and CSS overline variables (`.var-overline`).
  - Aligned free-fall equation to classroom standard $g = 10\text{ m/s}^2$: $t = \sqrt{x / 5}$ across UI, solvers, step cards, benchmark tables, and canvas grouped graph engine.
  - **Eliminated Horizontal Scrollbar & Prevented Button Scroll Out of View**:
    - Integrated `<nav class="tab-nav-bar">` directly into the sticky top `<header class="site-header">` (`position: sticky; top: 0; z-index: 100`) so the step buttons remain permanently anchored in view at all times.
    - Converted `.tab-nav-inner` to a balanced 5-column CSS grid (`grid-template-columns: repeat(5, minmax(0, 1fr))`) and streamlined tab button labels (`1. Average (cm)`, `2. Convert (m)`, `3. Reaction Time`, `4. Graphs`, `5. Analysis & CER`), completely removing horizontal overflow and scrollbars.
    - Updated `switchTab()` in `guide.js` to scroll smoothly to `top: 0`, guaranteeing step buttons and header stay in full view upon clicking any step.
  - **Seamless Connected Square Root Radical (No-LaTeX Vinculum)**:
    - Replaced the disconnected Unicode `√` font character and floating detached overbar with a vertically stretching SVG radical (`.math-radical .radical-symbol` with `preserveAspectRatio="none"`) meeting a flush overbar (`border-top: 0.1em solid var(--accent-cyan); margin-left: -1px;`).
    - The radical hook dips down to the bottom of the fraction, ascends to the top corner, and connects seamlessly into the horizontal overbar across both tall fractions and short decimal values with zero gap across all font zoom levels.
- **New Workspace Rule & Pattern Added**:
  - `classroom-projection-and-high-contrast-theming.md` added to `.agents/wiki/patterns/` and indexed in `index.md`.
  - Added mandatory rule in `.agents/AGENTS.md` requiring High-Contrast Light Mode (WCAG AAA > 14:1), universal root font scaling (`html.font-huge` 25px Projector Mode), dynamic HTML5 canvas theme re-rendering, and sticky zero-scroll navigation across all future webapps and teacher masterclasses.
- **Inertia Studio High-Contrast Light Mode & Projector Mode Implementation (`Unit_2/inertia_studio/`)**:
  - Upgraded Inertia Studio to full compliance with the new Classroom Readability Standard (`WCAG AAA >= 14:1` contrast).
  - Replaced hardcoded dark background containers (`.telemetry-grid`, `.category-bar`, `.canvas-wrapper`) with theme-adaptive styling (`body.light-theme` with `#ffffff` cards, `#f1f5f9` canvas stage, `#cbd5e1` borders, and `#0f172a` ink-slate text).
  - Re-engineered `.category-bar` into a responsive 4-column CSS grid (`repeat(4, minmax(0, 1fr))`) without horizontal scrollbars, featuring high-contrast active category pills in Light Mode.
  - Added universal root font scaling controls (`Normal` [16px], `Large` [20px], `🖥️ Projector` [24px]) targeted on `document.documentElement` (`html.font-*`) with `localStorage('inertia_font_size')` persistence.
  - Added persistent light/dark theme toggle with `localStorage('inertia_theme')` that updates button icon/text spans and triggers canvas re-rendering.
  - Updated all 3 simulation modules (`sim-rest.js`, `sim-motion.js`, `sim-direction.js`) to dynamically re-render HUD status banners with pure white pill cards, deep saturated border/text accents, light-mode roadway/pavement markings, and clear orbit grid lines.
- **Honors Kinematic Displacement Practice Worksheet & Master Key (`Unit_2/honors_worksheets/`)**:
  - Developed a standalone, 2-page publication-quality worksheet targeting $x_f = x_0 + v_0 t + \frac{1}{2}at^2$ across 5 scaffolded tiers for Period 0 Honors Physics:
    1. **Tier 1 (Launch From Rest)**: Top Fuel Dragster ($a = 28.0\text{ m/s}^2$) and Maglev bullet train ($a = 1.25\text{ m/s}^2$) with dragstrip boundary decision ($x_f = 143.4\text{ m} < 305\text{ m}$).
    2. **Tier 2 (Moving + Acceleration)**: Highway passing maneuver ($v_0 = 18\text{ m/s}, a = 3.5\text{ m/s}^2$) and Boeing 737 runway takeoff roll ($1,142.4\text{ m}$) deconstructing inertial coasting ($v_0 t$) vs. acceleration bonus ($\frac{1}{2}at^2$).
    3. **Tier 3 (Deceleration & Emergency Braking)**: Highway emergency stop ($a = -6.50\text{ m/s}^2$) and carrier cable arresting trap ($a = -24.5\text{ m/s}^2, x_f = 97.4\text{ m}$), enforcing strict sign discipline where negative acceleration subtracts distance.
    4. **Tier 4 (Multi-Stage Autonomous Braking Challenge)**: Obstacle avoidance with $t_1 = 0.50\text{ s}$ perception delay ($d_1 = 12.0\text{ m}$) + emergency ABS braking to rest ($d_2 = 36.0\text{ m}$), deciding collision safety with $+14.0\text{ m}$ clearance.
    5. **Tier 5 (Geometric Area Proof under $v\text{-}t$ Curve)**: Integrating rectangular coasting area ($72.0\text{ m}$) and triangular acceleration area ($28.0\text{ m}$) to prove exact equivalence with algebraic output ($100.0\text{ m}$).
  - Accompanied by a 2-page Teacher Master Key PDF with full GUESS steps, intermediate arithmetic, and boxed solutions.
  - Automated generation script (`scripts/generate_kinematic_displacement_worksheet.js`) compiles clean, high-contrast HTML and exact 2-page Letter PDFs via Puppeteer into both `Unit_2/honors_worksheets/` and `Unit_2/worksheets/`.
  - Added new pattern `honors-kinematic-displacement-worksheet.md` to `.agents/wiki/patterns/` and indexed in `index.md`.
- **Curriculum Integration**:
  - Linked to `unit2-dashboard.html`, `resources.html`, `assets/lessons-data.js` (Days 18, 19, 21, 22, 23), and `Unit_2/outline.md`.
  - Refreshed footer deployment timestamp in `partials/footer.html`.

## 2026-09-26 — Differentiated Scoring Architecture for Conceptual Physics (Periods 1–3)

**Pattern Updated**: `classroom-gradebook-sync.md`.

**Changes**:
- **Implemented 60% Passing Base + 40% Scaled Mastery Model (`sync-classroom/sync-cli.js`, `sync-classroom/server.js`)**:
  - Added dedicated differentiated scoring engine for Periods 1, 2, and 3 (Conceptual Physics) using $\text{effectivePct} = 60 + 0.40 \times \text{rawPct}$.
  - Equitably rewards effort on lower levels and authentic lab data gathering (e.g. 15% raw Level 1 completion ➔ 66.0% [6.6/10 pts D+]; 50% raw data collection ➔ 80.0% [8.0/10 pts B solid passing/mastery grade]) while scaling smoothly to 100% (10/10 pts).
  - Preserved standard linear scoring for Periods 0 (Honors) and Periods 4–6 (Regular Physics).
  - Preserved Rule B protection for teacher manual grades.
- **Retroactive & Live Sync**:
  - Re-evaluated and updated 208 student scores across Periods 1–3 in Google Classroom, returning grades for immediate Aeries SIS gradebook sync.

## 2026-09-26 — Google Classroom Grade Sync: Studio Score Normalization & Grade Recovery

**Pattern Updated**: `classroom-gradebook-sync.md`.

**Changes**:
- **Fixed Studio Score Normalization Bug (`sync-classroom/sync-cli.js`)**:
  - Identified and removed faulty fallback heuristic `else if (numScore <= 15 && numScore > 0) { rawPct = Math.round((numScore / 10) * 100); }`.
  - In 100-point 6-mission studio apps (`Dual Graph Studio` and `Position Time Graph Studio`), completing Mission 1 awards 15 points (15%). The buggy heuristic assumed any score `<= 15` was a score out of 10, calculating 15/10 = 150% and posting an inflated grade of `15/10 pts` to Google Classroom.
  - Refactored scoring logic to only divide by `max` when `max > 0 && numScore <= max`. When `max` is undefined, `score` in studio webapps is treated directly as a percentage (15 ➔ 15% ➔ 1.5/10 pts).
- **Google Classroom Grade Recovery**:
  - Live updated and returned all 13 student submissions in Google Classroom previously inflated to `15/10 pts` back to their authentic `1.5/10 pts` score.
  - Preserved Rule B protection for all teacher manual adjustments and legitimate retakes.

## 2026-09-25 — Unit 2 Day 20: 2-Stage Stopping Distance Bell-Ringer Interactive Graph

**Pattern Updated**: `bell-ringer-config.md`, `cast-aligned-webapp-design.md`.

**Changes**:
- **Interactive Shaded Velocity-Time Graph Stimulus (`assets/lessons-data.js`)**:
  - Upgraded Day 20's CAST Challenge ("Two-Stage Stopping Distance Telemetry") from static tabular data to a dynamic, interactive shaded `v-t` graph using `CASTGraphEngine`.
  - Visualizes automated emergency braking (AEB) telemetry:
    - Phase 1 (Reaction time: $t = 0.0$ to $0.5\text{ s}$): flat horizontal constant-speed line at $+20.0\text{ m/s}$ ($a = 0$), forming a shaded rectangular area representing reaction distance ($\Delta x_1 = 10.0\text{ m}$).
    - Phase 2 (Braking deceleration: $t = 0.5$ to $4.5\text{ s}$): linear downward deceleration slope ($a = -5.0\text{ m/s}^2$) stopping at $t = 4.5\text{ s}$, forming a shaded triangular area representing braking distance ($\Delta x_2 = 40.0\text{ m}$).
    - Total shaded area under the curve equals total stopping distance ($\Delta x = 50.0\text{ m}$).
  - Connected the `"🔍 Inspect"` modal zoom trigger (`cast-expand-graph-btn`) to allow fullscreen analysis and metric inspection.
- **Teacher Publishing Safeguard (`Bell-Ringer/teacher.html`)**:
  - Ensured publishing a pre-planned CAST challenge with graph stimulus preserves rich series styling (`fill: true`, `backgroundColor`, marker styling) when packaging `timerPayload.graphData`.
- **Curriculum & Timestamp Sync**:
  - Synchronized across `assets/lessons-data.js` and `Unit_2/outline.md`.
  - Refreshed deployment timestamp in `partials/footer.html`.

## 2026-09-24 — Student Lab Data Audit & In-Class Intervention Protocol Standard

**Pattern Added**: `student-data-audit-report.md`.
**Workflow Added**: `.agent/workflows/audit-student-data.md` (`/audit-student-data`).
**Skill Added**: `.agents/skills/student-data-audit-report/SKILL.md`.

**Changes**:
- **Standardized 2-Page Lab Audit Architecture**:
  - Established persistent pattern and skill for auditing student digital telemetry from Firestore across 6–7 class sections.
  - **Page 1: Telemetry & Quality Forensics**: Header bar, 4 KPI boxes, quality distribution bar, Section 1 pacing matrix, and Section 2 Master Anomaly Directory strictly ordered by class period (P1 -> P6).
  - **Page 2: In-Class Teacher Intervention Protocol**: Dedicated printable clipboard/tablet dashboard organized into a 2-column layout (Morning Conceptual P1–P3 vs Afternoon Regular P4–P6). Each period card features explicit Problem Cited (red box), Flagged Students & IDs, Support Needed / Teacher Action with verbal coaching scripts (green box), and Pending Drafts Checklist (amber box).
- **Telemetry Pathology Catalog**:
  - Formally codified detection criteria and remediation steps for 9 established archetypes: video frame numbers vs seconds, synthetic integer placeholders, anti-validator skirting, shared quad-group typos, distance-as-time confusion, stopwatch double-tap teleportation, mid-table unit switches, and vehicle collision/stalls.
- **Print & PDF Automation**:
  - Exact Letter portrait CSS budget (`@page { size: letter portrait; margin: 0.22in 0.28in; }`) and headless Puppeteer render routine guaranteeing 2-page PDFs with zero overflow.

## 2026-09-24 — System Streamlining: Single Source of Truth & Wiki Log Archival

**Pattern Updated**: `dashboard-layout.md`.

**Changes**:
- **Curriculum Architecture**:
  - Deleted legacy duplicate stores `Unit_2/lesson.json` and `Unit_2/unit2_lessons.json` (6,600+ redundant lines removed).
  - Updated `unit2-dashboard.html` and `Bell-Ringer/teacher.html` to consume `assets/lessons-data.js` directly as the unified single source of truth across all 7 units.
  - Updated `.agents/AGENTS.md` to strictly mandate `assets/lessons-data.js` as the sole master curriculum store.
- **Wiki Log Archival**:
  - Archived 2,295 historical lines into `.agents/wiki/logs-archive-2026.md`.
  - Pruned active `logs.md` from 2,371 lines down to ~90 lines for maximum token efficiency and fast context loading.

## 2026-09-24 — Daily Update: Unit 2 Day 20 Stopping Distance Synthesis & CAST Engine Polish

**Pattern Updated**: `cast-aligned-webapp-design.md`, `dashboard-layout.md`.

**Changes**:
- **Curriculum Harmonization (`assets/lessons-data.js`, `Unit_2/unit2_lessons.json`, `Unit_2/lesson.json`, `Unit_2/outline.md`)**:
  - Aligned Day 20 (Kinematic Acceleration Synthesis: 2-Stage Stopping Distance Performance Challenge) for Friday (2026-09-25) across all 4 central stores with 100% key parity and dual NGSS alignment (`HS-PS2-1`, `HS-ETS1-2`).
  - Refined Part 2 calculation prompt to preserve authentic pedagogical friction by removing inline calculation leaks from the prompt text while preserving formula references in hints.
  - Audited all 139 lessons confirming 100% explicit NGSS standards tagging and 0 LaTeX syntax.
- **CAST Engine Enhancement (`assets/js/cast-item-engine.js`)**:
  - Implemented `formatSafeText()` to safely render inline HTML formatting (`<sub>`, `<sup>`, `<b>`, `<strong>`, `<i>`, `<em>`, `<code>`) across phenomenon narratives, prompts, data table captions, headers, cells, and formula hints while safely escaping untrusted markup.
  - Extended `cleanPromptText()` regex to match subscripted delta variables (e.g. `Δx₂`).
  - Bumped script cache busters in `Bell-Ringer/index.html` (`v=2.7`) and `unit2-dashboard.html` (`v=20260924b`).
- **Site Deployment**:
  - Refreshed site footer deployment timestamp via `node scripts/update-timestamp.js`.

## 2026-09-24 — The Gradest: Manual Grade Entry for Webcam Scanner

**Pattern Added**: `the-gradest-bubble-scanner.md`.
**Pattern Updated**: `classroom-gradebook-sync.md`.

**Changes**:
- **Webcam Scanner Manual Grade Entry Modal (`index.html`, `style.css`, `app.js`)**:
  - Implemented manual grade entry on the webcam bubble scanner page (`tab-scan`) for students who completed their tests on paper without bubbling the answer sheet.
  - Added primary access points directly on the Webcam Scanner feed controls (`btn-manual-entry-scan`), the Scanner Output header (`btn-quick-manual-output`), the empty-state scanner card (`btn-scanner-empty-manual`), and the Grades Directory (`btn-grades-manual-entry`).
  - Added fast roster dropdown picker with live graded/ungraded tracking status (e.g. `✓ Graded: 92/100 (92%)` vs `[Not yet graded]`), auto-complete student name search on Student ID keystroke, and existing score overwrite warning.
  - Added live percentage readout with color thresholds, quick score percentage preset chips (`100%`, `90%`, `80%`, `70%`, `50%`, `0% Missing`), and a rapid batching workflow via `"Save & Add Another"`.
  - Persists directly into `state.grades` with status `"Manually Entered"` (styled with `.badge-manual`), renders into recent scans session log, and syncs immediately to local storage and Cloud Firestore collection `gradest_assignments`.
- **Repository Synchronization**:
  - Fixed unclosed `#dialog-edit-grade` backdrop container tag.
  - Committed and pushed changes to `https://github.com/rrmudry/The_Gradest.git` `main` branch and synchronized local clone in `admin/The_Gradest/`.
  - Refreshed site footer deployment timestamp via `node scripts/update-timestamp.js`.

## 2026-09-23 — Differentiated Curriculum: P031 Reaction Time Lab (Period 0) & Pull-Back Toy Lab (Periods 1–6)

**Pattern Updated**: `dashboard-layout.md`, `cast-aligned-webapp-design.md`.

**Changes**:
- **Day 18 Progress Documentation**:
  - Recorded section pacing divergence: Period 0 (Honors Physics) completed the full hands-on Pull-Back Toy Motion Lab and calculation verification.
  - Periods 1–6 utilized the instructional block to finalize the Kinematic Velocity Calculator (Day 17) and Acceleration Rate & Sign Studio (Day 16).
- **Day 19 Differentiated Hands-On Labs**:
  - Period 0 (Honors Physics): Runs the paper-and-ruler hands-on investigation `P031 Reaction Time Lab` (measuring human neural reaction times via free-fall metric ruler drops $t = \sqrt{2d/g}$, comparing visual vs. auditory stimulus, cell-phone distractions, and computing highway reaction distances).
  - Linked official OneDrive handout: `https://orangeusdorg-my.sharepoint.com/:w:/g/personal/rmudry_orangeusd_org/IQC56lu4HK0nRKxL2XhMmeZXAREUmHZaWstYUWZfSSPZ9N8?e=cQ1qok`.
  - Periods 1–6: Conduct the hands-on Pull-Back Toy Motion Lab with metric track calibration, slow-motion video telemetry, and x vs. t plotting.
  - Updated all 4 central curriculum files (`assets/lessons-data.js`, `Unit_2/unit2_lessons.json`, `Unit_2/lesson.json`, `Unit_2/outline.md`) with dual NGSS standards (`HS-PS2-1`, `HS-PS2-2`), explicit assignments, and zero LaTeX formatting.

## 2026-09-23 — Graphing Speed Story: Google Classroom Deployment & Grade Sync

**Pattern Updated**: `classroom-gradebook-sync.md`, `assignment-registry.md`.

**Changes**:
- **Classroom Deployment (`sync-classroom/post-graphing-speed-story-assignment.js`)**:
  - Created "Graphing Speed Story" (10 pts) coursework across all 7 class periods (Period 0 to Period 6) placed under "Unit 2: Motion".
  - Attached both official student materials: Worksheet PDF (`Unit_2/worksheets/Graphing_Speed_Story.pdf`) and Student Exemplar Guide (`assets/images/graphing_speed_story_exemplar.jpg`).
  - Registered `assignment_registry/Graphing_Speed_Story` and updated `gradest_assignments/Graphing Speed Story`.
  - Mirrored all 66 student webcam-graded scores into individual documents in `student_results/Graphing_Speed_Story/students/{studentId}` with correct period metadata from `roster`.
- **Grade Sync & Return**:
  - Ran headless sync pushing and returning all 66 student grades (100% success rate: 65 at 10/10, 1 at 9/10) to Google Classroom ready for Aeries import.

## 2026-09-23 — Daily Update: Unit 2 Day 18 & 19 Curriculum Harmonization & Deployment

**Pattern Updated**: `cast-aligned-webapp-design.md`, `dashboard-layout.md`.

**Changes**:
- **Curriculum Synchronization (`Unit_2/lesson.json`, `Unit_2/unit2_lessons.json`, `Unit_2/outline.md`, `assets/lessons-data.js`)**:
  - Harmonized Day 18 (Graphing Pull-Back Toy Motion Lab: Uniform Acceleration from Rest) across all four curriculum stores with dual NGSS alignment (`HS-PS2-1`, `HS-PS2-2`), lab setup video walkthrough links, and interactive companion webapp links.
  - Verified Day 19 (Calculating Distance for Accelerated Motion: Geometric Area under v-t) standards (`HS-PS2-1`), 3-step CAST Challenge Bell-Ringer, and Dual-Graph Motion Studio links.
  - Performed site-wide NGSS standards audit confirming 100% of all 139 lessons have explicit `standards: [...]` arrays and 0 LaTeX syntax errors.
- **Site Deployment**:
  - Refreshed site footer deployment timestamp via `node scripts/update-timestamp.js`.

- 2026-10-15: physics_speed_calculator/dist/index.html - replaced unpkg Lucide with assets/vendor/lucide.min.js (+jsdelivr fallback), guarded all lucide.createIcons() calls. Audit still flags ~40 other unpkg/Babel pages.

- **2026-10-16**: firebase-auth-gotchas: added 'Admin/Teacher Testing Hides Rule Failures' section + live student-token rules check (sync-classroom/student-rules-check.js, Step 6 of npm run verify).
- **2026-10-16**: Added Firestore Student-Permission Law to AGENTS.md; scripts/audit-firestore-rules-coverage.js + .githooks/pre-commit; deploy-assignment.js now blocks on live student-token rules test.

- 2026-10-22: THE_PROCTOR Lucide fix. Removed unpkg (how_it_works) and the trailing jsdelivr lucide@latest tag (BETA/TEMPLATE). Load only ../../assets/vendor/lucide.min.js. Lesson: a CDN fallback placed AFTER the local copy can stall or override the working local build on filtered networks, so use the local copy only.

- **2026-10-27**: `Unit_2/horizontal_projectile_workbench` (Projectile Target Arena): Fixed Lab 2 flex-shrink bug where clicking "Show a hint" crushed the data table (`.table-wrap`) down to 4px and covered active data entry inputs on Chromebook viewports. Added `.task-card > * { flex-shrink: 0; }` and `.table-wrap { flex-shrink: 0; }`, and repositioned `${hintsHTML(t, s)}` directly below the task prompt so hints and data inputs remain contiguous and fully visible without requiring zooming out. Documented pitfall in `mobile-responsive.md`.
- **2026-10-27**: Created `admin/projectile_target_arena_monitor.html` (Projectile Target Arena Top 10 Hard Workers Monitor). Features period filter (All, P0–P6), live Firestore `onSnapshot` streaming, Top 3 podium, Ranks 4–10 leaderboard, full class roster directory, high-contrast Light/Dark mode (WCAG AAA), and projector mode font scaling. Added 100m sprint track view with dynamic distance scale (0m–100m), milestone ticks, checkered finish line, real-time animated runners, and 3-way view switcher (Track, Cards, Split). Linked in `admin/index.html` and `Unit_2/horizontal_projectile_workbench/index.html`.
- **2026-11-01**: Created `Unit_2/vector_decomposition_studio` (Vector Decomposition Studio, Day 46, `unit2_day46_vector_decomposition_studio`). Grid reading, measure/table/graph lab, sin and cos discovered as fractions from the student's own table, guided calculations, Practice Gym streak, Honors part (P0), retakeable Mastery Check (best counts). Teacher view: `admin/vector_decomposition_monitor.html` (`?demo` shows sample data). Tests: `tests/vectorDecomposition.test.js`.
- **2026-11-01**: Vector Decomposition Studio: calculation answers now come only from the Desmos calculator (`parseCalc`, `readCalculator`, `checkWork` in `js/engine.js`), credit is earned step by step, and students can download a PDF certificate (`js/certificate.js`, jsPDF vendored at `assets/vendor/jspdf.umd.min.js`).
- **2026-11-03**: Updated `assets/lessons-data.js` and `unit2-dashboard.html` for Projectile Range Studio (`unit2_day47_projectile_range_studio`) and student-free day consolidation:
  - Preserved Day 47 (Nov 3) as student-free day / staff development with Projectile Range Studio coursework.
  - Consolidated Projectile Range Studio into Day 48 (Nov 4 Block: P0, P2, P4, P6) and Day 49 (Nov 5 Block: P0, P1, P3, P5) links, assignments, and resources.
  - Added primary action launch buttons and `Kinematics_Matrix` cards for `Projectile Range Studio` and `Vector Decomposition Studio` on `unit2-dashboard.html`.
  - Linked `vector_decomposition_monitor.html` in `admin/index.html` alongside `projectile_range_monitor.html`.
  - Refreshed site footer timestamp (`node scripts/update-timestamp.js`).

## 2026-11-04 — Classroom Chess Arena (Google Login + Firestore Matchmaking)
- Added patterns/classroom-chess-arena.md: Documents the Classroom Chess Arena (chess/), chess_players & chess_matches Firestore security rules (Section 13), atomic Quick Match auto-pairing, direct classmate challenges, teacher batch-pairing, and flat algebraic move replay.

- **2026-11-04**: Corrected Day 48/49 schedule (regular 7-period days, no block schedule):
  - Day 48 (Wednesday, Nov 4): Set strictly as **Projectile Range Studio** (`title: "Projectile Range Studio"`, `unit2_day47_projectile_range_studio`).
  - Day 49 (Thursday, Nov 5): Restored to **Complementary Launch Angles & Range Maximization Studio**.
  - Day 47 (Tuesday, Nov 3): Removed all references to block scheduling from summaries and holiday notices.

- **2026-11-04**: Added patterns/monkey-hunter-studio.md for the new Monkey Hunter Studio (`Unit_2/monkey_hunter_studio/`, hanging-balls meter stick, three-class hunts) and its teacher monitor. Listed it as a reference app in student-app-standards.md.

- **2026-11-04**: Posted Monkey Hunter Studio to Classroom (`unit2_monkey_hunter_studio`, 10 pts, due Nov 5 at 6:00 PM) and added it to Day 49 in `assets/lessons-data.js`.

## 2026-11-05 — 3D 100m Dash Class Progress & Champions Arena
- Created dmin/sprint_progress_3d.html and linked from dmin/monkey_hunter_monitor.html, dmin/projectile_range_monitor.html, dmin/vector_decomposition_monitor.html, and dmin/index.html.

- **2026-11-05**: Disabled right-click context menu on Monkey Hunter Studio (`Unit_2/monkey_hunter_studio/index.html` and `Unit_2/monkey_hunter_studio/js/app.js`).
- **2026-11-05**: Fixed GitHub Pages CDN 404 race condition on `Unit_2/monkey_hunter_studio/` (`engine.js`, `text.js`, `auth.js`, `standards-data.js`). Root cause: `.github/workflows/deploy.yml` and GitHub's built-in `pages-build-deployment` were both triggered on every push to `main` and raced to overwrite the `github-pages` artifact within 1–2 seconds of each other, causing Fastly CDN to cache `404 Not Found` for sub-resources requested during the swap window. Disabled `push` trigger in `.github/workflows/deploy.yml`, added `.nojekyll`, and inlined all studio CSS/JS (`text.js`, `engine.js`, `physics.js`, `scene.js`, `lesson.js`, `certificate.js`, `app.js`, `auth.js`, plus `HS-PS2-1` NGSS data) directly into `Unit_2/monkey_hunter_studio/index.html`, `Unit_2/projectile_range_studio/index.html`, `Unit_2/vector_decomposition_studio/index.html`, and `admin/monkey_hunter_monitor.html`.
- **2026-11-08**: Posted the Centripetal Acceleration Workshop (`unit2_day51_centripetal_workshop`) to Classroom in all 7 periods, due Mon 11/9 at 6:00 PM PST. `npm run verify` passed every check, including the live student-permission test. Then linked it on Day 51 in `assets/lessons-data.js` (link + assignment card; the handout card stays).

## 2026-11-09 — Saved Design Review: Closing Guessing Loopholes in Studio Apps (For Home Computer)
**Patterns Updated**: `centripetal-acceleration-workshop.md`, `student-app-standards.md`.

**Summary of 3 Loopholes & Proposed Fixes to Review at Home**:
1. **Remove Follow-Through Credit on `newac` When `factor` Is Wrong (`Unit_2/centripetal_workshop/js/physics.js`)**:
   - In Conceptual, `newac` currently uses follow-through grading (`sc.a1 * own(ans, 'factor', sc.factor)`), so guessing the wrong factor (`2`, `4`, or `9`) on Step 1 still awards full credit on Step 2 if the student multiplies `old a_c` by their wrong factor (yielding 5/6 = 83% on the Mastery Check despite missing the pattern).
2. **Mandatory Read-the-Explanation Cooldown on Wrong Answers (`js/app.js`)**:
   - In Parts 1–4, `Try new numbers ▶` is active immediately (0s delay) after a wrong answer, allowing rapid-fire guessing on 3- and 4-option multiple-choice questions. Adding a 6–8s countdown (`Read why first (6s)…`) makes reading faster than guessing.
3. **Require 2 Correct in a Row After a Multiple-Choice Miss (`js/app.js`)**:
   - Requiring 2 fresh questions right in a row after missing a multiple-choice step prevents a 1-in-3 lucky click from advancing.

## 2026-11-09 — Standards: investigations and guess-proof answers
- Added to `patterns/student-app-standards.md` after the teacher's review of the recent studios: a new "Investigate first: measure, record, graph" section (set a variable, read an instrument, record in a table, graph own points, answer from the graph, predict an untested case); teaching pages end with a task instead of a bare Next; predict → measure → explain; a missed choice question needs 2 right in a row and the explanation stays up before a retry; no follow-through credit for a wrong main idea; answers are actions and depend on the student's own data; a handwritten closing question; Mastery Check uses new situations with a review before retakes; save time per page and tries per question for the monitor.
- Mirrored in the Definition of Done (`.agent/workflows/create-student-webapp.md`), which now also links `student-task-engagement.md` and `cast-aligned-webapp-design.md`.
- Not applied to any existing app yet. First planned use: Day 52 (Centripetal Force). The Centripetal Workshop's three loophole fixes in `centripetal-acceleration-workshop.md` are still open.


## 2026-11-17 — Student Grade Booster & Thanksgiving Make-Up Planner (`grade-booster.html`)
- Built `grade-booster.html` + `assets/grade-booster.js` and linked in `partials/header.html` (`Grade Booster 🚀`).
- Uses student Google OAuth (`classroom.courses.readonly` + `classroom.coursework.me.readonly`) to pull live Google Classroom courses, published coursework, and student submissions, sorted by highest potential point gain.
- Cross-references `assignment_registry`, `student_results`, and `physics_labs` in Firestore so interactive `rrmudry.github.io` labs show direct launch links and "Saved in App — awaiting Classroom sync" indicators, with a graceful Firestore fallback if Classroom scopes are unavailable.
- Added read-only student rule for `assignment_registry` (`allow read: if isSchoolUser();`) in `firestore.rules` and deployed to `site-6e500`.

## 2026-11-17 — Ramp Work Lab (Unit 3 Day 3)
- Added `ramp-work/index.html`, an ungraded companion to `pulley-work/`. It reuses the pulley lab's tap-P effort model (35 N per tap per second, same smoothing) so both sims feel the same. Smooth ramp only: no friction and no force components.
- The spring scale shows the rope force during a steady crawl, and a red Max pointer keeps the reading after the trip so students can read it calmly. Two ranges (0–100 N, 0–500 N) with an over-range warning.
- Animated, so checked with puppeteer (see the WebGL/animation note): 20 kg, 1.0 m straight up reads 200 N at about 6.7 taps/s; a 4 m ramp reads 50 N at 3 taps/s; 2 taps/s cannot move 100 N.

## 2026-11-17 — Force–Distance Trade-Off Lab (`Unit_3/tradeoff_lab/`)
- New graded studio combining pulleys and ramps (assignment `unit3_day3_tradeoff_lab`), built on the Day 2 work studio framework, with `admin/tradeoff_lab_monitor.html` and an entry in `admin/sprint_progress_3d.html`. Added `patterns/tradeoff-lab.md`.
- Pattern: measure tap rate from the gaps between taps, not by counting taps in a window, so light loads can be held still. Latch after 1.5 s in a hold zone for a clean spring-scale reading.
- Not yet posted or verified; not yet linked in `assets/lessons-data.js`.

## 2026-11-18 — Pulleys and Ramps Lab rebuilt in pulley-work's style
- The teacher rejected the first, wizard-style version: they had asked to copy pulley-work. Rebuilt `Unit_3/tradeoff_lab/` as one page of numbered cards with sliders, few words, predictions only after data, and Firestore saving. The monitor now follows the new fields. Rewrote `patterns/tradeoff-lab.md` with the direction: children's-book visual load, not kindergarten rigor.

## 2026-11-18 — Pulleys and Ramps Lab posted
- Scheduled in all 7 periods (due 11/18 6 PM), `npm run verify` green, then linked on Unit 3 Day 3 (lessons-data, outline, dashboard). Noted in `patterns/tradeoff-lab.md`.

## 2026-11-18 — Work & Simple Machines Practice Studio (`Unit_3/machines_practice/`)
- Transitioned Unit 3 Day 4 (`P304` worksheet) into a scaffolded interactive GUESS-method webapp (`assignment_id: unit3_day4_machines_practice`) with companion teacher monitor (`admin/machines_practice_monitor.html`) and `admin/sprint_progress_3d.html` integration.
- Bridges Level 6 → Level 10 by introducing zero-arithmetic GUESS sorting setups (`G`/`U`/`E`), giving Work Needed `W` directly on early ramp problems instead of jumping straight to `m × g × h`, splitting multi-part problems into 2–3 checked boxes, and differentiating across Conceptual (P1–3), CP (P4–6), and Honors (P0).
- Added symbol decoder pills (`.sym-key`), plain-English `.teach-box` anchors, highlighted `W`/`MA` formula triangles (`cover` circled), proportional friction split bars (`W_in = W_out + W_f`), Stage A/B GUESS hints, and choice-specific `explainWrongEq` diagnostics after teacher review of Step 5 (`setup_ma`). Tightened `html.short` CSS so `1366 × 650` stays clear of Desmos.
- Moved `📥 Use calculator answer` into `.calc-head` globally, increased `--calc-height` (`22.5rem`–`36rem`, `20.6rem` on short screens), switched Desmos to default medium font + `resize()`, giving `148 px` (`1366×768`) and `86 px` (`1366×650`) of unclipped expression screen.
- Added `.agents/wiki/patterns/machines-practice-studio.md` and `tests/machinesPractice.test.js`. Not yet deployed to Google Classroom or linked in `assets/lessons-data.js` (pending teacher review & due date confirmation).


## 2026-11-18 — Work & Simple Machines Practice posted
- `unit3_day4_machines_practice` scheduled in all 7 periods for Thu 11/19 at each period's start (P0 8:30 … P6 2:45), due 6 PM. `npm run verify` green, then linked first on Unit 3 Day 4 in `assets/lessons-data.js` and `Unit_3/outline.md`.

## 2026-11-19 — Thanksgobbling game
- New seasonal 3D game `thanksgobbling/`: the Gravy Boat circles an autumn town while students splat turkeys with cranberries, sweet potatoes and pumpkin pie (g = 10 m/s², real launch ballistics). Linked first on `games.html`. Checked with puppeteer play-throughs (desktop and phone landscape).

## 2026-11-30 — Rubber Band Stretch Lab (`Unit_3/hookes_law_lab/`)
- Created Unit 3 Day 7 hands-on data-gathering & analysis webapp (`unit3_day7_hookes_law_lab`) tailored for Size #18 rubber bands, cm rulers, and `0–5 N` / `0–10 N` / `0–20 N` spring scales, modeled on `work_studio` and `pe_studio`.
- Built companion teacher monitor (`admin/hookes_law_lab_monitor.html`), added `unit3_day7_hookes_law_lab` to `admin/sprint_progress_3d.html`, updated Unit 3 Day 7 in `assets/lessons-data.js` and `Unit_3/outline.md`, and added `patterns/hookes-law-lab.md`.
- Switched `Unit_3/hookes_law_lab/` from pull-to-stretch to pull-to-safe-force (`0.5–2.5 N` for 1 band, `1.0–3.0 N` for 2 bands, `3.0 N` for 3-band test) and measure stretch on the ruler, preventing snapped Size #18 bands while preserving 3-tier differentiation and `F` (y) vs. `x` (x) graphing.

### 2026-12-02 — Jumpeez Lab Package & Graph-First Bell-Ringer Policy
- **Updated `.agents/wiki/patterns/bell-ringer-config.md`**: Added the **Graph-First & Data-Analysis Bell-Ringer Standard** (standing policy requiring clean `640×420` high-contrast SVG graphs/data tables + quantitative data-interpretation questions on Week 3 and all future Bell-Ringers).
- **Created 5 Week 3 Bell-Ringer SVG Graphs** (`assets/images/u3_d11_ke_vs_speed_bellringer.svg` through `u3_d15_ideal_vs_actual_pe_bellringer.svg`).
- **Built `Unit_3/jumpeez_lab/`** (`unit3_day14_jumpeez_lab`), **`admin/jumpeez_lab_monitor.html`**, **`Unit_3/worksheets/Jumpeez_Energy_Lab_Sheet.pdf`**, and **`tests/jumpeezLab.test.js`** (6/6 passing) for Unit 3 Day 14 (Thu, Dec 10).

## 2026-12-07 — Roller Coaster Conservation of Energy 3D Lab (`Unit_3/coaster_energy_studio/`)
- Created Unit 3 Day 12 3D Three.js roller coaster lab (`unit3_day12_coaster_energy_studio`) replacing the unavailable Photogate Lab to bridge `KE Crash Lab` (Day 11) into the observed `Jumpeez Pop-Up Energy Challenge` (Day 14).
- Features dynamic dual-rail tubular 3D tracks, truss towers, A/B/C/D glowing station rings, 2-car train with rider POV/park/side cameras, WebGL 2D fallback, live SVG Energy Bar HUD (`PE<sub>g</sub>`, `KE`, `E<sub>thermal</sub>`, `E<sub>total</sub>`), 4-station Energy Ledger, friction stall/rollback physics, empty vs. 2× mass drops, 5-question Mastery Check, PDF certificate, and `admin/coaster_energy_monitor.html`.
- Inlined `window.NGSS_STANDARDS_DATA` directly in `js/ngss-data.js` to avoid double-injecting `ngss-explorer/standards-data.js` (`const NGSS_STANDARDS_DATA` syntax collision).
- Updated Unit 3 Day 12 (`2026-12-08`) in `assets/lessons-data.js`, added `patterns/coaster-energy-studio.md`, and verified `tests/coasterEnergyStudio.test.js` (5/5 passing) + headless Chrome across all 3 tiers.

## 2026-12-07 — Roller Coaster Lab UX, Visual Algebra & 3D Alignment Patterns
**Patterns Updated**: `student-app-standards.md`, `coaster-energy-studio.md`.
**Files Updated**: `Unit_3/coaster_energy_studio/{css/style.css,js/text.js,js/scene3d.js,js/scene.js,js/app-parts.js,js/questions.js,index.html}`, `.agents/wiki/patterns/{student-app-standards.md,coaster-energy-studio.md}`.
**Notes**:
- Updated `student-app-standards.md` with durable standards learned during teacher review: pure HTML/CSS stacked fractions (`.frac`) under stretched SVG radical bars (`.rad`) with zero LaTeX, multi-row visual cancellation derivations (`.deriv` + red diagonal `.cancel` slashes) instead of single-line compressed algebra, parallel outcome wording (no Yes/No prefixes on "What will happen?" prompts), and keeping empty vs. loaded vehicles the same physical size while adding visible 3D riders/weights.
- Updated `coaster-energy-studio.md` with `scene3d.js` Three.js patterns: switching `getPointAt()`/`getTangentAt()` to `getPoint()`/`getTangent()` + `findTrailingU()` binary search so Valley `B` (`h = 0 m`) and coupler spacing stay exact, guarding `ResizeObserver` `setSize()` with `lastW`/`lastH` tracking + `resize(false)` in `draw()` + `requestAnimationFrame` on `init()` to prevent blank initial canvases, and merging `friction`/`loaded`/`rolling` via `makeState()`.

## 2026-12-07 — Coaster Forge 3D Sandbox Game (`coaster-maker/`)
**Patterns Added**: `coaster-maker.md`.
**Files Added**: `coaster-maker/index.html`, `coaster-maker/css/style.css`, `coaster-maker/js/{track,physics,audio,scene3d,app}.js`, `tests/coasterMaker.test.js`.
**Files Updated**: `games.html`, `.agents/wiki/index.md`.
**Notes**:
- Built **Coaster Forge 3D** (`coaster-maker/`), a standalone 3D theme-park roller coaster builder game linked on `games.html` (no grading/Firestore writes, `g = 10 m/s²`, zero `unpkg.com`, zero LaTeX).
- Features 9 snapping 3D track pieces (Chain Lift, Steep Drop, Airtime Hill, clothoid/teardrop Vertical Loop, 90° Banked Left/Right Turns, LSM Boost, Magnetic Brake Run, Straight), 4 presets (including `Fix This Staller!`), 1–4 coupled cars with cheering 3D riders, Day/Sunset/Night sky switcher, background spinning Ferris wheel, Orbit/Rider POV/Chase/Side cameras, procedural Web Audio SFX, 4 Engineering Challenges, Thrill Score (0–100) dialog, and shareable `CF1_` track codes.
- Verified with `tests/coasterMaker.test.js` (4/4 passing), `audit-firestore-rules-coverage.js`, `audit-web-filter-cdn.js`, and headless Chrome at both `1366×768` and `375×812` mobile (`0` console errors, `0` horizontal overflow).

- **2026-12-14**: Built **Santa's Workshop v1.1 (Midnight Drop #1)** — added daily rotating maps (5 handcrafted winter layouts & lighting themes auto-selected by day-of-week + `?map=` preview), rebalanced Tier 2/3 upgrade costs & tapered Endless kill gold, added Endless Overclock ranks (`+1` to `+8` on maxed Tier-3 towers), Santa's Sleigh Strike (`Q` active AoE + stun), `3×` speed toggle, and global Arcade Top-10 Leaderboard (`santas_workshop_leaderboard` via Anonymous Auth + dual client/Firestore-rules 3-letter profanity/slur filter). Deployed `firestore.rules`.
- **2026-12-14**: Restored `Santas_Workshop/` on `main` to `v1.0` (classic map without v1.1 airstrikes/overclock) and fixed a `NaN` Candy Gold / pre-game score leak on `santas-workshop-midnight` (`v1.1`) caused by attract-mode enemies passing `{ gold: 0 }` instead of `{ reward: 0 }` and `onEnemyKilled()` mutating live player state during attract mode.

- **2026-12-14**: Upgraded `coaster-maker/` (Coaster Forge 3D) from Free-Build Sandbox to a 6-Contract Engineering Design Campaign (`900 pts / 18 ★`) with 4 new track pieces (`liftSm`, `dropSm`, `hillTall`, `trim`), Brake Run derailment detection, Trim Brake thermal energy accounting, Firebase Auth + Firestore grading (`coaster_forge_3d`), and schema-validated `coaster_forge_leaderboard` security rules. Updated `patterns/coaster-maker.md`.

- **2026-12-15** — Added `stuffy-raffle/melrose-widget.html` Classroomscreen live ticket counter widget for Melrose (`stuffy-18`) streaming anonymous `stuffy_raffle_tallies` with zero PII, compact embed mode, high-contrast Light/Dark themes, and projector scaling. Updated `patterns/stuffy-raffle.md`.

- **2026-12-16**: Built **Santa's Workshop v1.3 (Midnight Drop #3)**: Hot Cocoa Cannon (tower #6, melts frozen foes), The Nutcrawler elf war-jeep call-in (`E`), 8% Candy Bank interest, new Thursday map *Peppermint Crossroads* (self-crossing road), call-ins panel, frame-rate-independent burn damage, and a 1080p60 trailer with synced game audio (`trailer/generate-trailer-v1.3.mjs`). Added `patterns/santas-workshop.md`.

- **2026-12-22**: Rebuilt `rocket-cart-lab/` as a cel-shaded 3D impulse and momentum lab in the style of Swords vs. Dragons, with an exact frictionless model (5 N per engine) and separate versions for periods 1-3, 4-6 and 0. In testing and not assigned: sign-in, Firestore, Classroom grading, Mastery Check and certificate wait for Ryan's trial. Added `patterns/rocket-cart-lab.md` and `tests/rocketCartLab.test.js`.

- **2026-12-22**: Built `castle-crash-lab/`, a crash force companion to the Rocket Cart Lab, for the class and public sites from one source. In testing and not assigned. Added `patterns/castle-crash-lab.md` and `tests/castleCrashLab.test.js`.

- **2026-12-22**: `swords-vs-dragons/stage.js`: replaced the giant dragon's legs with the jointed legs from `rocket-cart-lab/js/scene.js` (`taper()`, `leg()`). The two files keep separate copies, so change both.

## 2026-12-22 — Unit 4 Momentum Apps Tagged for Redevelopment
- Tagged three legacy Unit 4 static apps for redevelopment with the current design system (high-contrast Light Mode, Projector Mode, 3-tier differentiation) and Firestore integration (Auth, email-prefix rules, `student_results` sync, live student-token verification):
  - `conservation-of-momentum/` (Conservation of Momentum Simulator)
  - `physics-momentum-lab-report/` (1D Momentum Lab Report Webapp)
  - `physics-2d-momentum-lab/` & `physics-2d-momentum-lab-source/` (2D Momentum Lab Report Webapp)
- Tracking note created at `2026-2027_Planning/notes/unit4-momentum-redevelopment.md` and linked in `2026-2027_Planning/index.md`.

- **2026-12-30**: Rebuilt `unit4-dashboard.html` on the `unit3-dashboard.html` architecture with High-Contrast Light Mode + `<meta name="color-scheme">` FOUC-prevention script, Projector Mode root font scaling (16/20/25px), sticky 5-tab zero-scroll navigation, live Same-Impulse preview canvas, interactive 1D Collision & Impulse sandbox (`Elastic`, `Inelastic`, `Explosion`), stacked-fraction Formula Matrix with Desmos drawer, categorized modal link tiers, native `<dialog closedby="any">` modals with light-dismiss fallback, and automatic stripping of stale 2026 `SUB PRESENT` badges. Updated `patterns/dashboard-layout.md`.

- **2026-12-30**: Updated Unit 4 in `assets/lessons-data.js` and `unit4-dashboard.html` to the 23-day OHS 2027 calendar (`2027-01-11` to `2027-02-11`, MLK Day Jan 18, Modified Days Jan 25 & Feb 8, Presidents' Day Feb 12–15). Wired Google Sign-In, `assets/device-id.js`, Firestore persistence (`student_results/unit4_day3_rocket_cart_lab/students/{id}` and `student_results/unit4_day4_castle_crash_lab/students/{id}`), tiered 5-question Mastery Checks, 10-pt scoring (6 guided + 4 quiz), and vendored jsPDF certificates (`MUD-RC` / `MUD-CC`) into `rocket-cart-lab/` and `castle-crash-lab/`. Rebuilt both class and `physicshero` public builds with zero leaks. Updated `patterns/rocket-cart-lab.md` and `patterns/castle-crash-lab.md`.

- **2026-12-30**: Added reusable neural-voice narration generator (`scripts/generate-lab-voice.py` via `uvx edge-tts`, voices `en-US-AndrewNeural` default and `en-US-AvaNeural`) and `js/voice.js` lazy MP3 playback with `Voice: Andrew / Ava / Off` top-bar selector, autoplay unlock, step auto-play, and `🔊 Replay` fallback into `rocket-cart-lab/` (`22 × 2` clips, `2.2 MB`) and `castle-crash-lab/` (`22 × 2` clips, `2.0 MB`). Rebuilt class and `physicshero` public pages and synced `audio/voice/`.

- **2027-01-01**: Added native Mexican Spanish neural voice support (`es-MX-JorgeNeural` and `es-MX-DaliaNeural`) with Chrome Translate auto-switching and third-language `speechSynthesis` fallback across all four Edge TTS labs (`rocket-cart-lab/`, `castle-crash-lab/`, `truck-stop-lab/`, `filamech-distance-lab/`). Upgraded `scripts/generate-lab-voice.py` (`--lang`, EN/ES key parity check, retry/backoff), added `audio/voice-scripts.es.json` for each lab, updated `voice.js` (`MutationObserver` on `lang`/`class`, `onChange`, `isThirdLang`), added `translate="no"` voice options in `src.html` + `app.js`, rebuilt all four `index.html` files, and noted the standard in `patterns/student-app-standards.md`.
- **2027-01-01**: Extended all four Edge TTS labs (`rocket-cart-lab/`, `castle-crash-lab/`, `truck-stop-lab/`, `filamech-distance-lab/`) with native Farsi/Persian neural voices (`fa-IR-FaridNeural` and `fa-IR-DilaraNeural`). Added `audio/voice-scripts.fa.json` in each lab, generalized `scripts/generate-lab-voice.py` (`--lang fa`, multi-manifest key parity) and `voice.js` (multi-hop `en`/`es`/`fa` Chrome Translate auto-switching), added `Farid (FA)` / `Dilara (FA)` `<option translate="no">` entries, rebuilt all four `index.html` files, and updated `patterns/student-app-standards.md`.
