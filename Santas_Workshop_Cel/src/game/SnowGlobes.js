import * as THREE from 'three';
import { dotTexture } from '../scene/CelShading.js';
import { cone as coneShape, cylinder as cylinderShape, sphere as sphereShape, torus as torusShape } from '../entities/RoundShapes.js';
import { GAME_CONFIG, PATH_WAYPOINTS, ROAD_SEGMENTS } from './Config.js';

/**
 * Snow Globe Snares: a call-in the player buys and drops on the road.
 * The first walking enemy to reach one gets trapped inside a giant snow globe and shaken
 * for a few seconds. While it's caught (and a little after) it counts as frozen, so
 * Hot Cocoa does bonus damage. Each globe catches `charges` enemies, then shatters.
 * Flying enemies pass over it. Nothing here does damage.
 */

const GLASS = 0xcfefff;
const GOLD = 0xfbbf24;

/** Nearest point on the road centerline */
export function nearestRoadPoint(x, z) {
  let best = { x, z, dist: Infinity, angle: 0 };
  for (const { a, b } of ROAD_SEGMENTS) {
    const vx = b.x - a.x;
    const vz = b.z - a.z;
    const len = Math.hypot(vx, vz) || 1;
    const t = Math.max(0, Math.min(1, ((x - a.x) * vx + (z - a.z) * vz) / (len * len)));
    const px = a.x + vx * t;
    const pz = a.z + vz * t;
    const d = Math.hypot(x - px, z - pz);
    if (d < best.dist) best = { x: px, z: pz, dist: d, angle: Math.atan2(vx, vz) };
  }
  return best;
}

function buildGlobeModel(mats, scale = 1) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(cylinderShape(0.46, 0.56, 0.26, 18), mats.wood);
  base.position.y = 0.13;
  const trim = new THREE.Mesh(torusShape(0.47, 0.05, 6, 22), mats.gold);
  trim.rotation.x = Math.PI / 2;
  trim.position.y = 0.26;
  const snow = new THREE.Mesh(cylinderShape(0.4, 0.4, 0.06, 18), mats.snow);
  snow.position.y = 0.3;
  const tree = new THREE.Mesh(coneShape(0.14, 0.36, 7), mats.tree);
  tree.position.set(0.05, 0.5, -0.02);
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.05), mats.gold);
  star.position.set(0.05, 0.71, -0.02);
  const house = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.13), mats.house);
  house.position.set(-0.15, 0.39, 0.08);
  const glass = new THREE.Mesh(sphereShape(0.44, 20, 14), mats.glass);
  glass.position.y = 0.66;
  const shine = new THREE.Mesh(sphereShape(0.07, 8, 6), mats.shine);
  shine.position.set(-0.2, 0.86, 0.3);
  shine.scale.set(1, 1.6, 0.5);
  g.add(base, trim, snow, tree, star, house, glass, shine);

  // Charge gems around the base
  g.userData.gems = [];
  for (let i = 0; i < GAME_CONFIG.snowGlobe.charges; i++) {
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.075), mats.gemOn);
    const a = (i / GAME_CONFIG.snowGlobe.charges) * Math.PI * 2 + 0.5;
    gem.position.set(Math.cos(a) * 0.52, 0.15, Math.sin(a) * 0.52);
    g.add(gem);
    g.userData.gems.push(gem);
  }
  g.userData.glass = glass;
  g.scale.setScalar(scale);
  return g;
}

export class SnowGlobes {
  constructor(engine) {
    this.engine = engine;
    this.scene = engine.scene;
    this.traps = [];
    this.catches = [];
    this.placing = false;

    const lambert = (color, extra = {}) => new THREE.MeshLambertMaterial({ color, ...extra });
    this.mats = {
      wood: lambert(0x7c2d12),
      gold: lambert(GOLD, { emissive: 0x92400e, emissiveIntensity: 0.35 }),
      snow: lambert(0xffffff),
      tree: lambert(0x15803d),
      house: lambert(0xdc2626),
      glass: lambert(GLASS, { transparent: true, opacity: 0.32, emissive: 0x38bdf8, emissiveIntensity: 0.18, depthWrite: false }),
      shine: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 }),
      gemOn: lambert(0x38bdf8, { emissive: 0x38bdf8, emissiveIntensity: 0.9 }),
      gemOff: lambert(0x475569),
      ghostOk: new THREE.MeshBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0.35, depthWrite: false }),
      ghostBad: new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.35, depthWrite: false }),
      bubble: lambert(GLASS, { transparent: true, opacity: 0.4, emissive: 0x7dd3fc, emissiveIntensity: 0.45, depthWrite: false }),
      flake: new THREE.PointsMaterial({ color: 0xffffff, map: dotTexture(), size: 0.13, transparent: true, opacity: 0.95, depthWrite: false })
    };

    // Placement preview: a globe plus a ring showing where enemies get caught
    this.ghost = buildGlobeModel(this.mats, 1.45);
    this.ghostRing = new THREE.Mesh(
      new THREE.RingGeometry((GAME_CONFIG.snowGlobe.catchRadius - 0.12) / 1.45, GAME_CONFIG.snowGlobe.catchRadius / 1.45, 32),
      this.mats.ghostOk
    );
    this.ghostRing.rotation.x = -Math.PI / 2;
    this.ghostRing.position.y = 0.2;
    this.ghost.add(this.ghostRing);
    this.ghost.visible = false;
    this.scene.add(this.ghost);

    this.flakeGeo = new THREE.BufferGeometry();
    const pts = new Float32Array(26 * 3);
    for (let i = 0; i < 26; i++) {
      const r = Math.cbrt(Math.random()) * 0.85;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      pts[i * 3] = r * Math.sin(ph) * Math.cos(th);
      pts[i * 3 + 1] = r * Math.cos(ph);
      pts[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    this.flakeGeo.setAttribute('position', new THREE.BufferAttribute(pts, 3));
    this.bubbleGeo = sphereShape(1, 20, 14);
    this.baseGeo = cylinderShape(0.92, 1.02, 0.24, 20);
  }

  get cfg() {
    return GAME_CONFIG.snowGlobe;
  }

  get count() {
    return this.traps.length;
  }

  /** Why a globe can't be bought right now, or null */
  blockedReason(gold) {
    if (this.traps.length >= this.cfg.maxOnRoad) return `Max ${this.cfg.maxOnRoad} on the road`;
    if (gold < this.cfg.cost) return `Need ${this.cfg.cost}g`;
    return null;
  }

  /** Where a globe would go for this ground point, and whether it's allowed */
  spotFor(point) {
    const road = nearestRoadPoint(point.x, point.z);
    const start = PATH_WAYPOINTS[0];
    const end = PATH_WAYPOINTS[PATH_WAYPOINTS.length - 1];
    let ok = road.dist <= 2.2;
    let why = ok ? '' : 'Put it on the road';
    if (ok && (Math.hypot(road.x - start.x, road.z - start.z) < 3.5 || Math.hypot(road.x - end.x, road.z - end.z) < 2.5)) {
      ok = false;
      why = 'Too close to the portal or workshop';
    }
    if (ok && this.traps.some((t) => Math.hypot(t.x - road.x, t.z - road.z) < this.cfg.minSpacing)) {
      ok = false;
      why = 'Too close to another globe';
    }
    if (ok && Math.hypot(road.x - start.x, road.z - start.z) < 3) ok = false;
    return { x: road.x, z: road.z, angle: road.angle, ok, why };
  }

  showGhost(point) {
    const spot = this.spotFor(point);
    this.ghost.visible = true;
    this.ghost.position.set(spot.x, 0.06, spot.z);
    this.ghostRing.material = spot.ok ? this.mats.ghostOk : this.mats.ghostBad;
    return spot;
  }

  hideGhost() {
    this.ghost.visible = false;
  }

  place(point) {
    const spot = this.spotFor(point);
    if (!spot.ok) return { ok: false, why: spot.why };
    const model = buildGlobeModel(this.mats);
    model.position.set(spot.x, 0.06, spot.z);
    model.rotation.y = spot.angle;
    model.scale.setScalar(0.01);
    this.scene.add(model);
    this.traps.push({ x: spot.x, z: spot.z, model, charges: this.cfg.charges, rearm: 0, grow: 0, wobble: 0 });
    return { ok: true, x: spot.x, z: spot.z };
  }

  /** Caught enemies: glass bubble that follows them until they're shaken loose */
  startCatch(trap, enemy) {
    const fx = this.engine.effects;
    const hold = enemy.isBoss ? this.cfg.holdSec * 0.55 : this.cfg.holdSec;
    enemy.applyStun(this.cfg.holdSec);
    enemy.chillTimer = Math.max(enemy.chillTimer, hold + this.cfg.chillSec);
    enemy.globeImmune = hold + this.cfg.immuneSec;

    // Every globe is trap-sized: big enemies shrink down to fit inside
    const size = 0.9;
    const shrink = Math.min(1, 1.2 / Math.max(0.1, enemy.hpBarHeight - 0.35));
    const group = new THREE.Group();
    const bubble = new THREE.Mesh(this.bubbleGeo, this.mats.bubble);
    bubble.scale.setScalar(size);
    bubble.position.y = size * 0.9;
    const base = new THREE.Mesh(this.baseGeo, this.mats.wood);
    base.scale.set(size, 1, size);
    base.position.y = 0.12;
    const trim = new THREE.Mesh(torusShape(size * 0.97, 0.06, 6, 24), this.mats.gold);
    trim.rotation.x = Math.PI / 2;
    trim.position.y = 0.25;
    const flakes = new THREE.Points(this.flakeGeo, this.mats.flake);
    flakes.scale.setScalar(size);
    flakes.position.y = size * 0.9;
    group.add(base, trim, bubble, flakes);
    group.scale.setScalar(0.2);
    this.scene.add(group);

    this.catches.push({ enemy, group, flakes, bubble, t: 0, hold, cracked: enemy.isBoss, shrink });
    fx.spawnBurst(new THREE.Vector3(trap.x, 0.8, trap.z), 0xe0f2fe, 14, 3.6);
    fx.spawnShockwave(new THREE.Vector3(trap.x, 0.1, trap.z), 1.6, 0x7dd3fc);
    this.engine.spawnWorldPopup(
      enemy.position,
      enemy.isBoss ? '🔮 TOO BIG! (cracking…)' : '🔮 SNOW-GLOBED! 🧊',
      '#bae6fd'
    );
    this.engine.sound.playGlobeCatch?.();
  }

  endCatch(c, broken) {
    this.scene.remove(c.group);
    const p = c.group.position.clone();
    p.y = 0.9;
    this.engine.effects.spawnBurst(p, 0xe0f2fe, broken ? 22 : 12, broken ? 5.5 : 3.2);
    if (broken) this.engine.sound.playGlobeShatter?.();
  }

  shatterTrap(trap) {
    this.scene.remove(trap.model);
    const p = new THREE.Vector3(trap.x, 0.7, trap.z);
    this.engine.effects.spawnBurst(p, 0xbae6fd, 20, 4.5);
    this.engine.effects.spawnGlitterShower?.(p, 12, 1.4, 3);
    this.engine.sound.playGlobeShatter?.();
  }

  update(dt, enemies, elapsed) {
    // Globes on the road
    for (let i = this.traps.length - 1; i >= 0; i--) {
      const trap = this.traps[i];
      if (trap.grow < 1) {
        trap.grow = Math.min(1, trap.grow + dt * 4);
        const s = trap.grow < 1 ? 1.25 * Math.sin(trap.grow * Math.PI * 0.6) : 1;
        trap.model.scale.setScalar(Math.max(0.01, s) * 1.45);
      }
      if (trap.wobble > 0) {
        trap.wobble = Math.max(0, trap.wobble - dt);
        trap.model.rotation.z = Math.sin(trap.wobble * 40) * trap.wobble * 0.5;
      }
      trap.model.userData.glass.material.opacity = 0.32 + (trap.rearm > 0 ? 0 : 0.08 * Math.sin(elapsed * 3));
      if (trap.rearm > 0) {
        trap.rearm = Math.max(0, trap.rearm - dt);
        continue;
      }
      if (trap.charges <= 0) continue;

      let victim = null;
      let bestProgress = -1;
      for (const e of enemies) {
        if (e.dead || e.reachedEnd || e.isFlying || e.globeImmune > 0 || e.stunTimer > 0 || e.cubeTimer > 0) continue;
        const ex = e.position.x + e.currentLateral.x;
        const ez = e.position.z + e.currentLateral.y;
        if (Math.hypot(ex - trap.x, ez - trap.z) > this.cfg.catchRadius) continue;
        if (e.pathProgress > bestProgress) {
          bestProgress = e.pathProgress;
          victim = e;
        }
      }
      if (!victim) continue;

      trap.charges -= 1;
      trap.rearm = this.cfg.rearmSec;
      trap.wobble = 0.5;
      trap.model.userData.gems.forEach((g, gi) => {
        g.material = gi < trap.charges ? this.mats.gemOn : this.mats.gemOff;
      });
      this.startCatch(trap, victim);
      if (trap.charges <= 0) {
        this.shatterTrap(trap);
        this.traps.splice(i, 1);
        this.engine.refreshHUD?.();
      }
    }

    // Enemies inside globes
    for (let i = this.catches.length - 1; i >= 0; i--) {
      const c = this.catches[i];
      c.t += dt;
      const e = c.enemy;
      if (e.dead || e.reachedEnd || c.t >= c.hold) {
        this.endCatch(c, !e.dead);
        if (!e.dead) e.stunTimer = Math.min(e.stunTimer, 0.05);
        this.catches.splice(i, 1);
        continue;
      }
      c.group.position.set(e.position.x + e.currentLateral.x, 0.02, e.position.z + e.currentLateral.y);
      const pop = Math.min(1, c.t * 6);
      // Shrink to fit the globe, and pop back to full size in the last moment
      const left = c.hold - c.t;
      const k = 1 - (1 - c.shrink) * Math.min(1, c.t * 5, Math.max(0, left) * 6);
      e.meshRoot.scale.setScalar(e.visualScale * k);
      const shake = Math.sin(c.t * 22) * 0.12 * (1 - c.t / c.hold);
      c.group.scale.setScalar(0.2 + 0.8 * pop);
      c.group.rotation.z = shake;
      c.flakes.rotation.y += dt * 4;
      c.flakes.rotation.x = Math.sin(c.t * 5) * 0.4;
      if (c.cracked) c.bubble.material = this.mats.ghostBad;
    }
  }

  reset() {
    this.traps.forEach((t) => this.scene.remove(t.model));
    this.catches.forEach((c) => this.scene.remove(c.group));
    this.traps = [];
    this.catches = [];
    this.placing = false;
    this.hideGhost();
  }
}
