# 🎄 Santa's Workshop: Siege of Krampus

A free 3D tower defense game that runs in the browser. Krampus and his army are marching on the workshop. Build festive towers, save your Candy Gold, and call in a jeep full of heavily armed elves.

**▶ Play: https://rrmudry.github.io/Santas_Workshop/**

![Towers and the Nutcrawler fighting Abominable Snowmen on the Peppermint Crossroads map](docs/screenshot.jpg)

Current version: **v1.4** · [Watch the trailer](trailer/santas-workshop-trailer-frozen-lake.mp4) · [Release plan and backlog](MIDNIGHT_ROADMAP.md)

## How to play

1. Press **Defend the Workshop** and pick a map from the gallery.
2. Pick a tower and click a glowing pad to build it.
3. Press **Start Wave**. Enemies follow the road from the portal to the workshop.
4. Spend Candy Gold on more towers and upgrades, or save it to earn interest.
5. Survive 10 waves to win, then keep going in Endless mode for a spot in the Top 10.

The workshop has 20 health. Most enemies that get through take 1 or 2. Krampus takes 5, and he shows up every fifth wave.

### Controls

| Key | Action |
|---|---|
| `1`–`6` | Choose a tower |
| `Q` | Aim Santa's Sleigh Strike, then click the road |
| `E` | Launch the Nutcrawler (from wave 3) |
| `G` | Place a Snow Globe Snare on the road |
| `Space` | Pause |
| `P` | Open the 3D Armory |
| `R` | Reset the camera |
| `N` | Music on or off |
| `M` | Sound effects on or off |
| `Esc` | Cancel |

Drag to turn the camera and scroll to zoom. Click a tower to upgrade or sell it. The buttons along the top set the speed (1×, 2×, 3×) and the graphics quality. Use **Fast** on Chromebooks.

## Towers

Every tower has three tiers. The mortar, ballista and howitzer also gain crew as they level up: snowmen (and a yeti), elves and nutcrackers.

| Key | Tower | Cost | Good at |
|---|---|---|---|
| `1` | ⛄ Snowball Mortar | 75 | Splash damage and slowing. Can't hit flying enemies |
| `2` | 🍬 Candy Cane Ballista | 65 | Fast shots, critical hits and flying enemies |
| `3` | 🎄 Tinsel Tesla Tree | 110 | Lightning that jumps between enemies |
| `4` | 🔮 Ornament Frost-Globe | 95 | Slowing everything nearby |
| `5` | 🪖 Nutcracker Howitzer | 125 | Long range, heavy damage and armored enemies |
| `6` | ☕ Hot Cocoa Cannon | 100 | Melting frozen enemies (marked 🧊) for up to 3× damage |

**Overclock:** once a tower reaches tier 3, you can pay to boost its damage and fire rate. The boost fades during combat.

**Accessories:** after every third wave, choose 1 of 3 accessories and attach it to a tower. Each tower holds three, and copies of the same accessory add together.

**Selling** returns 75% of the Candy Gold spent on building and upgrading the tower. Its accessories are lost.

## Call-ins

Both call-ins have four levels and a cooldown.

- **🛷 Santa's Sleigh Strike (`Q`)** drops a line of exploding presents along the road and stuns what it hits.
- **🔮 Snow Globe Snare (`G`)** costs 60 Candy Gold. Drop it on the road and it traps up to 3 enemies, one at a time, for 3 seconds each. Big enemies shrink to fit, and Krampus cracks it after half the time. Up to 3 can be on the road at once.
- **🚙 The Nutcrawler (`E`)** is a tank-treaded jeep with a driver and three or four gunners. It drives from the workshop to the portal and back, ramming enemies and firing candy cane bazookas, gumdrop gatlings, ornaments and fruitcake.

## Candy Bank

Unspent Candy Gold earns **8% interest** each time you clear a wave. The most you can earn is 60 plus 25 for each wave number, so the limit is 85 on wave 1 and 310 on wave 10. The number beside your gold shows what you'll earn next.

## Maps

Players pick any map from the gallery on the start screen. The Frozen Lake is the featured card. If they don't pick one, the game loads today's map, which depends on the day of the week on the player's device. Each map has its own Top 10.

| Today's map on | Map | Open it directly |
|---|---|---|
| Monday | Whispering Pines | `?map=mon` |
| Tuesday, Wednesday, Saturday | Frostbite Canyon | `?map=wed` |
| Thursday | Peppermint Crossroads | `?map=thu` |
| Friday | Frozen Lake | `?map=lake` |
| Sunday | Krampus Gauntlet | `?map=fri` |
| Gallery only | Candy Cane Switchback | `?map=tue` |
| Gallery only | Twin-Bridge Canyon | `?map=twin` |

**Frozen Lake** has two roads. Enemies take the shortcut across the ice until a heavy one (Coal Golem, Abominable Snowman or Krampus) walks on it. The ice cracks, then breaks, and that enemy floats frozen in a block of ice. Anyone else who walks into the hole gets frozen too, and everyone else takes the long way until the hole freezes over 22 seconds later. Towers can't go on the ice, but three snowy islands sit close enough to hit enemies on it.

The gallery posters are in `public/maps/`.

## Run it on your computer

You need [Node.js](https://nodejs.org/). From this folder:

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:5173.

> **The leaderboard is live, even when you run the game locally.** Don't submit initials while testing.

## Publish a change

The website serves the built copy in `dist/`, not the source files. Changes to `src/` or `index.html` don't appear online until you rebuild.

1. Run the build:

   ```bash
   npm run build
   ```

2. Commit the source **and** everything in `dist/`, including the old files the build removed.
3. Push to `main`. GitHub Pages usually updates within a couple of minutes.

The short address (`/Santas_Workshop/`) loads this folder's `index.html`, which sends players on to `dist/`. Keep that redirect script.

## Where things are

| Path | What's in it |
|---|---|
| `src/game/Config.js` | Every number: towers, enemies, maps, accessories, interest and Nutcrawler levels |
| `src/game/GameEngine.js` | Main game loop, input, combat and rewards |
| `src/game/WaveManager.js` | The 10 designed waves and the Endless generator |
| `src/game/Effects.js` | Projectiles, explosions and particles |
| `src/game/FrozenLake.js`, `SnowGlobes.js` | The lake's thin ice and the Snow Globe Snare |
| `src/game/Leaderboard.js` | Top 10 scores and the initials filter |
| `src/entities/` | Towers, enemies, elves, the Nutcrawler and Santa's sleigh team |
| `src/entities/CombineMeshes.js`, `EnemyCrowd.js`, `ModelDetail.js` | What keeps big waves smooth: pieces joined together, enemies drawn as crowds, and simpler models in Fast mode |
| `src/scene/WorldBuilder.js` | Roads, trees, workshop and portal |
| `src/audio/SoundManager.js` | Music, sound effects and elf voices, all generated in code |
| `src/ui/` | On-screen panels and the 3D Armory |
| `trailer/` | Trailer generators, finished videos, thumbnails and social images |

For most balance changes, `Config.js` is the only file you need. When you release a new version, update `PATCH_INFO` at the top of it, since the in-game patch notes come from there.

Built with [Three.js](https://threejs.org/), [Vite](https://vite.dev/) and Firebase (leaderboard only).

## Make the trailer

The trailer is rendered from the real game, with its own music and sound effects. It films the copy in `dist/`, so build first. Install the packages in the repo's main folder and in `trailer/`, then run this from the `Santas_Workshop` folder:

```bash
node trailer/generate-trailer-frozen-lake.mjs
```

The full 74-second video takes about 20 minutes and **replaces the existing Frozen Lake video and thumbnail**. To check a few still frames in seconds instead, list the moments you want, counted in seconds:

```bash
PREVIEW=3,17,23 PREVIEW_DIR=/tmp/trailer-preview node trailer/generate-trailer-frozen-lake.mjs
```

The YouTube title, description and chapters are in `trailer/youtube-description-frozen-lake.txt`. `generate-trailer-new-crews.mjs` remakes the previous trailer about the tower crews.

`generate-trailer-v1.3.mjs` remakes the older v1.3 trailer. It films the original towers, which you can still see in the game by adding `?towers=old` to the address.
