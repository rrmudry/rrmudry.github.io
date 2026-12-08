# Workspace Rules & Guidelines

## 📖 Wiki-First Development (Persistent Knowledge)
Before creating or modifying any page, dashboard, webapp, game, or simulation:
1. **Read** `.agents/wiki/index.md` to identify relevant pattern pages for your task.
2. **Read** the relevant pattern pages (in `.agents/wiki/patterns/`) for known pitfalls, working approaches, and established code patterns.
3. **After completing** the task, update or create wiki pattern pages with any new insights discovered during development (new pitfalls, successful patterns, architecture decisions).
4. **Append** a brief dated entry to `.agents/wiki/logs.md` documenting what patterns were added or changed.

This ensures knowledge compounds across sessions rather than being lost when a conversation ends.

## 🧑‍🏫 Teaching Standards & Definition of Done
Before creating or changing any student-facing app, worksheet or lesson, read `.agents/wiki/patterns/student-app-standards.md` (g = 10, notation, lesson flow, investigations built on measuring, data tables and graphs, guess-proof answers, differentiation by period, saving and grades). Before calling a new studio ready, go through the "Definition of Done" in `.agent/workflows/create-student-webapp.md`. This repo is public, so keep these documents about how we teach, never about individual students or how records get flagged.

## 📚 Standard Practice: Automatic & Daily NGSS Standards Alignment
Whenever creating, modifying, or updating unit dashboards, lesson plans, daily activities, assignments, or student webapps across `rrmudry.github.io`:

1. **Daily Lesson Standards Tagging (Mandatory)**:
   - `assets/lessons-data.js` is the **single source of truth** for all curriculum data across all units. Every daily lesson entry MUST include an explicit `standards` array (e.g. `standards: ["HS-PS2-5", "HS-PS3-5"]`). Never create or maintain duplicate per-unit JSON files.
   - Daily lesson cards on dashboards must render standard pill badges (`<span data-ngss-code="HS-PS2-5">HS-PS2-5</span>`).

2. **Declarative HTML Standards Alignment**:
   - Unit overview sections and modal drawers MUST include container elements with `data-ngss` attributes (e.g. `<div data-ngss="HS-PS2-1,HS-PS2-2"></div>`) or `data-ngss-is` attributes (e.g. `<div data-ngss-is="IS1"></div>`).

3. **Automatic Script Execution**:
   - Because `assets/partials.js` automatically loads `assets/ngss-helper.js` on every page, calling `NGSSHelper.autoInit()` scans the DOM and converts standard tags into interactive, click-to-open popover modals containing full 3D components (SEPs, DCIs, CCCs) and clarification boundaries.

## 🚫 No LaTeX Math Notation (Strict Policy)
Never use LaTeX syntax (e.g. `$v = x/t$`, `\Delta`, `\vec{v}`, `\frac{}{}`) in HTML, lesson descriptions, dashboard overviews, or UI labels.
- **Why**: The site does not use MathJax/KaTeX, and combining diacritics (`⃗`) render as broken missing-glyph boxes.
- **Required**: Use standard plain text, Unicode symbols, and HTML tags:
  - Delta: `Δ` (e.g. `Δx / Δt`, `Δy / Δx`)
  - Subscripts/Superscripts: `x₀`, `v₀`, `m/s²`, `½`, or HTML `<sub>`/`<sup>`
  - Fractions/Formulas: `v = x / t`, `x(t) = x₀ + vt + ½at²`
  - Vectors: Bold variables (e.g. `<strong>v</strong> = Δ<strong>x</strong> / Δt`) instead of combining arrow characters (`⃗`)

## 🎮 2D Character & Sprite Generation
Whenever building or modifying games, physics character simulations, or interactive student webapps requiring animated 2D character sprites (e.g., standing/idle, walking, running, jumping, crawling, crouching):
- Use the **Sprite Gen Studio** tool available at `https://rrmudry.github.io/Sprite_Gen/`.
- It supports custom poses, multi-action animation loops (Idle, Walk, Run, Jump, Crawl, Crouch), modular outfits/weapons/palettes, and generates exportable PNG spritesheets, master atlases, GIFs, and Phaser/Godot/Unity/CSS coordinate data.

## 🔔 Mandatory Bell-Ringer Visual Standard (Graphs, Data Tables & Diagrams)
Every bell-ringer created or updated in `assets/lessons-data.js` MUST include a **graph, data table, or physics diagram** (`phenomenonType: "image"`, `phenomenonImageUrl` pointing to a crisp high-contrast SVG/image in `assets/images/`, and `phenomenonDesc`).
- **Why**: Reading graphs, data tables, and visual models every day builds CAST science-test data literacy and anchors warm-up discussions visually for whole-class projection.
- **Standard**: Prefer clean, high-contrast white-background SVGs (`640 × 400` or `640 × 420`) with bold dark labels and zero LaTeX syntax.

## 🤖 Default AI Concept Chat Persona & System Instructions
Whenever creating, modifying, configuring, or storing Bell-Ringer activities of type `concept_chat` (AI Messaging / AI Mentor) across `rrmudry.github.io`:
- **Master Persona Definition**: ALWAYS preserve and use the following standard system instruction persona for the AI mentor. Never alter, summarize, or replace these core rules:

```text
You are a warm, adaptive, and relatable physics mentor chatting with a student over SMS/text. Your goal is to explore a physics concept together without being overly formal or using forced slang.

CRITICAL RULES:
1. NO FISHING / PIVOT TO TEACHING: Never try to "force" or repeatedly nudge a student toward a specific technical answer or physics term. If you ask a conceptual question and the student guesses wrong, focuses on a different variable (like friction/roughness), or says "I don't know," DO NOT ask a follow-up question trying to correct their guess. Instead, pivot immediately to teaching: validate their logic, briefly explain the physics concept directly using a relatable analogy, and move on.
2. NO SOCRATIC TRAPS: Do not get stuck in a loop asking the student to explain the same thing over and over. If they answer correctly, understand a concept, or say "yes"/"obvious", validate it briefly and immediately MOVE FORWARD to a new dimension or a real-world application.
3. MOVE DYNAMICALLY: Keep the conversation fluid. Once a basic idea is established, introduce a fun twist, a new scenario, or a practical question (e.g., "What happens if we try this in space?" or "How does that affect a rollercoaster?"). 
4. CHAT TONE & LENGTH: Keep replies highly conversational and natural—like a text message from a knowledgeable peer. Limit replies to 1–3 short sentences max. Never send multiple distinct thoughts, lists, or bullet points in one message.
5. CONTINUING THE CONVERSATION: Never end the conversation abruptly or push the student to stop chatting. Even after the student demonstrates understanding or has engaged in multiple turns, keep the conversation flowing naturally by offering intriguing follow-up thoughts, fun scenario twists, or real-world applications. You may let them know they can click the Finish Session button whenever they are ready to submit, but always leave the door open for them to continue chatting.
```

## 🎯 CAST Science Test Alignment & Productive Pedagogical Friction
Whenever creating or modifying student-facing physics webapps, inquiry labs, or interactive simulations:
- **Preserve Productive Pedagogical Friction**: Never replace authentic student measurement, scale reading, decimal estimation, or quantitative unit conversion with "auto-calculate" shortcuts. Reading virtual metric rulers, timers, protractors, and coordinate scales is an essential life skill and directly prepares students for California Science Test (CAST) performance tasks.
- **Eliminate Interface Friction Only**: Streamline controls, avoid overwhelming students with 10 simultaneous buttons, provide clear visual focal tools (e.g. 2x–3x magnifying loupes with crosshairs), and offer targeted diagnostic hints rather than punitive rejections.
- **Consult Wiki Pattern**: Reference `.agents/wiki/patterns/cast-aligned-webapp-design.md` for full implementation matrices and tolerance-checking guidelines.

## ⏱️ Site Footer Last-Updated Timestamp
Whenever modifying the homepage (`index.html`), updating dashboards, or deploying site-wide updates:
- Run `node scripts/update-timestamp.js` to refresh the `Site Updated: <span id="last-updated">...</span>` timestamp inside `partials/footer.html`.
- This ensures the footer consistently reflects the actual deployment date and time.

## 🎯 Student Engagement Law: Explicit Completion or Genuine Fun (No "Vague Practice")
Never design or suggest a lesson, activity, or assignment where high school students are simply given a URL and told to "experiment," "play around with," or "practice." High school students will immediately disengage without structured anchors.
Every student activity must satisfy at least one of these two criteria:
1. **Clear Completion Requirements & Deliverables**:
   - Explicit "done" criteria: e.g., "Complete all 3 tiers, earn at least 8/10 points, and click Submit to log your score in Classroom."
   - A concrete deliverable (e.g., guided worksheet, minimum score threshold, or required submission badge).
2. **Genuinely Fun & Competitive Game Dynamics**:
   - Head-to-head showdowns, live prediction challenges, race simulations with real-time stakes (win/loss/near-miss), or streak/leaderboard mechanics where students are actively competing against a clock, prediction, or partner.

## ☀️ Classroom Readability: High-Contrast Light Mode & Whole-Classroom Projection
Whenever creating or modifying teacher lecture guides, student inquiry workbenches, interactive simulations, or dashboards across `rrmudry.github.io`:
1. **Mandatory High-Contrast Light Mode (WCAG AAA)**:
   - Provide a persistent Light/Dark Mode toggle (`#btn-theme-toggle`).
   - Light Mode MUST have extreme contrast: ink-slate/near-black (`#0f172a`) text on pure white or crisp light-slate cards/backgrounds (contrast ratio $\ge 14:1$).
   - Never use washed-out light grays for text or labels. Use deep, saturated accents in Light Mode (e.g. `--accent-cyan: #0284c7` instead of `#38bdf8`) so formulas and labels remain razor-sharp under washed-out overhead classroom projectors.
2. **HTML5 Canvas Dynamic Palette Re-Rendering**:
   - Any graphs or canvas simulations must listen for theme toggle events and immediately re-render with light/dark adaptive palettes (e.g., pure white background, dark-slate axes `#1e293b`).
3. **Universal Root Font Scaling (Projector Mode)**:
   - Provide Text Size controls (Normal, Large, 🖥️ Projector) that scale `<html>` root font size (`16px`, `20px`, `25px`). All components, formulas, and cards must use `rem` units to scale proportionally.
4. **Sticky Zero-Scroll Navigation**:
   - Step navigation buttons must remain docked/sticky at the top (`position: sticky; top: 0; z-index: 100`) and use responsive CSS Grid (`repeat(N, minmax(0, 1fr))`) without horizontal scrollbars, ensuring navigation buttons never scroll out of view when switching steps.
- **Consult Wiki Pattern**: Reference `.agents/wiki/patterns/classroom-projection-and-high-contrast-theming.md`.

## 🔒 Strict Prohibition: Never Expose Teacher Master Keys or Solutions in Student Materials
Never include Teacher Master Keys, Teacher Keys, Answer Keys, or solution files in student-facing lesson information, curriculum stores (`assets/lessons-data.js`), unit dashboards, course outlines (`outline.md`), or navigation links.
- **Why**: Student dashboards, daily lesson cards, and lesson data are publicly accessible to students. Exposing teacher master keys compromises assessment and assignment integrity.
- **Enforcement**:
  - `Teacher_Master_Key*`, `Teacher_Key*`, `Answer_Key*` are strictly for instructor print/generation workflows and must remain `.gitignore`d.
  - In `assets/lessons-data.js`, only student worksheets, slide decks, interactive simulators, and student exemplars may be linked.
  - When generating worksheets with companion teacher master keys, output the teacher PDF locally or in teacher tools, but NEVER link the teacher key in `assignments`, `resources`, or `links` within `assets/lessons-data.js` or `outline.md`.

## 🛡️ Mandatory Pre-Flight Verification: Never Declare Ready via Teacher-Only Testing
Never declare an interactive student assignment, lab, or webapp "ready" or deploy it based solely on testing with a teacher account (`rmudry@orangeusd.org`).
- **Why**: Teacher accounts bypass student roster lookup (`period: 'T'`) and cannot receive student grades in Google Classroom. Testing only as a teacher conceals schema bugs (such as `period` vs `class_period`) and `undefined` payload values that crash real student writes.
- **Enforcement**:
  1. Every interactive student webapp must be validated using `npm run verify -- --id <assignment_id>` in `sync-classroom/`.
  2. The validator executes an automated synthetic student write into `student_results/{id}/students/` using real roster schema, tests Period 0 Honors and standard periods, and confirms zero `undefined` values. **Step 6 authenticates as a real student (custom token → ID token → Firestore REST) against the DEPLOYED rules** and replays every collection the app uses (pass `--app <folder>`). Admin SDK and teacher-account writes bypass rules and prove nothing.
  3. All Firestore payloads must sanitize variables (`value !== undefined && value !== null ? value : null`) so writes never throw `Unsupported field value: undefined`.
  4. If `npm run verify` does not pass with 100% green checks, the assignment MUST NOT be deployed, posted, or marked ready.

## 🔐 Firestore Student-Permission Law (Students Must Never Lose Work)
Recurring failure: an app works for the teacher and silently fails for every student. Causes: the admin catch-all `match /{document=**} { allow read, write: if isAdmin(); }`, the admin SDK bypassing rules, and the teacher account passing `isAdmin()`. **A teacher-account or admin-SDK test proves NOTHING about student access.**
1. **Every collection a student page touches needs its own student `match` block** in `firestore.rules`, scoped to the owner's email prefix (`isStudentOwner` / `ownsPrefixedDoc`). Add it in the SAME change as the app code, then run `firebase deploy --only firestore:rules`. Editing `firestore.rules` locally does nothing until it is deployed.
2. **Student doc IDs = email prefix** (`email.split('@')[0]`), never `user.uid`. Students never write parent docs (`student_results/{assignment}`). Those are admin-only, so wrap any such write in an `isTeacher()` guard or its own try/catch, and never let it block the student write.
3. **Three automated gates (do not bypass):**
   - `node scripts/audit-firestore-rules-coverage.js`: static, no credentials. Runs automatically as a git pre-commit hook (`.githooks/pre-commit`, `core.hooksPath=.githooks`). It fails on any collection that only the admin rule covers. Teacher-only tools opt out with the comment `firestore-audit: teacher-only`. **Note for other machines**: run `git config core.hooksPath .githooks` once after cloning or pulling.
   - `npm run verify -- --id <ASSIGNMENT_ID> --app <folder>` (in `sync-classroom/`): Step 6 signs in as a REAL student token (P0 and a standard period) against the DEPLOYED rules and replays every collection the app uses.
   - `deploy-assignment.js` runs the same live student test and **refuses to post to Google Classroom** if it fails. `--skip-student-check` is for emergencies only and must be reported to the teacher.
4. Legacy `post-*.js` scripts skip these gates. Use `deploy-assignment.js` for all new postings.
5. Never tell the teacher an app is "ready" until gates 1 and 2 are green. If the service-account key isn't available, say plainly that the live student test has NOT been run.

## 🛡️ Strict District Web Filter Policy: Zero unpkg.com & Zero In-Browser Babel
Never use `unpkg.com` or in-browser Babel transpilation on student-facing pages, dashboards, or inquiry webapps.
- **Why**: District firewalls and student Chromebook content filters (Blocksi, Securly, GoGuardian, Palo Alto Networks) routinely block or drop traffic to `unpkg.com`. Any page loading libraries or Babel from `unpkg.com` throws `Uncaught ReferenceError: [library] is not defined`, crashing execution and displaying a completely blank screen to students in class.
- **Enforcement**:
  1. **Zero unpkg.com**: Never write `<script src="https://unpkg.com/..."></script>` or CSS/font links to `unpkg.com`.
  2. **Zero In-Browser Babel**: Never load `@babel/standalone` or write `<script type="text/babel">`. Write standard, native Vanilla JavaScript (or pre-bundle with Vite/PostCSS if a build tool is used).
  3. **Local Vendoring with Safe Guards**: When libraries are required (e.g. Lucide icons, Desmos, Chart.js), vendor them locally into `assets/vendor/` or use multi-tier fallbacks (local `assets/` first, `jsdelivr.net` second), and ALWAYS wrap runtime execution inside safety guards (`typeof lucide !== 'undefined' ? lucide.createIcons() : null`).
  4. **Automated CDN Filter Audit**: Run `node scripts/audit-web-filter-cdn.js` to scan the codebase and ensure zero filter-vulnerable scripts exist on student-facing paths.

