---
name: create-student-webapp
description: Guidelines and checklist for creating new student-facing interactive webapps and unit dashboards with automatic NGSS standards alignment.
---

# Student Webapp & Unit Creation Workflow

Follow these requirements and code patterns whenever creating or modifying interactive student-facing web applications (e.g. physics labs, quizzes, simulations, dashboards) that submit scores to your database and align with standards.

---

## 📋 Pre-Development Checklist

- [ ] **Google Sign-In**: Enforce Google Authentication using Firebase Auth.
- [ ] **Email Filtering**: Restrict sign-in to `@orangeusd.org` domain.
- [ ] **Unique Assignment ID**: Hardcode a unique constant `ASSIGNMENT_ID` in the webapp code. This must match the document ID in the Firestore `assignments` and `student_results` collections exactly.
- [ ] **Percentage-Based Scoring**: Design the scoring system to submit grades as a percentage (integer `0` to `100`).
- [ ] **Highest Score Retention**: Check Firestore for existing submissions and only save the score if it exceeds the student's previous attempt.
- [ ] **Top-Level Parent Doc Set**: `deploy-assignment.js` creates the parent document (`student_results/{ASSIGNMENT_ID}`) so admin tools and gradebook export discover it. It is admin-only, so student pages must never write it.
- [ ] **CAST Alignment & Productive Friction**: Preserve authentic student measurement (reading virtual rulers, stopwatches, protractors) and scale conversions rather than auto-calculating. Eliminate interface clutter, provide 2x–3x optical loupes/crosshairs, and offer targeted diagnostic hints for tolerance checks (see `.agents/wiki/patterns/cast-aligned-webapp-design.md`).
- [ ] **Automatic NGSS Standards Linking**: Include `data-ngss="STANDARD_CODES"` (e.g. `data-ngss="HS-PS2-1,HS-PS2-2"`) or `data-ngss-is="IS1"` in the HTML body to automatically pull and render interactive NGSS standard badges and popover details via `NGSSHelper`.
- [ ] **Teaching Standards**: Read `.agents/wiki/patterns/student-app-standards.md` before designing anything, along with `student-task-engagement.md` and `cast-aligned-webapp-design.md` in the same folder.
- [ ] **Investigation First**: If the activity teaches how one quantity depends on another, plan it as measure → data table → graph → answer from the graph (see "Investigate first" in the standards), not as reading followed by multiple choice.

---

## ✅ Definition of Done

Go through this before showing the teacher a new studio or calling it ready. Skip an item only if it doesn't apply, and say which ones you skipped and why. Say plainly what you could not test.

**Lesson**
- [ ] One task on screen at a time, with new ideas taught before they are asked about.
- [ ] No teaching page ends with only a Next button. Each ends with something to do that needs the words on the page.
- [ ] New ideas open with an ungraded prediction that the student then tests.
- [ ] A wrong answer explains why, then deals new numbers.
- [ ] Trying every option doesn't work: the explanation stays up briefly before a retry, and a missed choice question needs 2 right in a row. Check by playing one part with random answers.
- [ ] Back on every step, returning earlier numbers and answers. Hidden while a wrong answer is showing.
- [ ] Hints open one at a time, with no penalty, and a read-aloud button is available.

**Notation**
- [ ] g = 10 m/s², real subscripts, no LaTeX.
- [ ] Calculations are stacked one step per line, with units, and formula lines never wrap.

**Screen (check at 1366 × 768 and 1366 × 650)**
- [ ] Everything needed for the question is visible with no scrolling.
- [ ] The picture stays the same size from step to step, and buttons don't move.
- [ ] The calculator doesn't cover the question or its buttons.
- [ ] Light mode, dark mode and Projector mode are all readable.

**Student work**
- [ ] Calculation answers come only from Desmos, with the work checked.
- [ ] Numbers appear on the picture or apparatus, not in the question's words.
- [ ] Most answers are actions (drag, click a point, set the apparatus, read an instrument, calculator work). Multiple choice is never the main way a part is passed.
- [ ] Students run 5 or 6 trials, read the instrument, record each value in a table and graph their own points. Entries are checked against the simulation, not filled in.
- [ ] Questions are answered from the student's own table or graph, and they predict an untested case and then test it.
- [ ] A short handwritten question on the handout or exit card uses the student's own numbers from the app.
- [ ] The activity takes most of a class period when played honestly.

**Classes**
- [ ] Period 0, Periods 1–3 and Periods 4–6 each play through from start to finish in preview.
- [ ] Periods 1–6 never see the word Honors or any class label.

**Saving and grades**
- [ ] Credit grows step by step, and the best score is never lowered.
- [ ] The Mastery Check uses new situations, brings back an idea from an earlier day, and shows a short review before a retake.
- [ ] Time on each page and tries on each question are saved, and the monitor shows first-try accuracy next to the score.
- [ ] Progress resumes after a reload with the same page and numbers.
- [ ] The app's real save data passes Firestore's validation, with no `undefined` values or arrays inside arrays.
- [ ] A certificate is earned by finishing every part and scoring 75% or higher, if the assignment has one.
- [ ] A teacher-only monitor shows live progress, added to `admin/index.html`, and sample data runs only on localhost.
- [ ] The page loads the shared device check (`assets/device-id.js`) right after the Firestore script, on its own line after a comment so the inline build picks it up.

**Before students see it**
- [ ] The tests pass, and `node scripts/audit-firestore-rules-coverage.js` and `node scripts/audit-web-filter-cdn.js` are clean.
- [ ] The due date is in the future and has been confirmed with the teacher.
- [ ] Posted with `deploy-assignment.js`, then `npm run verify -- --id <ASSIGNMENT_ID> --app <folder>` is fully green.
- [ ] Linked from the lesson in `assets/lessons-data.js` only after verify passes.
- [ ] The wiki page and `logs.md` are updated.

---

## 📚 Automatic NGSS Standards Integration

Adding NGSS standard alignment to any new unit dashboard, activity, or student webapp requires **zero custom JavaScript**:

### 1. HTML Declarative Auto-Integration
Simply place a `div` or `span` with the `data-ngss` or `data-ngss-is` attribute anywhere in your HTML:

```html
<!-- Option A: Link specific standard codes -->
<div data-ngss="HS-PS2-1, HS-PS2-2, HS-PS2-3"></div>

<!-- Option B: Link an entire CA Physics Instructional Segment -->
<div data-ngss-is="IS1"></div>

<!-- Option C: Inline Clickable Trigger Button -->
<button data-ngss-code="HS-PS2-1">View HS-PS2-1 Standard</button>
```

When the page loads, `assets/ngss-helper.js` automatically scans the DOM, loads `standards-data.js`, and renders styled interactive pill badges that open detailed modal popovers!

---

## 💻 Standard Code Blocks

### 1. Google Authentication & Email Filter
Always configure the Firebase Auth listener to verify the student's email domain:

```javascript
firebase.auth().onAuthStateChanged((user) => {
  if (user) {
    const email = user.email.toLowerCase();
    
    // Enforce Orange USD school account domain
    if (email.endsWith('@orangeusd.org') || email === 'ryan.mudry@gmail.com') {
      const emailPrefix = email.split('@')[0];
      initializeLab(emailPrefix, user.displayName);
    } else {
      // Sign out unauthorized domains
      alert('Access restricted. Please sign in using your school @orangeusd.org account.');
      firebase.auth().signOut();
    }
  } else {
    showLoginScreen();
  }
});
```

### 2. Firestore Score Submission (Highest Attempt Only)
Ensure student scores are written as a percentage (0 to 100) and only overwrite if the new attempt is higher than the previous record:

```javascript
async function submitScore(studentId, rawPoints, maxPoints) {
  const percentageScore = Math.round((rawPoints / maxPoints) * 100);
  
  // Reference target assignment results subcollection
  const scoreRef = db.collection('student_results')
                     .doc(ASSIGNMENT_ID)
                     .collection('students')
                     .doc(studentId);

  try {
    const doc = await scoreRef.get();
    
    if (!doc.exists || percentageScore > (doc.data().score || 0)) {
      await scoreRef.set({
        student_id: studentId,
        student_name: firebase.auth().currentUser.displayName,
        score: percentageScore, // Percentage integer from 0 to 100
        timestamp: firebase.firestore.FieldValue.serverTimestamp()
      }, { merge: true });
      
      console.log(`Successfully recorded new high score of ${percentageScore}%`);
    } else {
      console.log(`Attempt complete (${percentageScore}%). Previous high score of ${doc.data().score}% was kept.`);
    }
  } catch (error) {
    console.error("Error submitting grade to Firestore:", error);
  }
}
```

---

## 🔗 Gradebook Linking & Synchronization

To connect the new webapp grades to your Google Classroom gradebook:

### Step 1: Deploy to Classroom via `deploy-assignment.js`

After the webapp is built and tested, deploy the Google Classroom assignment using the unified deployment script. This creates the coursework across all 7 periods AND writes the `assignment_registry` document that permanently links the webapp's `ASSIGNMENT_ID` to Google Classroom coursework IDs.

```bash
cd sync-classroom

# Deploy with CLI args
npm run deploy -- \
  --id "unit2_day16_acceleration_studio" \
  --title "Acceleration Studio Practice" \
  --points 10 \
  --topic "Unit 2: Motion" \
  --url "https://rrmudry.github.io/Unit_2/acceleration_studio/index.html" \
  --due "2026-09-21T18:00:00-07:00"

# Or preview first with --dry-run
npm run deploy:dry -- --id "my_assignment" --title "My Assignment"

# Or deploy from a JSON config file
npm run deploy -- --config assignments/my-assignment.json
```

### Step 2: Pre-Flight Student Auth & Sync Verification (Mandatory)

**NEVER skip this step or rely on teacher-only testing.** Teacher accounts bypass roster lookups and cannot receive grades in Classroom. Run the pre-flight validator to test real student schema and synthetic Firestore write:

```bash
cd sync-classroom
npm run verify -- --id "my_assignment_id"
```
Do not post the assignment URL to students until this check outputs `🎉 ALL PRE-FLIGHT CHECKS PASSED`.

### Step 3: Grade Sync (Automatic)

Once the `assignment_registry` document exists, `npm run sync` automatically resolves the correct Google Classroom coursework ID for each period — **no string matching, no aliases, no manual configuration needed**.

```bash
npm run sync                          # Sync ALL assignments
npm run sync:dry                      # Preview only
npm run sync -- "Assignment Title"    # Sync a specific assignment
```

### Key Rules
- The webapp's `ASSIGNMENT_ID` constant **must exactly match** the `--id` passed to `deploy-assignment.js`
- Always deploy before students start working (so the Classroom assignment exists)
- Never create assignments manually in the Google Classroom UI (they become unowned by the API project and can't be synced)

---

## 🎨 2D Character & Sprite Asset Generation
When creating games, kinematics simulations, or interactive webapps requiring 2D characters with standing, walking, running, jumping, crawling, or crouching animations:
- Use [Sprite Gen Studio](https://rrmudry.github.io/Sprite_Gen/) to generate customized pixel-art/vector sprite sheets, master animation atlases, and CSS/engine coordinates.
