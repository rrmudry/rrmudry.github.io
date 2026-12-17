# Santa's Workshop: 4-Night Midnight Release Roadmap & Arcade Leaderboard Plan

> **Release Cadence:** Every night at **12:00 AM** — Mon → Tue (Dec 15), Tue → Wed (Dec 16), Wed → Thu (Dec 17), and Thu → Fri (Dec 18, Finale).
> **Goal:** Give players a fresh reason to log in every morning, shake up the solved 14-pad meta, and fuel a live competition with an arcade Top-10 Hall of Fame.

---

## 🏆 Feature 0 (Shipped in `v1.1`): Arcade Top-10 Leaderboard

### Player Experience
- **Retro Arcade Hall of Fame** visible from the Start Screen (`🏆 Top 10 Hall of Fame` button) and automatically displayed on Game Over.
- **Top-10 Entry Trigger:** When a run finishes and qualifies for the Top 10, an arcade **"NEW TOP-10 HIGH SCORE! ENTER YOUR INITIALS"** modal opens with 3 spinning letter slots (`A–Z`), supporting both keyboard typing and `▲ / ▼` click controls.
- **Columns Shown:** `RANK` · `NAME` · `WAVE` · `SCORE` · `MAP` (plus patch tag `v1.1`, `v1.2`, etc.).
- **Ranking:** Ranked by **Wave Reached (highest first)**, then **Score (highest first)** via `rankKey = wave * 100000000 + score`.

### 3-Letter Initials Profanity & Slur Filter (Dual-Layer)
- **Strict Format:** Exactly 3 uppercase letters `A–Z` (`^[A-Z]{3}$`). No numbers/symbols.
- **Curated Blocklist (~130+ 3-letter combos):** Blocks `ASS`, `NGR`, `JEW`, and common 3-letter profanity, racial/ethnic/religious/homophobic slurs, sexual/anatomical abbreviations, hate/self-harm acronyms, and phonetic workarounds.
- **Dual Enforcement:**
  1. **Client-side** (`src/game/Leaderboard.js`): Instant rejection with error banner.
  2. **Server-side** (`../firestore.rules`): Enforces `^[A-Z]{3}$`, numeric bounds on `wave`/`score`/`rankKey`, and rejects blocked initials at the database level.

### Firebase Architecture
- Isolated named Firebase app (`'santas-workshop'`) with **Anonymous Auth** so anyone can submit Top-10 scores with zero login friction.
- **Collection:** `santas_workshop_leaderboard/{entryId}`
  - `allow read: if true;`
  - `allow create: if request.auth != null && isValidSantaScore(request.resource.data);`
  - `allow update, delete: if isAdmin();`
- **Zero `unpkg.com`:** Uses the `firebase` npm package bundled cleanly by Vite into `dist/`.

---

## 📊 Player Feedback Audit (Why Upgrades Felt Too Easy & Wave 23 Was a Hard Wall)

Original `v1.0` numbers (`src/game/Config.js` & `src/game/WaveManager.js`):
- **Cost to max all 14 pads to Tier 3:** only **~5,460 Candy Gold**
- **Cumulative gold earned by Wave 10:** **8,298 Candy Gold** *(entire board maxed before Endless even started!)*
- **Cumulative gold earned by Wave 15:** **24,716 Candy Gold**
- **Cumulative gold earned by Wave 23:** **80,028 Candy Gold** *(players sat on ~74,500 unspendable gold while Wave 23's 503,220 HP overwhelmed the fixed Tier-3 DPS cap)*

### Rebalance (Implemented in `v1.1`)
1. **Earned Upgrades:** Raised Tier 2 & Tier 3 upgrade costs (~13,000 Candy Gold to max all 14 pads) and tapered Endless kill rewards (`reward: Math.min(1.35, 0.95 + extra * 0.025)`).
2. **Breaking Past Wave 23:** Added **Endless Overclock Ranks (`+1` to `+8`)** on maxed Tier-3 towers (`900 → 1,575 → 2,756...` Gold) granting `+22% damage`, `+7% fire rate`, and a spinning golden/violet/crimson halo.

---

## 🌙 4-Night Midnight Drop Schedule

### ✅ Night 1 — Tue Dec 15, 12:00 AM (`v1.1` — *Arcade Edition, Daily Maps & Economy Overhaul*) — BUILT ON `santas-workshop-midnight`
- [x] **🗺️ Daily Rotating Maps:** 5 handcrafted layouts & lighting themes auto-selected by day of week (Mon: *Whispering Pines*, Tue: *Candy Cane Switchback*, Wed: *Frostbite Spiral*, Thu: *Twin-Bridge Canyon*, Fri: *Krampus Gauntlet*) + `?map=mon|tue|wed|thu|fri` preview override.
- [x] **🏆 Arcade Top-10 Leaderboard** (live global Hall of Fame + 3-letter initials + dual client/Firestore profanity filter; `firestore.rules` deployed).
- [x] **⚖️ Economy & Upgrade Rebalance:** Steeper Tier 2/3 upgrade costs + tapered Endless gold.
- [x] **⚡ Endless Overclock Ranks (`+1` to `+8`):** Late-game Candy Gold sink to push past Wave 23.
- [x] **🛷 Active Ability: Santa's Sleigh Strike (`Q`):** 45s cooldown present carpet-bomb (wave-scaling AoE + 2.5s stun).
- [x] **⏩ 3× Speed Toggle** (`1x / 2x / 3x`) + **📜 Midnight Patch Notes Ribbon**.

### ⬜ Night 2 — Wed Dec 16, 12:00 AM (`v1.2` — *The 6th Tower Meta Shake-Up*) — NEXT TO BUILD
- **🗺️ Day 2 Map Rotation:** Switches automatically to *Frostbite Spiral* (`?map=wed`).
- **☕ New Tower #6: Hot Cocoa Cauldron (Support Aura — Hotkey `6`)**:
  - Boosts attack speed of all nearby towers (`+18% / +30% / +45%` across Tiers 1–3) and grants bonus Candy Gold after each wave.
  - **☃️ Snowman Melt Aura:** Its steaming warmth visibly **shrinks and melts Abominable Snowmen** (`evilSnowman`) as they pass through — scaling down their 3D model, dealing melt damage over time, and stripping their slow-immunity!
  - Forces real strategic trade-offs: sacrifice 1–2 damage pads to supercharge the surrounding cluster and melt Snowman waves!
- **❄️ Active Ability #2: North Pole Blizzard** (60s cooldown): Freezes the entire map for 3.5s and slows even `slowImmune` Frost Wraiths & Abominable Snowmen by 35%.
- **🎯 New Target Modes:** Add **"Air First"** and **"Armored"** to the tower inspector so players can counter late-game Blighted Raven swarms and Coal Golems.

### ✅ Night 3 — Thu Dec 17, 12:00 AM (`v1.3` — *Hot Cocoa, High Interest & The Nutcrawler*)
- [x] **☕ Tower #6: Hot Cocoa Cannon (`6`):** splash + scald tower, `2.4× / 2.7× / 3×` damage to `frozen` foes (Frost Wraith, Blizzard Bat, Abominable Snowman). Melted foes shrink, lose half their armor and can be slowed. (Replaces the support-aura cauldron idea above.)
- [x] **🚙 Call-In #2: The Nutcrawler (`E`):** elf war-jeep, unlocked on Wave 3, 4 levels, drives workshop → portal → home.
- [x] **🏦 Candy Bank Interest:** 8% of saved Candy Gold at each wave clear, capped at `60 + 25 × wave`.
- [x] **🎀 New Thursday map:** *Peppermint Crossroads* (`?map=thu`). *Twin-Bridge Canyon* is unused and still previewable at `?map=twin`.
- [x] **🔥 Burn fix:** burn damage no longer depends on frame rate (Candy Cane Ballista burn retuned to `40 / 60` to keep its strength).
- [x] **🎬 Trailer:** `trailer/generate-trailer-v1.3.mjs`.

**Moved to the backlog:** Soot Saboteur, Toybox Piñata Golem, early-wave bonus, Golden Wonder Aura, Blizzard ability, "Air First"/"Armored" target modes.

### ⬜ Night 4 — Fri Dec 18, 12:00 AM (`v1.4` — *Friday Championship Finale*)
- **🗺️ Day 4 Map Rotation:** Switches automatically to *Krampus Gauntlet* (`?map=fri`).
- **👑 Hall of Fame Crowns & Run Cards:** Top 3 leaderboard slots display animated Gold/Silver/Bronze crowns; Game Over includes a **Copy Run Summary** button (Wave, Score, Towers Built, Patch) for flexing in chat.
- **🔧 Emergency Workshop Repair:** Once per 3 waves, spend escalating Candy Gold (`600 → 1,000 → 1,500`) to repair `+3 Workshop HP` — creating tense clutch saves at Wave 25+.
- **🔥 Krampus Boss Enrage & Golden Present Drop:** Krampus bosses drop a clickable **Golden Present** on death (+350 Gold or instant ability cooldown reset) and roar with a visual shockwave at 50% HP.
- **⚔️ Optional "Hardcore Gauntlet" Toggle:** 10 Workshop HP, +25% Score multiplier for players chasing the #1 Friday crown.
