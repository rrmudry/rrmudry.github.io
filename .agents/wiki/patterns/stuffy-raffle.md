# Stuffy Adoption Raffle Pattern (`stuffy-raffle/`)

## Overview
A secure, fair classroom giveaway app (`stuffy-raffle/`) allowing signed-in `@orangeusd.org` students to spend up to 5 virtual raffle tickets across stuffed animals they want (stacked on one favorite or spread across multiple), paired with a teacher-only **Manage Stuffies**, **Live Submissions**, and **Fair Drawing Stage** workspace.

## Architecture & Security Decisions

### 1. Tamper-Proof Ticket Cap via `slots` List (`firestore.rules` Section 18)
Firestore CEL security rules cannot sum arbitrary map values (`tickets: { s01: 3, s02: 2 }`).
- **Pattern**: Store an authoritative `slots` array of stuffy ID strings (e.g. `["s01", "s01", "s02"]`) alongside the convenience `tickets` map and `totalTickets` integer.
- **Rules Enforcement**: `isValidRaffleEntry()` enforces:
  - `data.slots is list && data.slots.size() <= raffleMaxTickets() && data.slots.size() <= 10`
  - `data.totalTickets == data.slots.size()`
  - `isRaffleOpen()` checks `stuffy_raffle_config/settings.status == 'open'` (guarding both `!exists(...)` and `!('status' in get(...).data)` so a partial `settings` doc never evaluates `.status` as a CEL error/DENY).
- **Drawing Engine**: Builds each stuffy's ticket jar strictly from `entry.slots.slice(0, maxTickets)`, guaranteeing tampered maps can never grant extra chances.

### 2. Per-Document Catalog Storage + Static Fallback (`stuffy_raffle_items` + `stuffies.js`)
- Storing 10–30 compressed photos inside a single config document risks hitting Firestore's 1 MB document ceiling.
- **Pattern**: Each stuffy lives in its own `stuffy_raffle_items/{itemId}` document. In-app **Bulk Photo Upload** resizes images client-side on an HTML5 `<canvas>` (`maxDim = 720`, JPEG `0.78`, safely `< 85 KB` per doc).
- If `stuffy_raffle_items` is empty, the app falls back to `window.STUFFY_CATALOG` in `stuffy-raffle/stuffies.js` (which can also reference static files in `stuffy-raffle/images/`).

### 3. Privacy, Live Anonymous Tallies & Admin Listener Guard
- `stuffy_raffle_entries/{studentId}` (keyed by email prefix, never `auth.uid`) allows `get` and `create, update` only for `isStudentOwner(studentId)`. `list` is `isAdmin()` only.
- `stuffy_raffle_tallies/{uid}` (keyed by opaque `auth.uid`, restricted strictly to `{ slots, updatedAt }` with `slots.size() <= raffleMaxTickets()` and `isRaffleOpen()`) is readable by all `isSchoolUser()` accounts via `onSnapshot`. Students batch-write both docs on submit so per-item ticket & student counts update live for everyone with **zero PII exposure** and zero counter drift.
- `stuffy_raffle_config/draw_results` is readable by students **only** when `settings.showWinnersPublicly == true`.
- Real-time `onSnapshot` listeners on `stuffy_raffle_entries` and `draw_results` are attached **only** inside `if (state.isAdmin)` so student sessions never trigger `PERMISSION_DENIED` errors.

### 4. Fair Drawing Algorithm (`app.js`)
- Uses `window.crypto.getRandomValues` with rejection sampling (`cryptoRandomInt`) for zero modulo bias.
- Enforces **1 Win Max Per Student** (default ON) when building each stuffy's jar, plus per-stuffy `passedByStuffy` lists for **Pass / Redraw**.
- Supports **Live Projector Draw** (animated reel + mutable Web Audio fanfare + confetti), **Auto-Draw All (Fair Random Order)**, **Smart Max-Homes Order (Fewest Entrants First)**, **Second-Chance Bonus Draw** for 0-ticket stuffies, and **Period-by-Period Handout Checklist** with print CSS and CSV export.

### 5. Classroomscreen Live Ticket Counter Widget (`stuffy-raffle/melrose-widget.html`)
- Zero-scroll full-viewport (`100vh`) Classroomscreen `<iframe>` embed widget defaulting to `#18 Melrose the Cassowary Squishmallow` (`?stuffy=stuffy-18`, supports any stuffy ID and `?compact=1`).
- Streams live ticket count, students entered, popularity rank, and share of all tickets directly from anonymous `stuffy_raffle_tallies` via `onSnapshot` (zero PII, zero extra Firestore rules), with pop/chime animations on new tickets, High-Contrast Light/Dark toggle, root font scaling, and `signInWithPopup` + `?auth=1` fallback for iframe resilience.

## Verification Checklist
- `node --check stuffy-raffle/app.js` & `node --check stuffy-raffle/stuffies.js`
- `node scripts/audit-firestore-rules-coverage.js` (covers `stuffy_raffle_entries`, `stuffy_raffle_config`, `stuffy_raffle_items`, `stuffy_raffle_tallies`)
- `node scripts/audit-web-filter-cdn.js` (zero `unpkg.com`, zero Babel)
- Live student-token Firestore rules check (including negative controls for 6-slot tampering, PII writes on `stuffy_raffle_tallies`, cross-student reads/writes, listing `stuffy_raffle_entries`, and private `draw_results`).
