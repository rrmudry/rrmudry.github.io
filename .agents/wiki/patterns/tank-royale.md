# Tank Royale Standalone (`tank-royale/`)

## Overview
Standalone classroom big-screen Battle Royale tank game spun out from Launch Party (`launch/`). Students join on phones or Chromebooks at `tank-royale/index.html` using a 4-letter room code (anonymous Firebase sign-in), while the teacher hosts the 60fps canvas arena on the projector at `tank-royale/host.html`.

## Architecture & Firebase Namespaces
- **Firestore** (`firestore.rules`):
  - `tank_rooms/{code}`: Admin-only writes; any signed-in client can `get`. Stores room state (`status`, `phase`, `mode`, `round`, `total`, `roundId`, `countdownEndsAt`, `level`, `teams`, `results`, `scores`, `ranks`, `kicked`, `alive`).
  - `tank_rooms/{code}/players/{uid}`: Owner-only read/create/update/delete validated by `isValidTankPlayer` (`name`, `avatar`, `joinedAt`, optional `rolePref` in `'any' | 'driver' | 'gunner'`), only while room is `open` and player is not in `kicked`.
- **Realtime Database** (`database.rules.json`):
  - `tank_live/{code}/{uid}`: Ultra-lightweight `{ x, y, f, a? }` payloads throttled to ~15 Hz (`68 ms`) with immediate flush on fire/release.

## Key Features
1. **3-Second Map-Load Countdown (`COUNTDOWN_SEC = 3.0`)**:
   - Arena loads with all tanks spawned in position, pulsing golden/color spotlight rings around human tanks, and a large center `3 → 2 → 1 → GO!` overlay (`FIND YOUR TANK!` / `FIND YOUR CREW TANK!`).
   - Hull movement, shooting, bot AI, and storm shrinking remain paused during countdown; human gunners can wiggle their turret to visually confirm which tank is theirs, and early fire taps are absorbed so nobody misfires on `GO!`.
   - Player phones sync via `room.countdownEndsAt` to show a matching countdown banner.
2. **Solo & 2-Player Co-op Crew Mode (`driver` + `gunner`)**:
   - **Host lobby** toggles between `⚔️ Solo Royale` and `🤝 Co-op Crew (Driver + Shooter)`, with live team cards, `🔀 Shuffle Teams`, role-preference matching, Bot Co-Pilot fallback for odd player counts, and optional round-to-round Driver ↔ Shooter role swapping.
   - **Engine (`js/tanks.js`)**: Separates hull driving (`driverUid` → `x, y`) from turret aiming & firing (`gunnerUid` → `a, f`, with stick/WASD aim fallback). Crew members share tank placement, kills, and leaderboard points.
   - **Dedicated Phone/Chromebook Controllers (`js/player.js`)**:
     - Solo: dual left drive stick + right aim dial/fire + WASD/Mouse/Space.
     - Co-op Driver: oversized centered drive stick + WASD/Arrows (no fire button).
     - Co-op Shooter: oversized centered 360° aim dial with glowing turret needle + large red FIRE button + Mouse/Space/WASD-aim.
3. **5 Arenas**: `Bunker Bash`, `Ricochet Arena` (2× bounce), `Storm Showdown` (fast storm), `Crossroads Fortress`, and `Factory Maze` (2× bounce).
4. **Local Multi-Tab Testing**: Append `?mock=1&user=rmudry` on `host.html` and `?mock=1&signedout=1&code=XXXX` on `index.html` to test via `localStorage` without touching live Firebase.
