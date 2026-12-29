# Santa's Workshop: Siege of Krampus (`Santas_Workshop/`)

> **Tags**: `game`, `tower-defense`, `three.js`, `vite`, `web-audio`, `firestore`, `leaderboard`, `trailer`, `puppeteer`, `ffmpeg`
> **Last Updated**: 2026-12-16 (v1.3)

## Shipping
- Vite app. The site links to `Santas_Workshop/dist/index.html`, so **run `npm run build` and commit `dist/`** (old hashed assets are deleted by the build; commit the deletions too).
- The short trailer address `rrmudry.github.io/Santas_Workshop` serves the unbuilt source page, so an inline script in `index.html` redirects it to `dist/` on github.io. Keep it.
- Nightly plan: `Santas_Workshop/MIDNIGHT_ROADMAP.md`. Version text: `PATCH_INFO` in `src/game/Config.js`.
- `getActiveMap()` picks the map by weekday. Preview any map with `?map=mon|tue|wed|thu|fri|twin`.

## Where things live
- `src/game/Config.js`: all numbers (maps, towers, enemies, interest, Nutcrawler tiers and weapons).
- Adding a tower: `TOWER_TYPES` + `TOWER_ORDER` (hotkey comes from config), `buildTowerModel` / `animateTowerIdle`, a branch in `GameEngine.onTowerFire`, a projectile style and impact in `Effects.js`, `playShoot` / `playImpact`, and the test fire in `ModelPreviewer.js`.
- `src/entities/BakedMesh.js` (`PropBuilder`): bakes colored primitives into vertex colors, so a detailed prop costs 1–2 draw calls. Use it for new models.
- `src/entities/Nutcrawler.js`: the jeep. Follows a rounded route with sine swerve; body rides on underdamped heave/pitch/roll springs stepped at 1/90 s (stable at 3× speed). One instance is reused; call `cancel()` on restart.
- The jeep in the Armory is a real `Nutcrawler` in `showroom()` mode with no-op damage hooks, so new weapons and levels show up there automatically.
- Elf voices: `SoundManager.playElfHoller(kind, pitch, delay)` is a small vowel synth (`HOLLERS` table), max 3 at once. `Nutcrawler.hollerRandom()` is a private random stream so chatter doesn't change battles or trailer shots.
- Music (`SoundManager.js`): 128 BPM Festival EDM Carol of the Bells sequencer modeled on `trailer/dubstep-score.wav` (sample-accurate lookahead scheduler, four-on-the-floor kick with sidechain bus, octave-bouncing saw/sub bass, festival claps, sleigh-bell offbeats, pumping supersaw chords, soaring lead, shimmer reverb). Call `setWaveActive(active, isBoss)` to shift between breezy prep breakdown, full wave drop (with drop impact), and boss finale intensity.
- Self-crossing maps: set `crossing: { x, z, radius }` in the map for the peppermint plaza, round road joints, and no curbs on the road.
- Call-in buttons sit in `#call-ins` (bottom left, above the dock under 1336 px wide) so the top bar stays on one row at 1366 px.

## Gotchas
- Damage per frame must pass `isTick = true` to `Enemy.takeDamage`, or the 1-damage minimum makes it scale with frame rate.
- Enemy prototypes share materials, so tinting one enemy tints them all. Scale or add particles instead.
- Map pads need about 3.1 units from the road centerline and 4 units from each other.
- Don't submit test scores: the leaderboard is live. Block `firestore.googleapis.com` in test browsers.

## Trailers (`trailer/generate-trailer-v1.3.mjs`)
- `node trailer/generate-trailer-v1.3.mjs` renders 1080p60 (about 10 minutes). `PREVIEW=3.2,17 PREVIEW_DIR=/tmp/x node …` renders stills in seconds, and adding `AUDIO=1` (optionally `STEM=music|sfx`) writes the mix.
- Fully deterministic: the page is frozen at load and `Math.random` is seeded only while simulating, so previews match the final video. A gameplay change reshuffles the battle, so re-preview first.
- Game sounds are logged during the render, then fired through the real `SoundManager` using `OfflineAudioContext.suspend()`. Scheduling them ahead of time breaks their echo/feedback nodes.
- Reviews come from fictional characters, not real leaderboard players. Keep the MP4 under GitHub's 100 MB limit.

## Cel-Shaded Edition (`Santas_Workshop_Cel/`)
- Separate copy of v1.4 in the hard two-tone style; it ships its own `dist/`. Game changes must be made in both folders. Both share the live leaderboard and `sw_*` saved settings.
- `src/scene/CelShading.js` overwrites `THREE.ShaderChunk.lights_fragment_begin` (plus the maps, end and fog chunks), so every Lambert and Standard material turns two-tone with no per-model work. This trick restyles any existing Three.js module build.
- The hemisphere light carries the lit and shadow colors to the shader; directional light 0 is the only key light (three lists shadow casters first).
- Keep the snow a mid pastel (`groundColor`): near-white ground hides drifts, snowballs and glows.
- `RoundShapes.js` adds sides to visible round parts in High mode only.
