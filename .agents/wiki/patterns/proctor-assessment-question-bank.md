# THE_PROCTOR Assessment Question Bank Architecture

## Overview
THE_PROCTOR examination system (`admin/THE_PROCTOR/THE_PROCTOR_TEMPLATE.html`, `admin/THE_PROCTOR/THE_PROCTOR_BETA.html`) and its administration nodes (`admin/assessment_editor.html`, `admin/question_editor.html`) manage secure student assessments through Cloud Firestore. 

Assessments are stored in `assessments/{assessment_id}`, and questions are stored in `questions/{question_id}` referencing `assignment_name: assessment_id`.

## Data Schema & Conventions

### 1. Assessment Document (`assessments/{id}`)
```javascript
{
  assignment_name: "Potential Energy & Hooke's Law Quiz", // Human-readable title
  max_questions: 14,                         // Default cap per student
  max_questions_by_tier: {                   // Optional per-class-level caps
    conceptual: 12,
    cp: 14,
    honors: 15
  },
  differentiated: true,
  time_limit_mins: null,                     // null for untimed, integer for timed
  isProctorAssessment: true,
  sourceType: "the_proctor",
  updated_at: serverTimestamp()
}
```

### 2. Static Multiple Choice Question (`questions/{id}`)
```javascript
{
  id: 501,                                   // Unique integer sort ID
  assignment_name: "unit3_potential_energy_quiz", // Matches assessment document ID
  tiers: ["conceptual"],                     // Optional: ["conceptual"|"cp"|"honors"]; omit/null = all classes
  type: "static",
  text: "Look at the diagram...",
  image_url: "assets/images/proctor_pe_quiz/peg_hoist_crate_conceptual.svg", // Optional repo-root or https URL
  image_alt: "4 kg crate lifted 3 m...",
  image_caption: "Use g = 10 m/s²",
  options: [
    "120 J",
    "12 J",
    "40 J",
    "70 J"
  ],
  correct_answer: "120 J",
  correct_answers: ["120 J"],
  has_calculator: true,                      // Embedded Desmos calculator enabled
  config: null,
  updated_at: serverTimestamp()
}
```

### 3. Calculated Math Question (`questions/{id}`)
Calculated questions dynamically randomize variable values for every student attempt:
```javascript
{
  id: 505,
  assignment_name: "unit3_potential_energy_quiz",
  tiers: ["conceptual"],
  type: "calculated",
  text: "A <strong>{{m}} kg</strong> crate is lifted <strong>{{h}} m</strong>...",
  image_url: "assets/images/proctor_pe_quiz/ref_peg_formula_scene.svg",
  options: [],                               // Generated dynamically at test runtime
  correct_answer: "",
  correct_answers: [],
  has_calculator: true,                      // Embedded Desmos calculator enabled
  config: {
    vars: {
      m: { min: 2, max: 8, step: 1 },
      h: { values: [2, 3, 4, 5, 6] }         // Optional discrete values[] list supported
    },
    calc: "m * 10 * h",                      // Evaluated as: new Function(...keys, `return ${calc}`)
    unit: "J",                               // Appended to options: "120 J"
    distractors: ["m * h", "m * 10 + h"]     // Optional targeted math-misconception expressions
  },
  updated_at: serverTimestamp()
}
```

### 4. Automatic Class-Level Differentiation & SVG Assets
- **Roster Period Mapping**: `THE_PROCTOR_TEMPLATE.html` resolves `roster/{id}.class_period` automatically via `resolveStudentTier()` (`0 → honors`, `1–3 → conceptual`, `4–6 → cp`), filters `questions` by `tiers`, and slices to `max_questions_by_tier[tier]`. Never expose tier badges to students. Teachers can preview via `?tier=conceptual|cp|honors` (teacher email in Template, or one-click selector in `THE_PROCTOR_BETA.html`).
- **Period 0 Falsy Trap**: `parseInt("0")` and `0` are falsy in JavaScript. Always parse period numbers with `parsePeriodNumber(raw)` and test `studentPeriod !== null`, never `if (studentPeriod)`, in `checkAccessControl()` and `student_dashboard.html`.
- **Sequential Config Fetch**: Always `await fetchAssessmentConfig()` BEFORE `await fetchQuestions()` so `MAX_QUESTIONS` and `MAX_QUESTIONS_BY_TIER` are populated before slicing.
- **Standalone SVG Assets (`assets/images/...`)**: When generating standalone `.svg` files loaded via `<img src>`, NEVER use unescaped `&`, HTML-only `&nbsp;` (use `&#160;`), or double quotes inside `style="..."` attributes (e.g. `"Segoe UI"`), as strict XML parsing will fail silently (`naturalWidth === 0`). Include explicit `width` and `height` alongside `viewBox`.
- **Path Resolution**: Store repo-root paths (`assets/images/...`) in Firestore; `THE_PROCTOR/*.html` resolves them with `../../`, and `admin/question_editor.html` resolves them with `../`.

## Critical Runtime Pitfalls & Protections

### 1. Distractor Generation in `THE_PROCTOR`
In `THE_PROCTOR_TEMPLATE.html`, dynamic options are generated via:
```javascript
const options = [correctAnswer];
const modifiers = [0.5, 2, 1.5, 0.8, 1.2];
while (options.length < 4 && modifiers.length > 0) {
    const mod = modifiers.shift();
    const distractor = `${Number((answer * mod).toFixed(2))}${unit ? ' ' + unit : ''}`;
    if (!options.includes(distractor)) options.push(distractor);
}
```
- **Rule**: `calc` formulas MUST evaluate to strictly non-zero, positive values. If `answer == 0`, all `answer * mod` equal 0, failing to produce 4 distinct options and breaking question rendering.
- **Variable Bounds**: When defining subtractions (e.g., net force with friction `F_app - F_fric`, elevator tensions `T - m * g`), ensure minimum `F_app` is strictly greater than maximum `F_fric` so that acceleration is always positive.

### 2. Assignment Name / Slug Resolution
In `THE_PROCTOR_TEMPLATE.html`, students load tests via `?a={id}` or `?id={id}`.
- Always implement a fallback query in `fetchQuestions()`:
  1. Try `assignment_name == ASSIGNMENT_NAME`
  2. If empty, try `assignment_name == ASSIGNMENT_NAME.replace(/\s+/g, '_').toLowerCase()`
- Resolve header titles using `assessments/{id}.assignment_name` rather than raw URL slugs.

### 3. No LaTeX Rule
Never use `$`, `\Delta`, `\vec`, or `\frac`. Use plain text and Unicode symbols:
- `F_net = m · a`
- `Δv / Δt`
- `m/s²`
- `ΣF = 0`

### 4. Dynamic Static Option Shuffling
In `THE_PROCTOR_TEMPLATE.html`, `processDynamicQuestions()` initially only shuffled options for `calculated` questions. Because seeds typically define `options[0]` as the correct answer, static questions consistently rendered the correct answer as Choice A.
- **Fix**: In `processDynamicQuestions()`, static questions with `options.length > 1` must undergo Fisher-Yates array shuffling at runtime.
- **Scoring Resilience**: Scoring in `THE_PROCTOR` compares `radio.value === q.correct_answer` (matching the text value of the option), so shuffling positions across A, B, C, D does not alter scoring accuracy.

### 5. Classroom Standard: Earth Gravity is Strictly 10 m/s²
Across all high school physics assessments, webapps, and problem sets in this workspace:
- **Standard Value**: Always use `g = 10 m/s²` (or `10 N/kg`) for Earth gravity, **never** `9.8 m/s²`.
- **Pedagogical Rationale**: Eliminates gratuitous decimal arithmetic friction, supports quick mental math, and keeps students focused on physical relationships rather than rounding errors.
- **Formulas & Prompts**: Write prompts as `g = 10 m/s²` (e.g. `W = m · 10`), and avoid introducing `9.8` in formulas, prompts, or distractor answer choices.

### 6. Lucide Icon Resilience & Web Filter Armor
- **Multi-Tier Script Loaders**: Load local vendored `../../assets/lucide.min.js` and `../../assets/vendor/lucide.min.js` before CDN sources (`jsDelivr`, `unpkg`), preventing script load failures when district web filters block `unpkg.com`.
- **`safeCreateIcons()` Function Guard**: Wrap all `lucide.createIcons()` calls inside `safeCreateIcons()`. If `lucide` fails to load or is blocked, the function catches non-blocking errors, preventing unhandled `ReferenceError` crashes during quiz runtime.

### 7. Untimed Assessments vs. Timer Defaults
- **Untimed Standard**: When `assessments/{id}.time_limit_mins` is `null` or omitted in Firestore, the assessment MUST run untimed with zero auto-submission timeouts.
- **Never Fallback to 15**: Never default `TIME_LIMIT_MINS` to `15` (`|| 15`). Initialize `TIME_LIMIT_MINS = null`. When `data.time_limit_mins` is absent/null, set `TIME_LIMIT_MINS = null`.
- **UI State**: In untimed mode, `#timer` renders as `Untimed` in muted slate (`text-slate-400 font-mono text-base font-bold`) rather than a red ticking countdown (`15:00`). `startTimer(null)` clears any active intervals and immediately exits without scheduling an auto-submit.

### 8. Live Sync Pipeline Resilience & Dashboard Period Normalization
During active testing on school Chromebooks, intermittent Wi-Fi hiccups and ChromeOS background events can stall client sync or drop students from the teacher proctor dashboard.

#### Client-Side Sync Shielding (`THE_PROCTOR_TEMPLATE.html`, `THE_PROCTOR_BETA.html`)
1. **Firestore Timeout Shield (`Promise.race`)**:
   - Firestore writes on school Wi-Fi can hang indefinitely without throwing or resolving.
   - Wrap `studentDocRef.set(...)` in `Promise.race` with an 8-second rejection timeout (`"Sync timeout: Firestore write took longer than 8000ms"`).
2. **`isSyncing` Deadlock Watchdog**:
   - If `isSyncing` is set to `true` and a write hangs, all future sync calls would exit early (`if (isSyncing) return;`), permanently freezing score updates.
   - Run a 10-second watchdog timer: if `isSyncing` remains `true` after 10s, force `isSyncing = false` and retry pending updates.
3. **Dynamic DOM Live Score Recalculation**:
   - Never rely exclusively on memory state for `currentScore`.
   - On every `syncResults` execution, dynamically recalculate `currentScore` directly from checked radio inputs (`document.querySelectorAll('input[type="radio"]:checked')`).
4. **Offline Queue & Reconnection Auto-Flush**:
   - If a sync fails, record `pendingStatus` and `pendingScore`.
   - Listen for `window.addEventListener('online', ...)` to immediately flush pending test progress once Wi-Fi reconnects.
5. **Chromebook Focus Loss Debounce (`handleBlur`)**:
   - ChromeOS system notifications, shelf clicks, and Desmos iframe clicks trigger `window.blur`.
   - Use a 300ms debounce and verify `document.hasFocus()` and `document.activeElement` (checking for `IFRAME`, `INPUT`, `BUTTON`) before logging a genuine focus violation or penalizing questions.

#### Proctor Dashboard Period Normalization (`admin/proctor_dashboard.html`)
1. **In-Memory Normalization**:
   - Do NOT use strict Firestore query filtering (`where('class_period', '==', parseInt(period))`), as documents may store strings (`"6"`), numbers (`6`), or alternate keys (`period` vs `class_period`).
   - Fetch the roster and normalize periods in memory by stripping non-digit characters (`String(p).replace(/\D/g, '')`).
2. **Dual-Key Student Matching**:
   - When merging live Firestore session data with the class roster, match on both `s.id === liveStudent.id` AND `s.student_id === liveStudent.id` (and vice-versa).
   - This guarantees students whose authentication UID differs from their student roster ID are properly matched and displayed under their selected period.




