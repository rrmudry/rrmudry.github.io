export const PATCH_INFO = {
  version: 'v1.4',
  dateLabel: 'Midnight Drop #4',
  title: 'The Frozen Lake',
  highlights: [
    '🧊 New Map: Frozen Lake — two roads! Enemies cut across the ice until a heavy one crashes through and gets frozen in a block of ice.',
    '🔮 New Trap: Snow Globe Snare (G) — drop it on the road to trap enemies inside. Big ones shrink to fit!',
    '🗺️ Pick any map from the new map gallery. Each map has its own Top 10.',
    '🛷 A brand-new Santa, sleigh and reindeer team, plus separate Music (N) and Sounds (M) switches.'
  ]
};

export const GAME_CONFIG = {
  startingGold: 260,
  startingHealth: 20,
  sellRefundRatio: 0.75,
  earlyWaveBonusPerSec: 2,
  maxStandardWaves: 10,
  // Candy Bank: saved gold earns interest each time a wave is cleared
  interest: {
    rate: 0.08,
    capBase: 60,
    capPerWave: 25
  },
  powerups: {
    everyNRounds: 3,
    choicesCount: 3,
    maxPerTower: 3
  },
  overclock: {
    baseCost: 850,
    costMult: 1.65,
    dmgBonusPerRank: 0.20,
    rateBonusPerRank: 0.06,
    maxRank: 8,
    boostAmount: 1.0,
    decayPerSec: 0.032,
    holdSeconds: 3.0
  },
  sleighStrike: {
    testNoCooldown: false,
    cooldown: 45,
    radius: 5.2,
    baseDamage: 240,
    stunDuration: 2.5,
    tiers: [
      {
        level: 1,
        name: "Santa's Sleigh",
        cost: 0,
        presents: 7,
        runLength: 10.5,
        blastRadius: 3.2,
        baseDamage: 240,
        stunDuration: 2.5,
        cooldown: 45,
        reindeer: 2
      },
      {
        level: 2,
        name: 'Turbo Reindeer',
        cost: 350,
        presents: 9,
        runLength: 12.5,
        blastRadius: 3.5,
        baseDamage: 380,
        stunDuration: 3.0,
        cooldown: 38,
        reindeer: 4
      },
      {
        level: 3,
        name: 'Heavy Present Barrage',
        cost: 750,
        presents: 12,
        runLength: 15.0,
        blastRadius: 3.9,
        baseDamage: 580,
        stunDuration: 3.6,
        cooldown: 32,
        reindeer: 4
      },
      {
        level: 4,
        name: 'Hyper-Sleigh',
        cost: 1400,
        presents: 16,
        runLength: 18.0,
        blastRadius: 4.4,
        baseDamage: 900,
        stunDuration: 4.2,
        cooldown: 25,
        reindeer: 6
      }
    ]
  },
  // Call-in: tank-treaded elf war-jeep that tears out of the workshop and back
  // Snow Globe Snare: bought one at a time, placed on the road, traps walking enemies
  snowGlobe: {
    cost: 60,
    maxOnRoad: 3,
    charges: 3,          // enemies it can trap before it shatters
    holdSec: 3,          // time a trapped enemy spends shaken in the globe (bosses get 55%)
    chillSec: 5,         // counts as frozen (Hot Cocoa bonus) for this long after it's caught
    rearmSec: 1.1,       // pause between catches
    catchRadius: 1.3,
    immuneSec: 2.5,      // a released enemy can't be caught again right away
    minSpacing: 2.4
  },
  // Frozen Lake: what happens when the shortcut ice breaks
  lakeIce: {
    breakAfter: [2.5, 7],   // a heavy enemy walks this far onto the ice before it gives way
    cubeHeavySec: 8,        // heavy enemy stuck in an ice cube (Krampus gets half)
    cubeLightSec: 4,        // anyone else who walks into the open hole
    holeRadius: 1.5,
    refreezeSec: 22         // the hole freezes over again after this long
  },
  nutcrawler: {
    unlockWave: 3,
    tiers: [
      {
        level: 1,
        name: 'The Nutcrawler',
        cost: 0,
        crew: ['bazooka', 'gumdrop', 'ornament'],
        cooldown: 70,
        speed: 10.5,
        ramDamage: 85,
        weaponMult: 1.0,
        stunDuration: 0.9
      },
      {
        level: 2,
        name: 'Fruitcake Edition',
        cost: 450,
        crew: ['bazooka', 'gumdrop', 'ornament', 'fruitcake'],
        cooldown: 62,
        speed: 11.0,
        ramDamage: 130,
        weaponMult: 1.35,
        stunDuration: 1.1
      },
      {
        level: 3,
        name: 'Double Espresso',
        cost: 950,
        crew: ['bazooka', 'gumdrop', 'bazooka', 'fruitcake'],
        cooldown: 54,
        speed: 11.8,
        ramDamage: 200,
        weaponMult: 1.9,
        stunDuration: 1.3
      },
      {
        level: 4,
        name: 'Sugar Rush Supreme',
        cost: 1700,
        crew: ['bazooka', 'gumdrop', 'bazooka', 'gumdrop'],
        cooldown: 45,
        speed: 12.6,
        ramDamage: 320,
        weaponMult: 2.7,
        stunDuration: 1.6
      }
    ],
    weapons: {
      bazooka: { label: 'Candy Cane Bazooka', damage: 62, splash: 1.9, rate: 0.95, range: 9.0, speed: 17, arc: 0.6, pierce: 0.45 },
      gumdrop: { label: 'Gumdrop Gatling', damage: 9, splash: 0, rate: 8.0, range: 7.5, speed: 30, arc: 0.1, pierce: 0.2 },
      ornament: { label: 'Ornament Launcher', damage: 40, splash: 2.1, rate: 0.9, range: 8.0, speed: 14, arc: 1.8, pierce: 0.3 },
      fruitcake: { label: 'Fruitcake Mortar', damage: 105, splash: 2.4, rate: 0.5, range: 10.0, speed: 12, arc: 3.2, pierce: 0.8 }
    }
  }
};

export const DAILY_MAPS = {
  mon: {
    id: 'whispering-pines',
    dayKey: 'mon',
    dayLabel: 'Monday Classic',
    name: 'Whispering Pines',
    subtitle: 'Classic North Pole S-Bend Valley',
    pitch: 'The original winding valley. Learn the ropes, then chase a high score.',
    theme: {
      skyColor: 0x0b162c,
      fogColor: 0x0d1b36,
      aurora1: 0x34d399,
      aurora2: 0x38bdf8,
      groundColor: 0xe8f3ff
    },
    waypoints: [
      { x: -20, z: -10 },
      { x: -10, z: -10 },
      { x: -10, z: 4 },
      { x: -1, z: 4 },
      { x: -1, z: -8 },
      { x: 9, z: -8 },
      { x: 9, z: 6 },
      { x: 18.5, z: 6 }
    ],
    pads: [
      { id: 0, x: -14.5, z: -6.2 },
      { id: 1, x: -14.0, z: 0.4 },
      { id: 2, x: -13.2, z: 6.2 },
      { id: 3, x: -5.5, z: -6.2 },
      { id: 4, x: -5.5, z: -0.2 },
      { id: 5, x: -5.5, z: 7.6 },
      { id: 6, x: -5.2, z: -12.0 },
      { id: 7, x: 4.0, z: -11.6 },
      { id: 8, x: 4.0, z: -4.0 },
      { id: 9, x: 4.0, z: 2.0 },
      { id: 10, x: 4.2, z: 7.6 },
      { id: 11, x: 13.0, z: -4.2 },
      { id: 12, x: 13.0, z: 2.0 },
      { id: 13, x: 13.5, z: 9.8 }
    ]
  },
  tue: {
    id: 'candy-cane-switchback',
    dayKey: 'tue',
    dayLabel: 'Tuesday Map',
    name: 'Candy Cane Switchback',
    subtitle: 'Peppermint Twilight Hairpin Pass',
    pitch: 'Two long straightaways and a hairpin turn: perfect for long-range towers.',
    theme: {
      skyColor: 0x1a1030,
      fogColor: 0x1e1338,
      aurora1: 0xf472b6,
      aurora2: 0x38bdf8,
      groundColor: 0xf1effc
    },
    waypoints: [
      { x: -20, z: -10 },
      { x: 11, z: -10 },
      { x: 11, z: -2 },
      { x: -13, z: -2 },
      { x: -13, z: 7 },
      { x: 18.5, z: 7 }
    ],
    pads: [
      { id: 0, x: -14.0, z: -6.0 },
      { id: 1, x: -6.5, z: -6.0 },
      { id: 2, x: 0.5, z: -6.0 },
      { id: 3, x: 6.8, z: -6.0 },
      { id: 4, x: 15.0, z: -6.0 },
      { id: 5, x: -9.0, z: 2.5 },
      { id: 6, x: -2.0, z: 2.5 },
      { id: 7, x: 5.0, z: 2.5 },
      { id: 8, x: 12.0, z: 2.5 },
      { id: 9, x: -17.0, z: 2.5 },
      { id: 10, x: -5.5, z: 10.8 },
      { id: 11, x: 2.0, z: 10.8 },
      { id: 12, x: 9.5, z: 10.8 },
      { id: 13, x: 1.5, z: -13.6 }
    ]
  },
  wed: {
    id: 'frostbite-canyon',
    dayKey: 'wed',
    dayLabel: 'Wednesday Map',
    name: 'Frostbite Canyon',
    subtitle: 'Glacial Switchback & Central Chokepoint',
    pitch: 'The road doubles back through a central chokepoint. Guard the middle!',
    theme: {
      skyColor: 0x061b2e,
      fogColor: 0x082238,
      aurora1: 0x22d3ee,
      aurora2: 0x818cf8,
      groundColor: 0xe0f5ff
    },
    waypoints: [
      { x: -20, z: 6 },
      { x: -13, z: 6 },
      { x: -13, z: -9 },
      { x: 10, z: -9 },
      { x: 10, z: -2 },
      { x: -5, z: -2 },
      { x: -5, z: 6 },
      { x: 18.5, z: 6 }
    ],
    pads: [
      { id: 0, x: -17.0, z: 0.5 },
      { id: 1, x: -17.0, z: -5.5 },
      { id: 2, x: -9.0, z: -5.5 },
      { id: 3, x: -1.5, z: -5.5 },
      { id: 4, x: 5.5, z: -5.5 },
      { id: 5, x: -9.0, z: 2.0 },
      { id: 6, x: -1.0, z: 2.0 },
      { id: 7, x: 5.5, z: 2.0 },
      { id: 8, x: 12.0, z: 2.0 },
      { id: 9, x: -9.0, z: 9.8 },
      { id: 10, x: 0.5, z: 10.0 },
      { id: 11, x: 8.0, z: 10.0 },
      { id: 12, x: 14.2, z: -5.5 },
      { id: 13, x: -1.5, z: -12.8 }
    ]
  },
  lake: {
    id: 'frozen-lake',
    dayKey: 'lake',
    dayLabel: 'Friday Map',
    name: 'Frozen Lake',
    subtitle: 'Thin Ice Shortcut',
    pitch: 'Two roads! Enemies take the shortcut across the ice until a heavy one crashes through and gets frozen in a block of ice.',
    isNew: true,
    theme: {
      skyColor: 0x09182f,
      fogColor: 0x0b1f3d,
      aurora1: 0x7dd3fc,
      aurora2: 0xc084fc,
      groundColor: 0xeef6ff
    },
    // The road splits at waypoint `fork` and joins again at `merge`. The main road goes the
    // long way around the lake; the shortcut runs straight across the ice. Heavy enemies
    // break the ice, and while it's broken everyone else has to go around.
    lake: {
      x: -1, z: -3.5, rx: 7.6, rz: 6.5,
      islands: [{ x: -4.5, z: -7.6, r: 1.7 }, { x: 2.5, z: -7.6, r: 1.7 }, { x: -1, z: 1.0, r: 1.7 }]
    },
    shortcut: { fork: 2, merge: 5 },
    waypoints: [
      { x: -20, z: 10 },
      { x: -10, z: 10 },
      { x: -10, z: -3 },
      { x: -10, z: -11 },
      { x: 8, z: -11 },
      { x: 8, z: -3 },
      { x: 8, z: 10 },
      { x: 14, z: 10 },
      { x: 14, z: -4 },
      { x: 18.5, z: -4 }
    ],
    pads: [
      { id: 0, x: -4.5, z: -7.6 },
      { id: 1, x: 2.5, z: -7.6 },
      { id: 2, x: -6.2, z: 4.0 },
      { id: 3, x: -1.0, z: 1.0 },
      { id: 4, x: 4.4, z: 4.0 },
      { id: 5, x: -4.0, z: 7.8 },
      { id: 6, x: 2.0, z: 7.8 },
      { id: 7, x: -14.0, z: 5.0 },
      { id: 8, x: -14.0, z: -2.5 },
      { id: 9, x: -14.0, z: -9.5 },
      { id: 10, x: -4.5, z: -14.2 },
      { id: 11, x: 3.0, z: -14.2 },
      { id: 12, x: 11.0, z: 5.0 },
      { id: 13, x: 11.0, z: -5.5 },
      { id: 14, x: 17.2, z: 3.0 },
      { id: 15, x: 17.0, z: 10.4 }
    ]
  },
  thu: {
    id: 'peppermint-crossroads',
    dayKey: 'thu',
    dayLabel: 'Thursday Map',
    name: 'Peppermint Crossroads',
    subtitle: 'The Gift-Bow Loop',
    pitch: 'The road crosses itself at the peppermint plaza, so towers there hit enemies twice.',
    theme: {
      skyColor: 0x1b0f26,
      fogColor: 0x23132f,
      aurora1: 0xfb7185,
      aurora2: 0x34d399,
      groundColor: 0xfbeef2
    },
    // The road crosses itself here: marked with a giant peppermint plaza
    crossing: { x: -5, z: 0, radius: 2.5 },
    waypoints: [
      { x: -20, z: 8 },
      { x: -13, z: 8 },
      { x: 3, z: -8 },
      { x: -13, z: -8 },
      { x: 3, z: 8 },
      { x: 11, z: 8 },
      { x: 11, z: -4 },
      { x: 18.5, z: -4 }
    ],
    pads: [
      { id: 0, x: -5.0, z: -4.9 },
      { id: 1, x: -9.6, z: 0.0 },
      { id: 2, x: -13.6, z: -3.2 },
      { id: 3, x: -14.0, z: 3.0 },
      { id: 4, x: -5.0, z: 5.0 },
      { id: 5, x: -6.0, z: 9.6 },
      { id: 6, x: -0.4, z: 0.0 },
      { id: 7, x: 3.9, z: -3.4 },
      { id: 8, x: 4.0, z: 2.6 },
      { id: 9, x: 7.4, z: -0.6 },
      { id: 10, x: 7.6, z: 4.4 },
      { id: 11, x: 7.4, z: -7.2 },
      { id: 12, x: 14.6, z: 1.0 },
      { id: 13, x: 14.4, z: -7.4 }
    ]
  },
  // Not in the daily rotation yet. Preview with ?map=twin
  twin: {
    id: 'twin-bridge-canyon',
    dayKey: 'twin',
    dayLabel: 'Bonus Map',
    name: 'Twin-Bridge Canyon',
    subtitle: 'Emerald Aurora Crossing',
    pitch: 'Zig-zag bridges under a green aurora. Lots of corners, lots of chances.',
    theme: {
      skyColor: 0x071e22,
      fogColor: 0x09262b,
      aurora1: 0x10b981,
      aurora2: 0xfacc15,
      groundColor: 0xe6f7f2
    },
    waypoints: [
      { x: -20, z: 7 },
      { x: -12, z: 7 },
      { x: -12, z: -9 },
      { x: -3, z: -9 },
      { x: -3, z: 7 },
      { x: 6, z: 7 },
      { x: 6, z: -9 },
      { x: 13, z: -9 },
      { x: 13, z: 2 },
      { x: 18.5, z: 2 }
    ],
    pads: [
      { id: 0, x: -16.0, z: 2.0 },
      { id: 1, x: -16.0, z: -4.5 },
      { id: 2, x: -7.5, z: -4.5 },
      { id: 3, x: -7.5, z: 1.5 },
      { id: 4, x: -7.5, z: 7.5 },
      { id: 5, x: 1.5, z: -4.5 },
      { id: 6, x: 1.5, z: 1.5 },
      { id: 7, x: 1.5, z: -12.5 },
      { id: 8, x: 1.5, z: 10.8 },
      { id: 9, x: 9.5, z: -4.5 },
      { id: 10, x: 9.5, z: 1.8 },
      { id: 11, x: 9.5, z: 7.8 },
      { id: 12, x: 16.5, z: -4.2 },
      { id: 13, x: -7.5, z: -12.8 }
    ]
  },
  fri: {
    id: 'krampus-gauntlet',
    dayKey: 'fri',
    dayLabel: 'Friday Finale',
    name: 'Krampus Gauntlet',
    subtitle: 'Crimson Eclipse Championship Siege',
    pitch: 'A twisting road straight out of Krampus\'s blazing portal. For champions only.',
    theme: {
      skyColor: 0x1d0b1a,
      fogColor: 0x240e20,
      aurora1: 0xf43f5e,
      aurora2: 0xf59e0b,
      groundColor: 0xf5eaf0
    },
    waypoints: [
      { x: -20, z: 0 },
      { x: -12, z: 0 },
      { x: -12, z: -10 },
      { x: 0, z: -10 },
      { x: 0, z: 8 },
      { x: 10, z: 8 },
      { x: 10, z: -7 },
      { x: 15, z: -7 },
      { x: 15, z: 3 },
      { x: 18.5, z: 3 }
    ],
    pads: [
      { id: 0, x: -16.0, z: -5.0 },
      { id: 1, x: -16.0, z: 4.5 },
      { id: 2, x: -6.0, z: -5.5 },
      { id: 3, x: -6.0, z: 0.5 },
      { id: 4, x: -6.0, z: 6.5 },
      { id: 5, x: -6.0, z: -13.5 },
      { id: 6, x: 5.0, z: -6.0 },
      { id: 7, x: 5.0, z: 0.0 },
      { id: 8, x: 5.0, z: 4.5 },
      { id: 9, x: 5.0, z: -11.5 },
      { id: 10, x: 5.0, z: 11.5 },
      { id: 11, x: 12.5, z: -2.0 },
      { id: 12, x: 12.5, z: 7.5 },
      { id: 13, x: 17.0, z: -2.5 }
    ]
  }
};

/** The map of the day (what plays when the player doesn't pick one) */
export function getTodayMapKey() {
  const day = new Date().getDay(); // 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
  const dayToKey = ['fri', 'mon', 'wed', 'wed', 'thu', 'lake', 'wed'];
  return DAILY_MAPS[dayToKey[day]] ? dayToKey[day] : 'wed';
}

/** The map being played: picked on the start screen (?map=key in the address), else today's */
export function getActiveMapKey() {
  try {
    const forced = new URLSearchParams(window.location.search).get('map')?.toLowerCase();
    if (forced && DAILY_MAPS[forced]) return forced;
  } catch {
    // non-browser context
  }
  return getTodayMapKey();
}

export function getActiveMap() {
  return DAILY_MAPS[getActiveMapKey()];
}

export const TODAY_MAP_KEY = getTodayMapKey();
export const ACTIVE_MAP_KEY = getActiveMapKey();
export const ACTIVE_MAP = DAILY_MAPS[ACTIVE_MAP_KEY];
export const PATH_WAYPOINTS = ACTIVE_MAP.waypoints;

/** Maps with a lake shortcut: the same road with the loop around the lake cut out */
/** Wobbly lake shoreline: how far out the shore is at angle `a`, as a fraction of the oval (0.86–1) */
export function lakeEdge(a) {
  return 0.93 + 0.04 * Math.sin(3 * a + 1.3) + 0.02 * Math.sin(5 * a + 0.4) + 0.012 * Math.sin(9 * a + 2.1);
}
/** Is (x, z) on the lake? `scale` shrinks or grows the shoreline */
export function isOnLakeAt(L, x, z, scale = 1) {
  if (!L) return false;
  const u = (x - L.x) / L.rx;
  const v = (z - L.z) / L.rz;
  return Math.hypot(u, v) < scale * lakeEdge(Math.atan2(v, u));
}

export const SHORTCUT = ACTIVE_MAP.shortcut || null;
export const SHORTCUT_WAYPOINTS = SHORTCUT
  ? [...PATH_WAYPOINTS.slice(0, SHORTCUT.fork + 1), ...PATH_WAYPOINTS.slice(SHORTCUT.merge)]
  : null;

const pathLength = (pts) => pts.slice(1).reduce((n, b, i) => n + Math.hypot(b.x - pts[i].x, b.z - pts[i].z), 0);
/** How much shorter the shortcut is (added to progress, so towers still shoot the enemy nearest the workshop) */
export const SHORTCUT_SAVINGS = SHORTCUT ? pathLength(PATH_WAYPOINTS) - pathLength(SHORTCUT_WAYPOINTS) : 0;

/** Every stretch of road, the shortcut included: [{ a, b, shortcut }] */
export const ROAD_SEGMENTS = [
  ...PATH_WAYPOINTS.slice(1).map((b, i) => ({ a: PATH_WAYPOINTS[i], b, shortcut: false })),
  ...(SHORTCUT ? [{ a: PATH_WAYPOINTS[SHORTCUT.fork], b: PATH_WAYPOINTS[SHORTCUT.merge], shortcut: true }] : [])
];
export const BUILD_PADS = ACTIVE_MAP.pads;

export const TOWER_TYPES = {
  snowball: {
    id: 'snowball',
    hotkey: '1',
    icon: '⛄',
    color: '#7dd3fc',
    role: 'Ground Splash',
    canHitAir: false,
    baseCost: 75,
    tiers: [
      {
        name: 'Snowball Mortar',
        desc: 'Two snowmen lob frosty bombs with splash damage',
        upgradeCost: 0,
        damage: 26,
        range: 7.5,
        fireRate: 0.78,
        splashRadius: 2.3,
        slowFactor: 0.84,
        slowDuration: 1.5,
        special: 'Frost Splash (2.3m)'
      },
      {
        name: 'Snow General Cannon',
        desc: 'Wheeled field mortar with a wider chilly blast',
        upgradeCost: 185,
        damage: 48,
        range: 8.6,
        fireRate: 0.92,
        splashRadius: 3.0,
        slowFactor: 0.74,
        slowDuration: 2.0,
        special: 'Heavy Chill (3.0m)'
      },
      {
        name: 'Yeti Blizzard Fortress',
        desc: 'Giant siege mortar loaded by a yeti. Huge blizzard AoE',
        upgradeCost: 540,
        damage: 92,
        range: 9.8,
        fireRate: 1.1,
        splashRadius: 3.9,
        slowFactor: 0.62,
        slowDuration: 2.6,
        special: 'Blizzard Blast (3.9m)'
      }
    ]
  },
  candycane: {
    id: 'candycane',
    hotkey: '2',
    icon: '🍬',
    color: '#fb7185',
    role: 'Rapid Anti-Air',
    canHitAir: true,
    antiAirBonus: 1.35,
    baseCost: 65,
    tiers: [
      {
        name: 'Candy Cane Ballista',
        desc: 'Fast peppermint bolts for swift minions',
        upgradeCost: 0,
        damage: 16,
        range: 7.2,
        fireRate: 2.1,
        critChance: 0.12,
        critMult: 1.75,
        special: '12% Peppermint Crit'
      },
      {
        name: 'Peppermint Twin-Bow',
        desc: 'Dual gilded candy-cane crossbows with drum feed',
        upgradeCost: 170,
        damage: 28,
        range: 8.4,
        fireRate: 2.9,
        critChance: 0.2,
        critMult: 2.0,
        special: '20% Crit (2x Dmg)'
      },
      {
        name: 'Royal Candy Gatling',
        desc: 'Six-barrel candy repeater shredding bosses & swarms',
        upgradeCost: 500,
        damage: 46,
        range: 9.6,
        fireRate: 4.1,
        critChance: 0.3,
        critMult: 2.25,
        special: '30% Crit (2.25x)'
      }
    ]
  },
  tinsel: {
    id: 'tinsel',
    hotkey: '3',
    icon: '🎄',
    color: '#fde047',
    role: 'Chain Lightning',
    baseCost: 110,
    tiers: [
      {
        name: 'Tinsel Tesla Tree',
        desc: 'Overcharged fairy lights arc between 3 enemies',
        upgradeCost: 0,
        damage: 22,
        range: 6.8,
        fireRate: 1.15,
        chainCount: 3,
        chainRange: 3.6,
        special: 'Chains 3 Foes'
      },
      {
        name: 'Silver Garland Spire',
        desc: 'Twin holiday coils shocking 5 enemies at once',
        upgradeCost: 240,
        damage: 38,
        range: 7.8,
        fireRate: 1.35,
        chainCount: 5,
        chainRange: 4.3,
        special: 'Chains 5 Foes'
      },
      {
        name: 'Starlight Obelisk',
        desc: 'Grand North Star arcs high-voltage light to 7 foes',
        upgradeCost: 680,
        damage: 68,
        range: 9.0,
        fireRate: 1.6,
        chainCount: 7,
        chainRange: 5.0,
        special: 'Chains 7 Foes'
      }
    ]
  },
  snowglobe: {
    id: 'snowglobe',
    hotkey: '4',
    icon: '🔮',
    color: '#a5f3fc',
    role: 'Frost Slow Aura',
    baseCost: 95,
    tiers: [
      {
        name: 'Ornament Frost-Globe',
        desc: 'Pulses freezing mist that slows all nearby foes',
        upgradeCost: 0,
        damage: 10,
        range: 5.8,
        fireRate: 0.9,
        slowFactor: 0.62,
        slowDuration: 2.5,
        special: '38% AoE Slow'
      },
      {
        name: 'Victorian Ice-Globe',
        desc: 'Spinning icicle rings chill deeply with frostbite',
        upgradeCost: 210,
        damage: 22,
        range: 6.8,
        fireRate: 1.1,
        slowFactor: 0.48,
        slowDuration: 3.2,
        special: '52% Deep Freeze'
      },
      {
        name: 'Aurora Prism Sanctuary',
        desc: 'Levitating prism shatters chilled enemies for bonus dmg',
        upgradeCost: 600,
        damage: 42,
        range: 8.0,
        fireRate: 1.35,
        slowFactor: 0.36,
        slowDuration: 3.8,
        shatterBonus: 1.45,
        special: '64% Freeze + Shatter'
      }
    ]
  },
  nutcracker: {
    id: 'nutcracker',
    hotkey: '5',
    icon: '🪖',
    color: '#fb923c',
    role: 'Heavy Siege',
    baseCost: 125,
    tiers: [
      {
        name: 'Nutcracker Howitzer',
        desc: 'Long-range twin guns firing roasted chestnuts & hot coal',
        upgradeCost: 0,
        damage: 64,
        range: 9.5,
        fireRate: 0.58,
        armorPierce: 0.5,
        burnDps: 0,
        burnDuration: 0,
        splashRadius: 1.2,
        special: 'Armor Piercing'
      },
      {
        name: 'Nutcracker Captain',
        desc: 'Ember-loaded twin guns ignite targets over time',
        upgradeCost: 270,
        damage: 118,
        range: 11.0,
        fireRate: 0.68,
        armorPierce: 0.75,
        burnDps: 40,
        burnDuration: 3.5,
        splashRadius: 1.8,
        special: '75% Pierce + Burn'
      },
      {
        name: 'King Nutcracker Siege',
        desc: 'Royal five-nutcracker battery fires explosive Yule-fire shells',
        upgradeCost: 780,
        damage: 215,
        range: 12.8,
        fireRate: 0.82,
        armorPierce: 1.0,
        burnDps: 60,
        burnDuration: 4.5,
        splashRadius: 2.6,
        special: 'True Pierce + Yule Fire'
      }
    ]
  },
  cocoa: {
    id: 'cocoa',
    hotkey: '6',
    icon: '☕',
    color: '#d9a066',
    shortName: 'Cocoa',
    role: 'Melts Frozen Foes',
    baseCost: 100,
    prefersFrozen: true,
    tiers: [
      {
        name: 'Hot Cocoa Cannon',
        desc: 'Scalding cocoa splash that melts snowmen, wraiths & bats',
        upgradeCost: 0,
        damage: 19,
        range: 7.2,
        fireRate: 0.95,
        splashRadius: 1.7,
        burnDps: 5,
        burnDuration: 2.5,
        frozenMult: 2.4,
        meltDuration: 3.5,
        armorPierce: 0.1,
        special: '2.4× vs Frozen'
      },
      {
        name: 'Marshmallow Barista',
        desc: 'Bigger mug, hotter pour & exploding marshmallows',
        upgradeCost: 220,
        damage: 34,
        range: 8.2,
        fireRate: 1.1,
        splashRadius: 2.2,
        burnDps: 11,
        burnDuration: 3.0,
        frozenMult: 2.7,
        meltDuration: 4.5,
        armorPierce: 0.15,
        special: '2.7× vs Frozen'
      },
      {
        name: 'Grand Cocoa Geyser',
        desc: 'Triple-spout whipped-cream volcano. Snowmen fear brunch.',
        upgradeCost: 620,
        damage: 62,
        range: 9.4,
        fireRate: 1.3,
        splashRadius: 2.8,
        burnDps: 24,
        burnDuration: 3.5,
        frozenMult: 3.0,
        meltDuration: 6.0,
        armorPierce: 0.25,
        special: '3× vs Frozen'
      }
    ]
  }
};

export const TOWER_ORDER = ['snowball', 'candycane', 'tinsel', 'snowglobe', 'nutcracker', 'cocoa'];

export const TOWER_POWERUPS = {
  scope: {
    id: 'scope',
    name: 'Peppermint Rangefinder',
    icon: '🎯',
    badge: 'OPTICS',
    accent: '#38bdf8',
    colorHex: 0x38bdf8,
    summary: '+18% Range · +10% Damage',
    desc: 'Mounts a brass holiday spyglass & cyan telemetry lens to lock onto distant Krampus raiders.',
    modifiers: {
      rangeMult: 0.18,
      damageMult: 0.10
    }
  },
  rapidGear: {
    id: 'rapidGear',
    name: 'Elf Clockwork Turbo',
    icon: '⚙️',
    badge: 'SPEED',
    accent: '#4ade80',
    colorHex: 0x4ade80,
    summary: '+20% Fire Rate',
    desc: 'Bolts a spinning golden toy-making flywheel onto the tower for faster rapid fire.',
    modifiers: {
      fireRateMult: 0.20
    }
  },
  yuleCore: {
    id: 'yuleCore',
    name: 'Yule Furnace Core',
    icon: '🔥',
    badge: 'POWER',
    accent: '#fb923c',
    colorHex: 0xfb923c,
    summary: '+22% Damage · +18% Armor Pierce',
    desc: 'Equips a blazing Yule ember brazier that melts through Coal Golem & Krampus armor.',
    modifiers: {
      damageMult: 0.22,
      armorPierceAdd: 0.18
    }
  },
  frostCrystal: {
    id: 'frostCrystal',
    name: 'Glacial Cryo-Lens',
    icon: '❄️',
    badge: 'CHILL',
    accent: '#67e8f9',
    colorHex: 0x67e8f9,
    summary: '+12% Damage · Frost Chill on Hit',
    desc: 'Attaches an ice-crystal spire that chills every struck foe (-25% speed for 1.8s).',
    modifiers: {
      damageMult: 0.12,
      bonusSlowFactor: 0.75,
      bonusSlowDuration: 1.8
    }
  },
  starAmplifier: {
    id: 'starAmplifier',
    name: 'North Star Prism',
    icon: '🌟',
    badge: 'AMPLIFY',
    accent: '#fde047',
    colorHex: 0xfde047,
    summary: '+14% Dmg · +18% Splash / +1 Chain / +8% Crit',
    desc: 'Crowns the tower with a radiant North Star prism that boosts AoE blasts, lightning & crits.',
    modifiers: {
      damageMult: 0.14,
      splashMult: 0.18,
      chainAdd: 1,
      critChanceAdd: 0.08
    }
  },
  mintMagnet: {
    id: 'mintMagnet',
    name: 'Candy Gold Mint',
    icon: '🍬',
    badge: 'GREED',
    accent: '#f472b6',
    colorHex: 0xf472b6,
    summary: '+10% Fire Rate · +20% Gold on Kills',
    desc: 'Attaches a gilded peppermint mint emblem that spins out bonus Candy Gold on eliminations.',
    modifiers: {
      fireRateMult: 0.10,
      goldBonusMult: 0.20
    }
  }
};

export const POWERUP_ORDER = ['scope', 'rapidGear', 'yuleCore', 'frostCrystal', 'starAmplifier', 'mintMagnet'];

export const ENEMY_TYPES = {
  imp: {
    id: 'imp',
    name: 'Naughty Imp',
    icon: '👺',
    hp: 58,
    speed: 3.5,
    armor: 0,
    reward: 11,
    score: 25,
    damage: 1,
    scale: 1.0,
    slowImmune: false
  },
  gingerbread: {
    id: 'gingerbread',
    name: 'Gingerbread Brute',
    icon: '🍪',
    hp: 155,
    speed: 2.25,
    armor: 0.15,
    reward: 19,
    score: 45,
    damage: 1,
    scale: 1.15,
    slowImmune: false,
    regenPerSec: 3
  },
  wraith: {
    id: 'wraith',
    frozen: true,
    name: 'Frost Wraith',
    icon: '👻',
    hp: 115,
    speed: 4.15,
    armor: 0.1,
    reward: 22,
    score: 60,
    damage: 1,
    scale: 1.05,
    slowImmune: true
  },
  coalGolem: {
    id: 'coalGolem',
    name: 'Coal Golem',
    icon: '🪨',
    hp: 370,
    speed: 1.45,
    armor: 0.42,
    reward: 20,
    score: 65,
    damage: 2,
    scale: 1.35,
    slowImmune: false,
    splitAtHpRatio: 0.5,
    splitType: 'coalMini',
    splitCount: 2
  },
  coalMini: {
    id: 'coalMini',
    name: 'Mini Coal Golem',
    icon: '🔥',
    hp: 115,
    speed: 2.35,
    armor: 0.2,
    reward: 12,
    score: 30,
    damage: 1,
    scale: 0.82,
    slowImmune: false
  },
  acolyte: {
    id: 'acolyte',
    name: 'Krampus Acolyte',
    icon: '🔔',
    hp: 260,
    speed: 2.7,
    armor: 0.25,
    reward: 30,
    score: 85,
    damage: 2,
    scale: 1.2,
    slowImmune: false,
    auraSpeedBoost: 1.18
  },
  snowBat: {
    id: 'snowBat',
    frozen: true,
    name: 'Blizzard Bat-Imp',
    icon: '🦇',
    hp: 95,
    speed: 3.85,
    armor: 0.05,
    reward: 18,
    score: 55,
    damage: 1,
    scale: 1.05,
    isFlying: true,
    flyHeight: 2.35,
    slowImmune: false
  },
  krampusCrow: {
    id: 'krampusCrow',
    name: 'Blighted Raven',
    icon: '🐦‍⬛',
    hp: 215,
    speed: 3.25,
    armor: 0.25,
    reward: 28,
    score: 80,
    damage: 2,
    scale: 1.2,
    isFlying: true,
    flyHeight: 2.75,
    slowImmune: false
  },
  evilSnowman: {
    id: 'evilSnowman',
    frozen: true,
    name: 'Abominable Snowman',
    icon: '☃️',
    hp: 460,
    speed: 1.65,
    armor: 0.3,
    reward: 38,
    score: 110,
    damage: 2,
    scale: 1.35,
    slowImmune: true
  },
  krampus: {
    id: 'krampus',
    name: 'KRAMPUS',
    icon: '👹',
    hp: 1650,
    speed: 1.38,
    armor: 0.35,
    reward: 160,
    score: 500,
    damage: 5,
    scale: 1.85,
    slowImmune: false,
    isBoss: true
  }
};
