# Unit 4: Momentum & Impulse — Redevelopment Backlog

**Status:** Tagged for redevelopment (2026-12-22)  
**Goal:** Rebuild these legacy static Unit 4 apps using the current student-app design system (high-contrast Light Mode, Projector Mode scaling, sticky zero-scroll nav, 3-tier differentiation by period) and Firestore integration (Firebase Auth, email-prefix doc IDs, `firestore.rules` student match blocks, `assignment_registry` integration, and live student-token verification).

## Tagged Apps

### 1. Conservation of Momentum Simulator
- **Path:** `conservation-of-momentum/index.html`
- **Current state:** Legacy pre-built Vite bundle used for both 1D and 2D explosion labs. No Firebase Auth, Firestore sync, or current design system.
- **Planned upgrade:** Redesign UI to match current classroom standards (high-contrast Light Mode, projector scaling, CAST-aligned measurement controls) and integrate cleanly with the rebuilt 1D and 2D lab workflows.

### 2. 1D Momentum Lab Report Webapp
- **Path:** `physics-momentum-lab-report/index.html`
- **Current state:** Legacy static companion lab report webapp paired with the Conservation of Momentum simulator for 1D explosions (`assets/lessons-data.js` Unit 4 Day 12). No Firestore persistence or gradebook sync.
- **Planned upgrade:** Rebuild with the new student-app design and full Firestore Dual-Path Sync / `student_results` submission, explicit completion criteria, guess-proof checks, and teacher monitor support.

### 3. 2D Momentum Lab Report Webapp
- **Path:** `physics-2d-momentum-lab/index.html` (source: `physics-2d-momentum-lab-source/`)
- **Current state:** Legacy static companion lab report webapp for 2D explosions (`assets/lessons-data.js` Unit 4 Day 13) where students record masses and `(vx, vy)` components. No Firestore persistence or gradebook sync.
- **Planned upgrade:** Rebuild with the new student-app design (replacing the legacy React/Vite build or aligning with standard inline/vanilla build), full Firestore Dual-Path Sync / `student_results` submission, explicit completion criteria, and teacher monitor support.

## Pre-Flight Requirements (Before Deploying Rebuilt Apps)
- Read `.agents/wiki/patterns/student-app-standards.md` and `.agents/wiki/patterns/firebase-auth-gotchas.md`.
- Zero `unpkg.com` and zero in-browser Babel (`node scripts/audit-web-filter-cdn.js`).
- Zero LaTeX math syntax in UI/labels (use Unicode: `Δ`, `v₀`, `x₀`, `kg·m/s`).
- Add student `match` blocks in `firestore.rules` (email-prefix IDs) and deploy rules before testing.
- Pass `node scripts/audit-firestore-rules-coverage.js` and `npm run verify -- --id <ASSIGNMENT_ID> --app <folder>` in `sync-classroom/`.
