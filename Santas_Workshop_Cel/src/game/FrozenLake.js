import * as THREE from 'three';
import { cone as coneShape } from '../entities/RoundShapes.js';
import { ACTIVE_MAP, GAME_CONFIG, PATH_WAYPOINTS, SHORTCUT, isOnLakeAt } from './Config.js';
import { Enemy } from '../entities/Enemy.js';

/**
 * Frozen Lake map: the shortcut across the ice.
 *
 * While the ice is whole, enemies take the shortcut. A heavy enemy (Coal Golem, Abominable
 * Snowman, Krampus) cracks the ice as it crosses, then breaks through: it floats in the hole,
 * frozen in a block of ice, and counts as frozen for Hot Cocoa. While the hole is open, enemies
 * at the fork go the long way around, and anyone already on the shortcut falls in too.
 * The hole freezes over again after a while. Flying enemies always take the shortcut.
 */
const CRACK_POOL = 60;
const CRACK_FADE = 40;

function crackTexture(seed) {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  let r = seed * 9301 + 49297;
  const rand = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  g.lineCap = 'round';
  const branch = (x, y, angle, len, width, depth) => {
    let cx = x, cy = y;
    const steps = 5 + Math.floor(rand() * 4);
    g.beginPath();
    g.moveTo(cx, cy);
    for (let i = 0; i < steps; i++) {
      angle += (rand() - 0.5) * 0.9;
      cx += Math.cos(angle) * (len / steps);
      cy += Math.sin(angle) * (len / steps);
      g.lineTo(cx, cy);
      if (depth > 0 && rand() < 0.35) branch(cx, cy, angle + (rand() < 0.5 ? -1 : 1) * (0.6 + rand() * 0.6), len * 0.45, width * 0.6, depth - 1);
    }
    g.lineWidth = width;
    g.stroke();
  };
  for (const [color, w] of [['rgba(255,255,255,0.9)', 11], ['rgba(15,40,90,0.95)', 5.5]]) {
    g.strokeStyle = color;
    r = seed * 9301 + 49297;
    const arms = 4 + Math.floor(rand() * 3);
    for (let a = 0; a < arms; a++) branch(size / 2, size / 2, (a / arms) * Math.PI * 2 + rand() * 0.6, size * (0.3 + rand() * 0.18), w, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const isHeavy = (e) => e.isBoss || e.config.scale >= 1.3;

export class FrozenLake {
  constructor(engine) {
    this.lake = ACTIVE_MAP.lake && SHORTCUT ? ACTIVE_MAP.lake : null;
    if (!this.lake) return;
    this.engine = engine;
    this.scene = engine.scene;
    this.cfg = GAME_CONFIG.lakeIce;

    // The stretch of the shortcut that is on the ice
    this.from = PATH_WAYPOINTS[SHORTCUT.fork];
    this.to = PATH_WAYPOINTS[SHORTCUT.merge];
    this.intact = true;
    this.hole = null;
    this.walkers = new Map();
    this.cubes = [];

    Enemy.takeShortcut = (e) => e.isFlying || this.intact;

    // Crack decals
    const geo = new THREE.PlaneGeometry(1, 1);
    geo.rotateX(-Math.PI / 2);
    const textures = [1, 2, 3, 4].map(crackTexture);
    this.decals = [];
    for (let i = 0; i < CRACK_POOL; i++) {
      const m = new THREE.Mesh(
        geo,
        new THREE.MeshBasicMaterial({ map: textures[i % 4], transparent: true, opacity: 0, depthWrite: false })
      );
      m.visible = false;
      m.renderOrder = 1;
      this.scene.add(m);
      this.decals.push({ mesh: m, age: CRACK_FADE });
    }
    this.nextDecal = 0;

    // Open-water hole, shown where the ice breaks
    this.holeGroup = new THREE.Group();
    const water = new THREE.Mesh(
      new THREE.CircleGeometry(this.cfg.holeRadius, 28),
      new THREE.MeshLambertMaterial({ color: 0x0b3b5e, emissive: 0x082f49, emissiveIntensity: 0.4, transparent: true })
    );
    water.rotation.x = -Math.PI / 2;
    water.position.y = 0.2;
    this.ripple = new THREE.Mesh(
      new THREE.RingGeometry(0.5, 0.62, 28),
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.5, depthWrite: false })
    );
    this.ripple.rotation.x = -Math.PI / 2;
    this.ripple.position.y = 0.21;
    this.holeGroup.add(water, this.ripple);
    const chunkMat = new THREE.MeshLambertMaterial({ color: 0xf0f9ff, emissive: 0x7dd3fc, emissiveIntensity: 0.15 });
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + (i % 3) * 0.2;
      const chunk = new THREE.Mesh(new THREE.BoxGeometry(0.5 + (i % 3) * 0.18, 0.12, 0.34), chunkMat);
      const rr = this.cfg.holeRadius * (0.95 + (i % 2) * 0.12);
      chunk.position.set(Math.cos(a) * rr, 0.22, Math.sin(a) * rr);
      chunk.rotation.set((i % 2 ? 0.25 : -0.2), -a, (i % 3) * 0.15);
      this.holeGroup.add(chunk);
    }
    this.holeGroup.visible = false;
    this.scene.add(this.holeGroup);
    this.water = water;

    // Ice cube shared parts
    this.cubeGeo = new THREE.BoxGeometry(1, 1, 1);
    this.cubeMat = new THREE.MeshLambertMaterial({
      color: 0xcff3ff, emissive: 0x38bdf8, emissiveIntensity: 0.3, transparent: true, opacity: 0.3, depthWrite: false
    });
    this.frostMat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xbae6fd, emissiveIntensity: 0.3 });
    this.edgeGeo = new THREE.EdgesGeometry(this.cubeGeo);
    this.edgeMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 });
    this.icicleGeo = coneShape(0.07, 0.34, 5);
    this.icicleGeo.rotateX(Math.PI);
  }

  onIce(x, z, scale = 0.95) {
    return isOnLakeAt(this.lake, x, z, scale);
  }

  addCrack(x, z, size) {
    const d = this.decals[this.nextDecal];
    this.nextDecal = (this.nextDecal + 1) % CRACK_POOL;
    d.age = 0;
    d.mesh.position.set(x + (Math.random() - 0.5) * 0.5, 0.17, z + (Math.random() - 0.5) * 0.5);
    d.mesh.rotation.y = Math.random() * Math.PI * 2;
    d.mesh.scale.setScalar(size * (0.85 + Math.random() * 0.4));
    d.mesh.visible = true;
  }

  breakIce(x, z, culprit) {
    const fx = this.engine.effects;
    this.intact = false;
    this.hole = { x, z, timer: this.cfg.refreezeSec, t: 0 };
    this.holeGroup.position.set(x, 0, z);
    this.holeGroup.visible = true;
    this.holeGroup.scale.setScalar(0.2);
    this.water.material.opacity = 1;
    for (let i = 0; i < 4; i++) this.addCrack(x + (Math.random() - 0.5) * 2, z + (Math.random() - 0.5) * 2, 3);
    const p = new THREE.Vector3(x, 0.4, z);
    fx.spawnBurst(p, 0xe0f2fe, 30, 6.5);
    fx.spawnBurst(p, 0x38bdf8, 16, 4.5);
    fx.spawnShockwave(new THREE.Vector3(x, 0.15, z), 2.6, 0x7dd3fc);
    this.engine.shakeIntensity = Math.max(this.engine.shakeIntensity, 0.3);
    this.engine.sound.playIceBreak?.();
    this.engine.spawnWorldPopup(p, `💥 ${culprit.isBoss ? 'KRAMPUS' : culprit.config.name.toUpperCase()} BROKE THE ICE!`, '#bae6fd');
    this.engine.ui.showBanner('🧊 THE ICE BROKE!', 'Enemies have to take the long way around until it freezes over.');
  }

  freeze(e, heavy) {
    const sec = heavy ? (e.isBoss ? this.cfg.cubeHeavySec * 0.5 : this.cfg.cubeHeavySec) : this.cfg.cubeLightSec;
    e.cubeTimer = sec;
    e.chillTimer = Math.max(e.chillTimer, sec + 3);
    e.cubeImmune = sec + 4;
    // Pull it into the water
    const h = this.hole;
    const dx = e.position.x - h.x;
    const dz = e.position.z - h.z;
    const d = Math.hypot(dx, dz);
    const keep = Math.min(d, this.cfg.holeRadius * 0.45);
    if (d > 0.01) {
      e.position.x = h.x + (dx / d) * keep;
      e.position.z = h.z + (dz / d) * keep;
    }
    e.currentLateral.set(0, 0);

    const size = Math.max(1.0, e.hpBarHeight * 0.72);
    const g = new THREE.Group();
    const block = new THREE.Mesh(this.cubeGeo, this.cubeMat);
    block.scale.set(size * 1.05, size * 1.15, size * 1.05);
    block.position.y = size * 0.55;
    const edges = new THREE.LineSegments(this.edgeGeo, this.edgeMat);
    edges.scale.copy(block.scale);
    edges.position.copy(block.position);
    g.add(block, edges);
    // Snow on the top edges, icicles hanging off them
    const top = size * 1.125;
    for (const side of [-1, 1]) {
      for (const along of ['x', 'z']) {
        const rim = new THREE.Mesh(this.cubeGeo, this.frostMat);
        rim.scale.set(along === 'x' ? size * 1.1 : 0.16, 0.12, along === 'x' ? 0.16 : size * 1.1);
        rim.position.set(along === 'x' ? 0 : side * size * 0.53, top, along === 'x' ? side * size * 0.53 : 0);
        g.add(rim);
      }
    }
    for (let i = 0; i < 10; i++) {
      const ic = new THREE.Mesh(this.icicleGeo, this.frostMat);
      const side = i % 2 ? 1 : -1;
      const u = (Math.floor(i / 2) / 4 - 0.5) * size * 0.9;
      if (i < 6) ic.position.set(u, top - 0.2, side * size * 0.54);
      else ic.position.set(side * size * 0.54, top - 0.2, u);
      ic.scale.setScalar(0.8 + (i % 3) * 0.4);
      g.add(ic);
    }
    g.scale.setScalar(0.3);
    this.scene.add(g);
    this.cubes.push({ e, g, t: 0 });

    const p = new THREE.Vector3(e.position.x, 0.5, e.position.z);
    this.engine.effects.spawnBurst(p, 0x7dd3fc, 14, 4);
    this.engine.sound.playSplash?.(heavy);
    this.engine.spawnWorldPopup(e.position, heavy ? '🧊 ICE CUBED!' : '🧊 SPLASH!', '#bae6fd');
  }

  update(dt, enemies) {
    if (!this.lake) return;

    for (const e of enemies) {
      if (e.dead || e.isFlying || !e.onShortcut || e.cubeTimer > 0) continue;
      const x = e.position.x + e.currentLateral.x;
      const z = e.position.z + e.currentLateral.y;
      if (!this.onIce(x, z)) continue;

      if (this.intact && isHeavy(e)) {
        // Heavy feet: cracks, then it gives way
        let w = this.walkers.get(e);
        if (!w) {
          const [lo, hi] = this.cfg.breakAfter;
          w = { walked: 0, breakAt: lo + Math.random() * (hi - lo), x, z, crack: 0 };
          this.walkers.set(e, w);
        }
        w.walked += Math.hypot(x - w.x, z - w.z);
        w.x = x;
        w.z = z;
        w.crack -= dt;
        if (w.crack <= 0) {
          this.addCrack(x, z, e.isBoss ? 3.4 : 2.5);
          w.crack = 0.4;
          this.engine.sound.playIceCreak?.();
        }
        if (w.walked >= w.breakAt) {
          this.breakIce(e.position.x, e.position.z, e);
          this.freeze(e, true);
        }
      } else if (!this.intact && this.hole && e.cubeImmune <= 0) {
        if (Math.hypot(x - this.hole.x, z - this.hole.z) < this.cfg.holeRadius * 0.9) this.freeze(e, isHeavy(e));
      }
    }

    for (const e of this.walkers.keys()) if (e.dead || e.reachedEnd || !e.onShortcut) this.walkers.delete(e);

    // Floating ice cubes follow their enemy
    for (let i = this.cubes.length - 1; i >= 0; i--) {
      const c = this.cubes[i];
      c.t += dt;
      if (c.e.dead || c.e.cubeTimer <= 0) {
        this.scene.remove(c.g);
        const p = c.g.position.clone();
        p.y = 0.7;
        this.engine.effects.spawnBurst(p, 0xe0f2fe, c.e.dead ? 10 : 20, 4.5);
        if (!c.e.dead) this.engine.sound.playGlobeShatter?.();
        this.cubes.splice(i, 1);
        continue;
      }
      c.g.position.set(c.e.position.x, c.e.group.position.y, c.e.position.z);
      c.g.rotation.copy(c.e.meshRoot.rotation);
      c.g.rotation.y = c.e.meshRoot.rotation.y;
      c.g.scale.setScalar(Math.min(1, 0.3 + c.t * 4));
    }

    // Open water: ripple, then freeze over
    if (this.hole) {
      const h = this.hole;
      h.t += dt;
      h.timer -= dt;
      this.holeGroup.scale.setScalar(Math.min(1, 0.2 + h.t * 5));
      const u = (h.t * 0.8) % 1;
      this.ripple.scale.setScalar(0.6 + u * 1.6);
      this.ripple.material.opacity = 0.5 * (1 - u);
      if (h.timer < 4) this.water.material.opacity = Math.max(0.15, h.timer / 4);
      if (h.timer <= 0) {
        this.holeGroup.visible = false;
        for (let i = 0; i < 3; i++) this.addCrack(h.x + (Math.random() - 0.5), h.z + (Math.random() - 0.5), 2.8);
        this.engine.spawnWorldPopup(new THREE.Vector3(h.x, 0.5, h.z), '❄️ FROZE OVER!', '#e0f2fe');
        this.hole = null;
        this.intact = true;
        this.walkers.clear();
      }
    }

    for (const d of this.decals) {
      if (!d.mesh.visible) continue;
      d.age += dt;
      d.mesh.material.opacity = Math.min(1, d.age * 5) * Math.max(0, 1 - Math.max(0, d.age - CRACK_FADE * 0.6) / (CRACK_FADE * 0.4)) * 0.95;
      if (d.age >= CRACK_FADE) d.mesh.visible = false;
    }
  }

  reset() {
    if (!this.lake) return;
    this.intact = true;
    this.hole = null;
    this.holeGroup.visible = false;
    this.walkers.clear();
    this.cubes.forEach((c) => this.scene.remove(c.g));
    this.cubes = [];
    this.decals.forEach((d) => {
      d.age = CRACK_FADE;
      d.mesh.visible = false;
    });
  }
}
