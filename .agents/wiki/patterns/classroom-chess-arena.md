# Classroom Chess Arena (`chess/`)

## Overview
`chess/index.html` is a multi-mode Chess Arena modeled after Broadside (`battleship/`) for open, login-free multiplayer alongside single-player AI and local pass-and-play:
1. **Open Online Match Lobby (`Anonymous Auth + Firestore chess_games`)**:
   - **No Google Login Required**: Uses Firebase Anonymous Auth on an **isolated named app (`'chess'`)** (`firebase.initializeApp(CONFIG, 'chess')`) so guest auth never collides with the default app's `@orangeusd.org` Google Sign-In used by labs and Bell-Ringer.
   - **Open Lobby + 5-Character Room Codes**: Players enter a display name (persisted in `localStorage`), pick a time control (`3m`, `5m`, `10m`, or `Casual`), and click **Start a New Game** to create `chess_games/{CODE}` (`ABCDEFGHJKMNPQRSTUVWXYZ23456789`). A second player on any device can click **Join** in the live **Open Games** list or enter the 5-letter room code directly.
   - **Waiting Room, Heartbeat & Auto-Resume**: Waiting rooms display the 5-letter code, Copy Code button, and Cancel button; active games refresh `lastSeen.host` / `lastSeen.guest` every 15s (pruning stale open hosts after 60s and stale live boards after 180s). Active players automatically resume if they reload their tab (`chess_active_game` in `localStorage`).
   - **In-Place Rematch & Live Games Watch**: Spectators or returning players can **Watch** or **Resume** active games from the **Live Games** card. Clicking **Rematch** updates the same `chess_games/{code}` document atomically (`round` increments, `white` and `black` swap, `moves: []`, `seq: 0`, clocks reset).
2. **Single Player vs. Chessbot**: 4 difficulty tiers (`easy` Rookie, `medium` Club, `hard` Tactician, `master` Master) powered by Alpha-Beta pruning and Piece-Square Tables.
3. **Two Players on 1 Device**: Pass-and-play mode with configurable digital chess clocks (`3m`, `5m`, `10m`, `Untimed`).

## Key Architectural Patterns & Gotchas

### 1. Privacy Isolation: `chess_games/{code}` vs. Legacy `chess_matches` / `chess_players`
Live Firestore still holds historical `chess_players` and `chess_matches` documents containing `@orangeusd.org` student names, IDs, and class periods.
- **Rule**: Anonymous users must NEVER read legacy student-PII collections. Keep `chess_players` and `chess_matches` restricted to `isSchoolUser()` / `isAdmin()` (Section 13 of `firestore.rules`) and use the dedicated `chess_games/{gameId}` collection (Section 16) for all anonymous open-lobby gameplay.

### 2. Firestore No-Nested-Arrays Rule (Flat Algebraic Move Replay)
Firestore rejects nested 2D arrays (`[[...]]`). Never store the 8×8 `board` matrix or `[r, c]` coordinate arrays inside `moves` in `chess_games/{code}`.
- **Solution**: Store `moves` as an array of flat objects with algebraic square strings:
  `{ from: 'e2', to: 'e4', promo: null, san: 'e4', by: 'w', at: 17938... }`
- On every `onSnapshot` update, replay `moves` from `ChessEngine.createGame()` via `ChessEngine.makeMove(st, ChessEngine.parseSq(m.from), ChessEngine.parseSq(m.to), m.promo || 'q')`.

### 3. Mock Two-Tab Testing Dot-Path Updates
In `chess/js/mock-firebase.js` (`?mock=1&user=NAME`), `DocRef.update()` must apply nested dot-paths (e.g., `'lastSeen.host'`, `'lastSeen.guest'`) via `setPath()` rather than shallow object spread, or heartbeats and join updates corrupt nested objects during two-tab local tests.

### 4. Chromebook Viewport Height Fit & Non-Destructive Square Selection
- Constrain `.board-frame` with `max-width: min(520px, max(280px, calc(100vh - 13.5rem)))` so the top player bar, 8×8 board, and bottom player bar fit cleanly inside a 1366×768 Chromebook viewport without vertical scrolling.
- When selecting or dragging a square (`selectSquare`), update `.selected`, `.legal-move`, and `.legal-capture` classes in-place (`updateBoardSelectionClasses()`) rather than rebuilding `boardGrid.innerHTML` mid-click/drag.
