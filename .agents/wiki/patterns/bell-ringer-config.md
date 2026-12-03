# Bell-Ringer Activity Configuration Patterns

## Graph-First & Data-Analysis Bell-Ringer Standard (Standing Policy)
Starting Unit 3 Week 3 (Dec 2026) and for all future units, daily Bell-Ringers should **default to including a clean graph or data table** paired with **data-interpretation & quantitative reasoning questions** (aligned with CSTP 1.5/3.5 and CAST data literacy):
- **Visual Format**: High-contrast, projector-ready SVG (`640×420` viewBox, white card `#ffffff`, dark-slate axes `#0f172a`, crisp `#cbd5e1` gridlines, zero LaTeX) saved in `assets/images/` (reference: `assets/images/hookes_law_bellringer_k100.svg`).
- **Question Structure**: Pair every graph/table with 2–3 focused data questions: (1) direct value reading from the graph/table, (2) a quantitative pattern/calculation check (`g = 10 m/s²`), and (3) a prediction or physical explanation linking the data to the day's concept.
- **Curriculum Linkage**: Reference the SVG in `assets/lessons-data.js` alongside the day's `bellRinger` prompt so both the dashboard and Bell-Ringer portal stay in sync.

## System Overview
The Bell-Ringer system is a three-page application:

| Page | Path | Purpose |
|---|---|---|
| **Student Portal** | `Bell-Ringer/index.html` | Student workspace: auth, timer, activity panels, submission |
| **Classroom Dashboard** | `Bell-Ringer/dashboard.html` | Projected grid showing live student status tiles |
| **Teacher Control Panel** | `Bell-Ringer/teacher.html` | Admin: period selector, activity config, manual overrides |

## Activity Types
Three activity types are configured via `activityType` in Firestore:

### 1. `free_response` — Written Explanation
- Student writes a physics explanation in a text box
- Firebase Gemini Extension auto-grades for "good-faith scientific effort"
- Scores: `1` (honest attempt) or `0` (gibberish/opt-out)

### 2. `connections` — Connections Grid Game
- NYT Connections-style word grouping game with physics terms
- Must follow `fair-connections.md` rules (see `.agents/rules/`)
- 4 categories, 16 words, max 1-2 red herrings

### 3. `concept_chat` — AI Concept Chat Mentor
- Text-message style AI conversation about a physics concept
- Uses the **standard persona** defined in AGENTS.md (CRITICAL: never alter)
- Key persona rules: no Socratic traps, pivot to teaching, 1-3 sentences max, never end conversation abruptly
- Student clicks "Finish Session" to submit

### 4. `cast_challenge` — CAST 3D Multi-Step Performance Tasks
- Technology-Enhanced Items (TEIs) modeled after California Science Test formats
- Integrates Disciplinary Core Ideas (DCIs), Science and Engineering Practices (SEPs), and Crosscutting Concepts (CCCs)
- Supported step formats via `assets/js/cast-item-engine.js`:
  - `cloze_dropdown`: Inline cloze sentence with drop-down concept selectors
  - `data_calculation`: Quantitative data analysis with tolerance checking and units
  - `categorize`: Tap-to-place / drag-and-drop category sorting
  - `cer`: Structured 3-field Claim, Evidence, and Reasoning argumentation
- Supports interactive phenomenon assets: `CASTGraphEngine` scatter/line/bar charts, images, and data tables
- Automatic effort scoring (`effortScore: 1` if steps completed > 0) preserves gradebook compatibility while logging full step-by-step answers in `castAnswers`
- Strictly conforms to No-LaTeX policy (`Δx / Δt`, `m/s²`, standard text formulas)

## Firestore Data Model

### `system_config/bellringer_timer` (Session Control)
```javascript
{
    isActive: true,                    // boolean
    targetPeriod: "3",                 // "all", "0"-"6"
    activityType: "free_response",     // "free_response"|"connections"|"concept_chat"
    promptQuestion: "Explain...",      // string
    timerExpiresAt: Timestamp,         // Firestore server timestamp
}
```

### `bellringers/{docId}` (Student Submissions)
```javascript
{
    studentId: "123456",               // email prefix
    studentName: "Jane Smith",
    studentResponse: "The force...",   // student's text response
    promptQuestion: "Explain...",      // echoed from session config
    timestamp: Timestamp,
    effortScore: "1",                  // Set by Gemini Extension ("1" or "0")
    class_period: 3                    // from roster lookup
}
```

### `roster/{studentId}` (Student Enrollment)
```javascript
{
    class_period: 3,                   // integer 0-6
    first_name: "Jane",
    last_name: "Smith"
}
```

## Period Access Gate Pattern
Students are gated by their enrolled class period:
1. Student logs in → system looks up `roster/{studentId}.class_period`
2. If `targetPeriod === "all"` OR student's period matches → grant access
3. If no match → show "wrong period" waiting screen

## Gemini Extension Configuration
The Firebase Extension uses `gemini-3.5-flash` (or `-lite` for quota savings):

```text
Prompt Template:
You are a physics teaching assistant grading for good-faith effort.
Review the student's answer: {{studentResponse}} to the prompt: {{promptQuestion}}.
Output exactly a '1' if they made an honest, good-faith attempt using scientific
context/English words (even if the physics logic is wrong).
Output a '0' if it is gibberish, letters mashed together, explicit opt-outs like 'idk',
or completely unrelated text. Return ONLY the digit 1 or 0.

Response Field: effortScore
Collection Path: bellringers
```

## Dashboard Status Tiles
The classroom dashboard shows color-coded tiles per student:
- **Gray**: Pending — not submitted or awaiting AI verification
- **Green (flash animation)**: Verified good-faith attempt → student may proceed to lab tables
- **Red**: Low effort / revision needed → student can resubmit before lockout

## Grading & Google Classroom Sync Architecture

Bell-Ringers can be graded cumulatively or on a weekly cadence using `sync-classroom/sync-bellringers.js`.

### Quality & Effort Evaluation Engine ("Effort & Quality Verification")
To ensure students who cut corners do not receive participation credit, each submission is evaluated by activity type:

| Activity Type | Genuine Effort (Earns Points) | Low Effort / Incomplete (0 Credit) |
|---|---|---|
| **CAST Challenge** | `percentComplete >= 50%` or `completedSteps >= 2` | 0% completed, blank fields, or 0 steps answered |
| **Concept Chat** | >= 1 genuine good-faith user turn (score >= 70%) | 0 user turns (no response), explicit opt-outs (`"idk"`, `"pass"`), or score < 70% |
| **Free Response** | Genuine attempt >= 3 chars, or >= 2 chars containing a digit (e.g. `"60"`, `"3s"`), unless explicit opt-out or zero effortScore | Blank, `< 3` non-numeric chars, explicit opt-out (`"idk"`), or Gemini effortScore 0 |
| **Connections** | At least 1 category solved | 0 categories solved with no real attempt |

### Concept Chat Participation Scoring Tiers
To prevent inverted grading incentives (where 0 responses scored higher than an honest attempt):
- **0 User Turns (No Response)**: Always scored **0%** (Zero Credit). Never defaults to 70%.
- **Opt-Out / Gibberish**: Typing only `"idk"`, `"asdf"`, or single keystrokes scores **0%**.
- **Minor Attempt / 1 Genuine Turn ("Something")**: Any good-faith physics response (e.g. `"stopwatch"`, `"it moves faster"`) earns passing participation credit (**70%**).
- **Constructive Discussion (2 Genuine Turns)**: Earns **85%**.
- **Active Engagement (3+ Genuine Turns)**: Earns full credit (**100%**).
- **Turn Counting**: Always filter for user messages (`m.role === 'user' || m.sender === 'user'`) excluding system prompts. Never count total messages, which includes the opening AI mentor greeting.

### Fairness Cushion Pattern
Due to block schedules (e.g. Thu/Fri alternate periods) and excused absences, different periods have different total possible sessions.
- **Retroactive Cumulative Model**: 10 genuine bell-ringers = 100% full credit (80/80 pts across Weeks 1–5). This builds in 3–5 free drop days per student.
- **Weekly Model**: 4 points per day = 20 points per week (5-day weeks), or 4-day holiday/block weeks via `WEEK_CALENDAR` `periodTargets` (`target: 3`, Period 1 `target: 2`: 3+ days = 20/20, 2 days = 15/20, 1 day = 10/20; Period 1: 2+ days = 20/20, 1 day = 14/20).
  - Configured calendar includes Weeks 6–13 (`week_12`: `2026-11-02..2026-11-06`, `week_13`: `2026-11-09..2026-11-13`, both 4-day holiday weeks).

### CLI Sync Commands
```bash
# Preview retroactive grade (Weeks 1–5, 80 pts, 10 genuine = 100%)
npm run bellringer:dry

# Push retroactive grade to Google Classroom across all 7 periods
npm run bellringer:sync

# Preview current weekly grade (Mon–Fri, 20 pts)
npm run bellringer:weekly:dry

# Push current weekly grade
npm run bellringer:weekly
```

### Data Storage & Registry Linkage
- Aggregated student grades are recorded in `student_results/{assignmentId}/students/{studentId}`.
- Coursework IDs are tracked in `assignment_registry/{assignmentId}` across all courses.

## Known Pitfalls
- **Unturned-in Submissions Return Gotcha**: Google Classroom API throws `Precondition check failed` if `courses.courseWork.studentSubmissions.return` is called on a submission with `state: 'CREATED'`. Always patch `draftGrade` and `assignedGrade`, and only call `.return()` if `sub.state === 'TURNED_IN'`.
- **Concept chat persona**: NEVER modify the AI mentor persona rules in AGENTS.md. They were carefully tuned to prevent "Socratic fishing" and keep conversations flowing.
- **Timer sync**: The timer uses `timerExpiresAt` server timestamp, not client-side countdown. All clients read this timestamp and compute remaining time locally to stay synchronized.
- **Period "all"**: When `targetPeriod` is `"all"`, every authenticated student gets access regardless of period.
- **Gemini quota**: With 150+ students submitting in rapid succession, Gemini API quota can be exhausted. Use `gemini-2.5-flash-lite` if experiencing throttling.
- **Firestore Nested Array Restriction**: Cloud Firestore rejects nested arrays (arrays inside objects that are elements of arrays, such as `summary.stepResults[i].state.chatMessages` or `chatMessages[i].parts`). Always run `sanitizeForFirestore()` to convert nested arrays into maps (`{ item_0: ... }`) and keep message items flat (`{ sender, role, text }`).
- **Unsupported field value: undefined**: Passing `undefined` to `db.collection().set()` throws an immediate exception and halts document creation. Ensure all optional fields default to `null` or are omitted.
- **Timer Expiry Auto-Submit**: CAST 3D tasks require explicit auto-submission hooks (`activeCastEngine.submitAll()`) on countdown timer expiration so students' partially completed work is automatically saved if the timer runs out.
- **Structured `effortScore` Object & Short Numeric Answers**: The Gemini evaluator can return `effortScore` as a nested object (`{ effortScore: 1, followUpQuestion: "..." }`) instead of a scalar, and valid quantitative prompts (e.g., `"60"`, `"3s"`) produce 2-character responses. `evaluateSubmission()` in `sync-classroom/sync-bellringers.js` unwraps `effortScore?.effortScore` and permits `>= 2`-char responses containing a digit (`/\d/`) when `rawEffort !== 0`.

## Teacher Student-Simulation Mode
Teachers can log in to `Bell-Ringer/index.html` with authorized accounts (`rmudry@orangeusd.org`, `ryan.mudry@orangeusd.org`, `ryan.mudry@gmail.com`, `ryanmudry@gmail.com`) and complete the activity as a student for any period:
- **Period Switching**: The top navigation displays an interactive "Test Period" selector (`Period 0` through `Period 6`) that updates `studentPeriod` and syncs with `localStorage`.
- **Period Gate Bypass**: Teachers are never blocked by the "wrong period" waiting screen.
- **Timer Bypass & Preview**: When the countdown is inactive or expired, teachers can click "Enter & Complete Activity" to preview and submit work in an open 15-minute window.
- **Classroom Dashboard Sync**: Test submissions automatically render on `Bell-Ringer/dashboard.html` when matching `currentPeriod`, styled with a gold `Test` indicator.
- **One-Click Reset**: Teachers can click `↺ Reset` to wipe today's test record from Firestore and start fresh.

## Excused Submissions & Whole-Period Activity Protocol
When an entire period or individual student is unable to complete a Bell-Ringer due to an assembly, field lab, or special activity:
- **Firestore Schema**: Mark document with `excused: true`, `isExcused: true`, `effortScore: 100`, `score: 1`, `studentResponse: "Excused - In-Class Activity (Full Credit)"`.
- **Quality Engine Bypass**: `sync-classroom/sync-bellringers.js`'s `evaluateSubmission(sub)` includes an immediate check:
  `if (sub.excused === true || sub.isExcused === true) return { isGenuine: true, type: sub.activityType || 'free_response', reason: 'excused_full_credit' };`
  This guarantees excused activities bypass all length/opt-out filters and count toward the genuine weekly day requirement for Google Classroom grade exports.
- **One-Click Teacher Dashboard Controls**: Both `Bell-Ringer/dashboard.html` and `Bell-Ringer/teacher.html` provide single-click "✨ Excuse Period (Full Credit)" buttons that batch-write full credit across the entire period's roster in Firestore.

## Evidence
- Full system documented in `Bell-Ringer/README.md` (98 lines)
- Grading CLI implemented in `sync-classroom/sync-bellringers.js`
- Activity types from Firestore schema and teacher.html configuration
- Persona rules from `.agents/AGENTS.md` (lines 30-43)
- Fair connections rules from `.agents/rules/fair-connections.md`
