export const GAME_CONFIG = {
  startingGold: 260,
  startingHealth: 20,
  sellRefundRatio: 0.75,
  earlyWaveBonusPerSec: 2,
  maxStandardWaves: 10
};

export const PATH_WAYPOINTS = [
  { x: -20, z: -10 },
  { x: -10, z: -10 },
  { x: -10, z: 4 },
  { x: -1, z: 4 },
  { x: -1, z: -8 },
  { x: 9, z: -8 },
  { x: 9, z: 6 },
  { x: 18.5, z: 6 }
];

export const BUILD_PADS = [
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
];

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
        desc: 'Lobbed frost snowballs with splash damage',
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
        desc: 'Brass ice-mortar with wider chilly blast',
        upgradeCost: 95,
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
        desc: 'Twin gilded crystal mortars with huge blizzard AoE',
        upgradeCost: 165,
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
        upgradeCost: 85,
        damage: 28,
        range: 8.4,
        fireRate: 2.9,
        critChance: 0.2,
        critMult: 2.0,
        special: '20% Crit (2x Dmg)'
      },
      {
        name: 'Royal Candy Gatling',
        desc: 'Tri-barrel festive repeater shredding bosses & swarms',
        upgradeCost: 150,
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
    baseCost: 105,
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
        upgradeCost: 125,
        damage: 38,
        range: 7.8,
        fireRate: 1.35,
        chainCount: 5,
        chainRange: 4.3,
        special: 'Chains 5 Foes'
      },
      {
        name: 'Starlight Obelisk',
        desc: 'Grand Bethlehem star arcs high-voltage light to 7 foes',
        upgradeCost: 205,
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
    baseCost: 90,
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
        upgradeCost: 110,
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
        upgradeCost: 185,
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
    baseCost: 120,
    tiers: [
      {
        name: 'Nutcracker Howitzer',
        desc: 'Long-range roasted chestnut & hot-coal cannon',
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
        desc: 'Ember-loaded gilded cannon ignites targets over time',
        upgradeCost: 140,
        damage: 118,
        range: 11.0,
        fireRate: 0.68,
        armorPierce: 0.75,
        burnDps: 14,
        burnDuration: 3.5,
        splashRadius: 1.8,
        special: '75% Pierce + Burn'
      },
      {
        name: 'King Nutcracker Siege',
        desc: 'Royal furnace bombard launches explosive Yule-fire shells',
        upgradeCost: 230,
        damage: 215,
        range: 12.8,
        fireRate: 0.82,
        armorPierce: 1.0,
        burnDps: 30,
        burnDuration: 4.5,
        splashRadius: 2.6,
        special: 'True Pierce + Yule Fire'
      }
    ]
  }
};

export const TOWER_ORDER = ['snowball', 'candycane', 'tinsel', 'snowglobe', 'nutcracker'];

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
