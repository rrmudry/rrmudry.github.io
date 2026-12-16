import { ENEMY_TYPES } from './Config.js';

const HANDCRAFTED_WAVES = [
  {
    title: 'Naughty Imps Approach!',
    groups: [{ type: 'imp', count: 9, interval: 0.95 }]
  },
  {
    title: 'Gingerbread Reinforcements',
    groups: [
      { type: 'imp', count: 8, interval: 0.8 },
      { type: 'gingerbread', count: 4, interval: 1.4, delay: 1.5 }
    ]
  },
  {
    title: 'Wings Over the Pines! (Flying)',
    groups: [
      { type: 'gingerbread', count: 4, interval: 1.2 },
      { type: 'snowBat', count: 7, interval: 0.75, delay: 1.0 },
      { type: 'wraith', count: 5, interval: 0.85, delay: 1.0 }
    ]
  },
  {
    title: 'Heavy Coal Golems & Bats',
    groups: [
      { type: 'imp', count: 9, interval: 0.6 },
      { type: 'coalGolem', count: 4, interval: 1.9, delay: 1.2 },
      { type: 'snowBat', count: 6, interval: 0.7, delay: 1.0 }
    ]
  },
  {
    title: 'KRAMPUS VANGUARD!',
    isBossWave: true,
    groups: [
      { type: 'imp', count: 8, interval: 0.55 },
      { type: 'acolyte', count: 3, interval: 1.3, delay: 1.2 },
      { type: 'evilSnowman', count: 2, interval: 1.8, delay: 1.0 },
      { type: 'krampus', count: 1, interval: 2.0, delay: 2.0 },
      { type: 'snowBat', count: 6, interval: 0.65, delay: 1.2 }
    ]
  },
  {
    title: 'Blighted Ravens & Bells',
    groups: [
      { type: 'acolyte', count: 5, interval: 1.1 },
      { type: 'krampusCrow', count: 6, interval: 0.9, delay: 0.8 },
      { type: 'gingerbread', count: 8, interval: 0.85, delay: 0.8 }
    ]
  },
  {
    title: 'Abominable Blizzard Stampede',
    groups: [
      { type: 'coalGolem', count: 6, interval: 1.45 },
      { type: 'evilSnowman', count: 4, interval: 1.5, delay: 1.0 },
      { type: 'snowBat', count: 10, interval: 0.5, delay: 0.8 }
    ]
  },
  {
    title: 'Sky & Shadow Legion',
    groups: [
      { type: 'acolyte', count: 7, interval: 0.9 },
      { type: 'krampusCrow', count: 8, interval: 0.75, delay: 0.8 },
      { type: 'coalGolem', count: 5, interval: 1.35, delay: 0.8 },
      { type: 'evilSnowman', count: 4, interval: 1.4, delay: 0.8 }
    ]
  },
  {
    title: 'Dark Skies Over North Pole',
    groups: [
      { type: 'snowBat', count: 14, interval: 0.4 },
      { type: 'krampusCrow', count: 8, interval: 0.7, delay: 0.8 },
      { type: 'evilSnowman', count: 6, interval: 1.2, delay: 1.0 },
      { type: 'coalGolem', count: 6, interval: 1.15, delay: 0.8 }
    ]
  },
  {
    title: 'GRAND SIEGE OF KRAMPUS!',
    isBossWave: true,
    groups: [
      { type: 'coalGolem', count: 5, interval: 1.1 },
      { type: 'evilSnowman', count: 5, interval: 1.2, delay: 0.8 },
      { type: 'krampusCrow', count: 8, interval: 0.65, delay: 0.8 },
      { type: 'acolyte', count: 6, interval: 0.8, delay: 0.8 },
      { type: 'krampus', count: 2, interval: 5.5, delay: 1.8 },
      { type: 'snowBat', count: 12, interval: 0.45, delay: 1.0 }
    ]
  }
];

export class WaveManager {
  constructor() {
    this.waveNumber = 0;
    this.active = false;
    this.spawnQueue = [];
    this.spawnTimer = 0;
    this.endlessMode = false;
  }

  getWaveDefinition(waveNum) {
    if (waveNum <= HANDCRAFTED_WAVES.length) {
      return HANDCRAFTED_WAVES[waveNum - 1];
    }

    // Dynamic Endless Mode Wave Generator
    const extra = waveNum - HANDCRAFTED_WAVES.length;
    const isBoss = waveNum % 5 === 0;
    const groups = [];

    groups.push({
      type: 'imp',
      count: 14 + extra * 2,
      interval: Math.max(0.22, 0.45 - extra * 0.015)
    });
    groups.push({
      type: 'wraith',
      count: 8 + Math.floor(extra * 1.4),
      interval: Math.max(0.32, 0.58 - extra * 0.015),
      delay: 0.8
    });
    groups.push({
      type: 'snowBat',
      count: 10 + Math.floor(extra * 1.5),
      interval: Math.max(0.28, 0.5 - extra * 0.015),
      delay: 0.6
    });
    groups.push({
      type: 'krampusCrow',
      count: 5 + Math.floor(extra * 1.0),
      interval: Math.max(0.45, 0.8 - extra * 0.015),
      delay: 0.8
    });
    groups.push({
      type: 'evilSnowman',
      count: 4 + Math.floor(extra * 0.9),
      interval: Math.max(0.8, 1.35 - extra * 0.02),
      delay: 0.8
    });
    groups.push({
      type: 'coalGolem',
      count: 6 + Math.floor(extra * 1.1),
      interval: Math.max(0.75, 1.25 - extra * 0.02),
      delay: 0.8
    });
    groups.push({
      type: 'acolyte',
      count: 6 + Math.floor(extra * 1.1),
      interval: Math.max(0.5, 0.85 - extra * 0.015),
      delay: 0.8
    });

    if (isBoss) {
      groups.push({
        type: 'krampus',
        count: 1 + Math.floor(waveNum / 5),
        interval: 4.5,
        delay: 1.5
      });
    }

    return {
      title: isBoss ? `ENDLESS KRAMPUS LORD (Wave ${waveNum})!` : `Endless Winter Horde #${extra}`,
      isBossWave: isBoss,
      groups
    };
  }

  getWaveMultipliers(waveNum) {
    if (waveNum <= 1) return { hp: 1.0, speed: 1.0, reward: 1.0 };
    if (waveNum <= 10) {
      return {
        hp: Number((1 + (waveNum - 1) * 0.24 + Math.pow(Math.max(0, waveNum - 3), 1.55) * 0.08).toFixed(2)),
        speed: Number((1 + (waveNum - 1) * 0.026).toFixed(3)),
        reward: Number((1 + (waveNum - 1) * 0.03).toFixed(3))
      };
    }
    const extra = waveNum - 10;
    return {
      hp: Number((4.80 * Math.pow(1.20, extra)).toFixed(2)),
      speed: Math.min(1.65, Number((1.234 + extra * 0.024).toFixed(3))),
      // Tapered Endless economy so upgrades & Overclocks require real strategy
      reward: Math.min(1.25, Number((0.90 + extra * 0.02).toFixed(3)))
    };
  }

  getNextWavePreview() {
    const def = this.getWaveDefinition(this.waveNumber + 1);
    const counts = {};
    for (const g of def.groups) {
      counts[g.type] = (counts[g.type] || 0) + g.count;
    }
    return {
      waveNum: this.waveNumber + 1,
      title: def.title,
      isBossWave: !!def.isBossWave,
      entries: Object.entries(counts).map(([type, count]) => ({
        type,
        count,
        name: ENEMY_TYPES[type].name,
        icon: ENEMY_TYPES[type].icon
      }))
    };
  }

  startNextWave() {
    this.waveNumber++;
    const def = this.getWaveDefinition(this.waveNumber);
    this.spawnQueue = [];

    for (const group of def.groups) {
      if (group.delay) {
        this.spawnQueue.push({ wait: group.delay });
      }
      for (let i = 0; i < group.count; i++) {
        this.spawnQueue.push({ type: group.type, interval: group.interval });
      }
    }

    this.spawnTimer = 0.25;
    this.waveElapsed = 0;
    this.burstRemaining = 0;
    this.active = true;
    return {
      waveNumber: this.waveNumber,
      title: def.title,
      isBossWave: !!def.isBossWave,
      multipliers: this.getWaveMultipliers(this.waveNumber)
    };
  }

  update(dt, onSpawnEnemy) {
    if (!this.active || this.spawnQueue.length === 0) return;

    this.waveElapsed += dt;
    this.spawnTimer -= dt;
    while (this.spawnTimer <= 0 && this.spawnQueue.length > 0) {
      const next = this.spawnQueue.shift();
      if (next.wait) {
        this.spawnTimer += next.wait * (0.75 + Math.random() * 0.5);
      } else {
        onSpawnEnemy(next.type, this.getWaveMultipliers(this.waveNumber));
        this.spawnTimer += this.computeWildInterval(next.interval, next.type);
      }
    }
  }

  computeWildInterval(baseInterval, enemyType) {
    // Keep boss entrances spaced cleanly so Krampus bosses don't stack on top of each other
    if (enemyType === 'krampus') {
      return baseInterval * (0.85 + Math.random() * 0.35);
    }

    // Slow rolling tempo surge across the wave (ebb & flow)
    const tempoWave = 0.72 + 0.56 * (0.5 + 0.5 * Math.sin(this.waveElapsed * 0.85));

    // Continue an active chaotic cluster burst if one is running
    if (this.burstRemaining > 0) {
      this.burstRemaining--;
      return Math.max(0.08, baseInterval * (0.16 + Math.random() * 0.24));
    }

    const roll = Math.random();
    if (roll < 0.26) {
      // Trigger a wild pack surge: 2–3 minions scramble out right behind this one!
      this.burstRemaining = 1 + Math.floor(Math.random() * 3);
      return Math.max(0.08, baseInterval * (0.18 + Math.random() * 0.22));
    } else if (roll < 0.44) {
      // Brief tense lull before the next unruly pack pours through
      return baseInterval * (1.55 + Math.random() * 0.95) * tempoWave;
    }

    // Standard organic ragged spacing
    return Math.max(0.12, baseInterval * (0.55 + Math.random() * 0.85) * tempoWave);
  }

  isSpawningDone() {
    return this.spawnQueue.length === 0;
  }

  reset() {
    this.waveNumber = 0;
    this.active = false;
    this.spawnQueue = [];
    this.spawnTimer = 0;
    this.endlessMode = false;
  }
}
