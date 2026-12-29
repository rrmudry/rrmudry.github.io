import * as THREE from 'three';
import { GAME_CONFIG, ACTIVE_MAP } from '../game/Config.js';
import { buildNutcrawler, RIDE_HEIGHT } from './NutcrawlerModel.js';

const PORCH_EDGE = 2.75; // Distance from the workshop center to the lip of its stone porch
const PORCH_HEIGHT = 0.7;
const GRAVITY = 15;

// How deep or squeaky each elf sounds: driver first, then gunners in seat order
const VOICES = [1.0, 1.18, 0.9, 0.72, 1.32];
const IDLE_HOLLERS = ['woohoo', 'hoot', 'yeehaw', 'giggle', 'yip', 'whee'];
const SHOUT_TEXT = { yeehaw: 'YEE-HAW!', woohoo: 'WOO-HOO!', whoa: 'WHOA-A-A!', whee: 'WHEEEE!' };

const wrapAngle = (a) => {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
};
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/** Workshop -> portal centerline with rounded corners, sampled evenly by distance */
function buildRoute() {
  const wps = ACTIVE_MAP.waypoints;
  const n = wps.length;
  const last = new THREE.Vector2(wps[n - 1].x, wps[n - 1].z);
  const prev = new THREE.Vector2(wps[n - 2].x, wps[n - 2].z);
  const inward = last.clone().sub(prev).normalize();
  const pts = [last.clone().addScaledVector(inward, 2.9)];
  for (let i = n - 2; i >= 1; i--) pts.push(new THREE.Vector2(wps[i].x, wps[i].z));
  const first = new THREE.Vector2(wps[0].x, wps[0].z);
  pts.push(first.clone().add(new THREE.Vector2(wps[1].x, wps[1].z).sub(first).normalize().multiplyScalar(2.2)));

  const dense = [pts[0].clone()];
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1], c = pts[i], b = pts[i + 1];
    const cut = Math.min(2.1, a.distanceTo(c) * 0.45, b.distanceTo(c) * 0.45);
    const p0 = c.clone().add(a.clone().sub(c).setLength(cut));
    const p1 = c.clone().add(b.clone().sub(c).setLength(cut));
    for (let s = 0; s <= 12; s++) {
      const t = s / 12;
      dense.push(new THREE.Vector2(
        (1 - t) ** 2 * p0.x + 2 * (1 - t) * t * c.x + t * t * p1.x,
        (1 - t) ** 2 * p0.y + 2 * (1 - t) * t * c.y + t * t * p1.y
      ));
    }
  }
  dense.push(pts[pts.length - 1].clone());

  const step = 0.2;
  const out = [];
  let carry = 0;
  for (let i = 0; i < dense.length - 1; i++) {
    const len = dense[i].distanceTo(dense[i + 1]);
    let d = carry;
    while (d < len) {
      out.push(dense[i].clone().lerp(dense[i + 1], d / len));
      d += step;
    }
    carry = d - len;
  }
  return { points: out, step, length: (out.length - 1) * step };
}

/**
 * The Nutcrawler: launches from the workshop garage, tears down the road toward the portal,
 * pulls a handbrake turn and races home, with a crew of elves shooting the whole way.
 *
 * The body rides on three loose springs (heave, pitch, roll) that are kicked by steering,
 * acceleration and random bumps. That spring state is what makes the driving look unhinged.
 */
export class Nutcrawler {
  constructor(scene, hooks) {
    this.scene = scene;
    this.hooks = hooks; // { effects, sound, damage, splash, popup, shake, setGarage }
    this.route = buildRoute();
    this.active = false;
    this.model = null;
    this.modelLevel = 0;
    this.pos = new THREE.Vector3();
  }

  /**
   * An elf shouts: sound, thrown-back head and sometimes a speech popup.
   * who: 0 = driver, 1+ = gunners
   */
  holler(kind, who = 0, { delay = 0, text = false } = {}) {
    const crew = [this.model.driver, ...this.model.gunners.map((g) => g.elf)];
    const i = who % crew.length;
    this.hooks.sound.playElfHoller(kind, VOICES[i], delay);
    crew[i].shout = 1;
    this.hollerTimer = 1.1 + this.hollerRandom() * 1.3;
    if (text) this.hooks.popup(this.pos, SHOUT_TEXT[kind], '#fef3c7');
  }

  /** Private random stream, so chatter never changes how the battle plays out */
  hollerRandom() {
    this.hollerSeed = (this.hollerSeed * 16807) % 2147483647;
    return this.hollerSeed / 2147483647;
  }

  updateHollers(dt) {
    for (const elf of [this.model.driver, ...this.model.gunners.map((g) => g.elf)]) {
      elf.shout = Math.max(0, (elf.shout || 0) - dt * 1.5);
    }
    if (!this.launchYell && this.time > 1.15) {
      // Let the horn finish, then everybody loses it
      this.launchYell = true;
      this.holler('yeehaw', 0, { text: true });
      this.holler('woohoo', 2, { delay: 0.3 });
      return;
    }
    this.hollerTimer -= dt;
    if (this.launchYell && this.hollerTimer <= 0) {
      const r = this.hollerRandom();
      this.holler(IDLE_HOLLERS[Math.floor(r * IDLE_HOLLERS.length)], Math.floor(this.hollerRandom() * 5));
    }
  }

  get speedNorm() {
    return this.active ? clamp(this.v / 12, 0, 1) : 0;
  }

  launch(tier, damageMult = 1) {
    if (this.active) return false;
    if (!this.model || this.modelLevel !== tier.level) {
      this.model?.dispose();
      this.model = buildNutcrawler(tier.crew);
      this.modelLevel = tier.level;
    }
    this.tier = tier;
    this.damageMult = damageMult;
    this.active = true;
    this.phase = 'out'; // out -> spin -> home
    this.leg = 0;
    this.s = 0.2;
    this.v = 2;
    this.travel = 0;
    this.time = 0;
    this.swerveA = Math.random() * 6.28;
    this.swerveB = Math.random() * 6.28;
    this.air = PORCH_HEIGHT;
    this.vy = 0;
    this.grounded = true;
    this.heave = 0; this.heaveV = 0;
    this.pitch = 0; this.pitchV = -2.4; // Squat + wheelie off the line
    this.roll = 0; this.rollV = 0;
    this.whip = 0; this.whipV = 0;
    this.slip = 0;
    this.spinT = 0;
    this.nextBump = 1.5;
    this.nextHop = 13;
    this.puffTimer = 0;
    this.bonked = new Set();
    this.bonkCount = 0;
    this.launchYell = false;
    this.hollerTimer = 1;
    this.hollerSeed = 1 + (this.hollerSeed || 1224);
    this.model.root.position.set(0, 0, 0);
    this.model.beam.visible = true;

    const p0 = this.sample(this.s);
    const p1 = this.sample(this.s + 0.4);
    this.yaw = Math.atan2(p1.x - p0.x, p1.y - p0.y);
    this.heading = this.yaw;
    this.pos.set(p0.x, 0, p0.y);
    this.model.gunners.forEach((g, i) => {
      g.cooldown = 0.5 + i * 0.2;
      g.recoil = 0;
      g.elf.root.rotation.y = 0;
    });
    this.scene.add(this.model.root);
    this.hooks.setGarage(true);
    this.hooks.sound.playNutcrawlerHorn();
    this.applyPose(0);
    return true;
  }

  sample(s) {
    const { points, step, length } = this.route;
    const f = clamp(s, 0, length) / step;
    const i = Math.min(points.length - 2, Math.floor(f));
    return points[i].clone().lerp(points[i + 1], f - i);
  }

  /** Centerline plus swerve offset (swerving fades out near the garage door) */
  drivePoint(s) {
    const c = this.sample(s);
    const a = this.sample(s - 0.4);
    const b = this.sample(s + 0.4);
    const t = b.sub(a).normalize();
    const fade = clamp((s - 4.5) / 4, 0, 1);
    const leg = this.leg * 2.1;
    const off = fade * (0.46 * Math.sin(s * 0.62 + this.swerveA + leg) + 0.22 * Math.sin(s * 1.45 + this.swerveB + leg));
    return c.add(new THREE.Vector2(-t.y, t.x).multiplyScalar(off));
  }

  groundHeight() {
    return this.s < PORCH_EDGE ? PORCH_HEIGHT : 0;
  }

  hop(vy) {
    if (!this.grounded) return;
    this.grounded = false;
    this.vy = vy;
    this.pitchV -= 1.6;
  }

  update(dt, elapsed, enemies) {
    if (!this.active) return;
    // Fixed small substeps keep the springs stable at 3x speed on slow Chromebooks
    let left = dt;
    while (left > 0 && this.active) {
      const h = Math.min(left, 1 / 90);
      this.step(h);
      left -= h;
    }
    if (!this.active) return;
    this.time += dt;
    this.ramEnemies(enemies);
    this.fireWeapons(dt, elapsed, enemies);
    this.spawnDust(dt);
    this.updateHollers(dt);
    this.applyPose(elapsed);
  }

  step(dt) {
    const dirSign = this.phase === 'home' ? -1 : 1;
    let accel = 0;
    let yawRate = 0;

    if (this.phase === 'spin') {
      // Handbrake 180
      this.spinT += dt / 0.75;
      const prev = this.yaw;
      const ease = 1 - Math.pow(1 - Math.min(1, this.spinT), 2.2);
      this.yaw = this.spinFrom + Math.PI * ease;
      yawRate = wrapAngle(this.yaw - prev) / dt;
      this.v = Math.max(1.2, this.v - 16 * dt);
      if (this.spinT >= 1) {
        this.phase = 'home';
        this.leg = 1;
        this.bonked.clear();
        this.heading = this.yaw;
        this.pitchV -= 2.6;
        this.nextHop = this.travel + 9;
      }
    } else {
      // Ease off before tight bends
      const here = this.sample(this.s);
      const ahead = this.sample(this.s + dirSign * 2.4);
      const far = this.sample(this.s + dirSign * 4.6);
      const bend = Math.abs(wrapAngle(
        Math.atan2(far.x - ahead.x, far.y - ahead.y) - Math.atan2(ahead.x - here.x, ahead.y - here.y)
      )) || 0;
      let want = this.tier.speed * (1 - clamp(bend * 0.3, 0, 0.45));
      if (this.phase === 'out' && this.route.length - this.s < 3) want *= 0.75;
      const prevV = this.v;
      this.v += clamp(want - this.v, -22 * dt, 15 * dt);
      accel = (this.v - prevV) / dt;
      this.s += dirSign * this.v * dt;
      this.travel += this.v * dt;

      const p = this.drivePoint(this.s);
      const q = this.drivePoint(this.s + dirSign * 0.7);
      const aim = Math.atan2(q.x - p.x, q.y - p.y);
      const turn = wrapAngle(aim - this.heading);
      const prevHeading = this.heading;
      this.heading += turn * Math.min(1, dt * 13);
      yawRate = wrapAngle(this.heading - prevHeading) / dt;
      // Tail-out slide: nose points deeper into the turn than the direction of travel
      this.slip += (clamp(yawRate * 0.13, -0.6, 0.6) - this.slip) * Math.min(1, dt * 7);
      this.yaw = this.heading + this.slip;
      this.pos.x = p.x;
      this.pos.z = p.y;

      if (this.phase === 'out' && this.s >= this.route.length - 0.3) {
        this.phase = 'spin';
        this.spinT = 0;
        this.spinFrom = this.yaw;
        this.hooks.sound.playSkid();
        this.holler('whoa', 0, { text: true });
        this.holler('whee', 1, { delay: 0.25 });
        this.hooks.effects.spawnShockwave(this.pos, 2.4, 0xffffff);
      } else if (this.phase === 'home' && this.s <= 0.4) {
        this.finish();
        return;
      }
    }

    // Bumps & jumps
    if (this.grounded) {
      if (this.travel > this.nextBump) {
        this.nextBump = this.travel + 0.9 + Math.random() * 1.5;
        this.heaveV += 1.2 + Math.random() * 1.7;
        this.pitchV += (Math.random() - 0.5) * 3.4;
        this.rollV += (Math.random() - 0.5) * 4.2;
      }
      const cr = ACTIVE_MAP.crossing;
      const onPlaza = cr && Math.hypot(this.pos.x - cr.x, this.pos.z - cr.z) < 1.6;
      if (this.phase === 'home' && this.s < 5.1 && this.s > 3.2) {
        this.hop(5.8); // Leap back up onto the porch
      } else if (this.phase !== 'spin' && this.s > 9 && (this.travel > this.nextHop || (onPlaza && this.travel > this.nextHop - 8))) {
        this.nextHop = this.travel + 15 + Math.random() * 6;
        this.hop(onPlaza ? 6.2 : 4.2 + Math.random() * 1.2);
        this.holler(this.hollerRandom() < 0.5 ? 'whee' : 'woohoo', 1 + Math.floor(this.hollerRandom() * 3), { text: true });
      }
    }

    // Vertical motion
    const ground = this.groundHeight();
    if (this.grounded && this.air > ground + 0.01) {
      this.grounded = false;
      this.vy = 1.8;
    }
    if (!this.grounded) {
      this.vy -= GRAVITY * dt;
      this.air += this.vy * dt;
      if (this.air <= ground && this.vy < 0) {
        const hit = -this.vy;
        this.air = ground;
        this.grounded = true;
        this.vy = 0;
        this.heaveV -= hit * 0.95;
        this.pitchV += hit * 0.35;
        this.rollV += (Math.random() - 0.5) * hit * 1.1;
        if (hit > 2.5) {
          this.hooks.sound.playSuspensionThump(hit / 6);
          this.hooks.shake(Math.min(0.16, hit * 0.022));
          this.hooks.effects.spawnShockwave(this.pos, 1.5, 0xe0f2fe);
          this.hooks.effects.spawnDebrisBurst(this.pos.clone().setY(0.3), 0xffffff, 5, 3.4, false);
        }
      }
    } else {
      this.air = ground;
    }

    this.stepSuspension(dt, yawRate, accel);
  }

  /** Loose, underdamped suspension */
  stepSuspension(dt, yawRate, accel) {
    const lateral = clamp(this.v * yawRate, -34, 34);
    this.rollV += (-58 * this.roll - 2.3 * this.rollV + lateral * 0.72) * dt;
    this.roll = clamp(this.roll + this.rollV * dt, -0.46, 0.46);
    this.pitchV += (-62 * this.pitch - 2.6 * this.pitchV - clamp(accel, -22, 16) * 0.55) * dt;
    this.pitch = clamp(this.pitch + this.pitchV * dt, -0.36, 0.3);
    this.heaveV += (-95 * this.heave - 2.9 * this.heaveV) * dt;
    this.heave = clamp(this.heave + this.heaveV * dt, -0.34, 0.4);
    // Floppy hats + antenna lag behind the body
    this.whipV += (-40 * this.whip - 2.2 * this.whipV - this.rollV * 9) * dt;
    this.whip = clamp(this.whip + this.whipV * dt, -0.9, 0.9);
  }

  ramEnemies(enemies) {
    if (this.air > 1.3) return;
    for (const e of enemies) {
      if (e.dead || e.reachedEnd || e.isFlying || this.bonked.has(e)) continue;
      const dx = e.position.x + e.currentLateral.x - this.pos.x;
      const dz = e.position.z + e.currentLateral.y - this.pos.z;
      if (dx * dx + dz * dz > (e.isBoss ? 4.2 : 2.3)) continue;
      this.bonked.add(e);
      this.bonkCount++;
      e.applyBonk(this.tier.stunDuration);
      this.hooks.sound.playBonk();
      this.hooks.effects.spawnBurst(e.getHitPoint(), 0xfef08a, 7, 4.6);
      this.heaveV += 1.1;
      this.rollV += (Math.random() - 0.5) * 3;
      if (this.bonkCount % 3 === 1) {
        this.hooks.popup(e.position, ['BONK!', 'JINGLE THIS!', 'SPECIAL DELIVERY!', 'OUT OF THE WAY!'][Math.floor(this.bonkCount / 3) % 4], '#fde047');
      }
      this.hooks.damage(e, this.tier.ramDamage * this.damageMult, 0.5);
    }
  }

  fireWeapons(dt, elapsed, enemies) {
    const m = this.model;
    for (const g of m.gunners) {
      const w = GAME_CONFIG.nutcrawler.weapons[g.weaponId];
      g.cooldown -= dt;
      g.recoil = Math.max(0, g.recoil - dt * 5);
      if (g.weapon.spinner) g.weapon.spinner.rotation.z += dt * (g.firing ? 26 : 5);

      let best = null;
      let bestD = w.range * w.range;
      for (const e of enemies) {
        if (e.dead || e.reachedEnd) continue;
        const d = (e.position.x - this.pos.x) ** 2 + (e.position.z - this.pos.z) ** 2;
        // Spread fire around: each gunner prefers a slightly different distance
        const score = Math.abs(d - g.phase * 3.5);
        if (d < w.range * w.range && score < bestD) {
          bestD = score;
          best = e;
        }
      }
      g.firing = !!best && this.time > 0.45;

      const wantYaw = best
        ? wrapAngle(Math.atan2(best.position.x - this.pos.x, best.position.z - this.pos.z) - this.yaw)
        : Math.sin(elapsed * 2.2 + g.phase) * 0.7;
      const rot = g.elf.root.rotation;
      rot.y += wrapAngle(wantYaw - rot.y) * Math.min(1, dt * 12);

      if (g.firing && g.cooldown <= 0) {
        g.cooldown = (1 / w.rate) * (0.9 + Math.random() * 0.2);
        g.recoil = 1;
        this.shoot(g, w, best);
      }
    }
  }

  shoot(g, w, target) {
    const muzzle = g.weapon.group.localToWorld(new THREE.Vector3(0, 0.05, g.weapon.muzzle));
    const dir = target.getHitPoint().sub(muzzle).normalize();
    const dmg = w.damage * this.tier.weaponMult * this.damageMult;
    const { effects, sound } = this.hooks;
    sound.playElfWeapon(g.weaponId);
    if (g.weaponId === 'gumdrop') {
      effects.spawnMuzzleFlash(muzzle, 0xfef08a, 0.16);
    } else {
      effects.spawnMuzzleFlash(muzzle, 0xfb7185, 0.36);
      effects.spawnSmokePuff(muzzle, 0xffe4e6, 0.2, dir, 1.6);
      this.rollV -= Math.sin(g.elf.root.rotation.y) * 1.1;
      this.pitchV -= Math.cos(g.elf.root.rotation.y) * 0.8;
    }
    effects.spawnProjectile({
      startPos: muzzle,
      target,
      tower: { tierIndex: this.tier.level - 1 },
      speed: w.speed,
      arcHeight: w.arc,
      style: g.weaponId,
      onImpact: (pos) => {
        if (w.splash > 0) {
          effects.spawnElfWeaponImpact(g.weaponId, pos, w.splash);
          sound.playElfImpact(g.weaponId);
          this.hooks.splash(pos, w.splash, dmg, w.pierce);
        } else {
          effects.spawnBurst(pos, 0xf472b6, 2, 2.4);
          if (!target.dead && !target.reachedEnd) this.hooks.damage(target, dmg, w.pierce);
        }
      }
    });
  }

  spawnDust(dt) {
    this.puffTimer -= dt;
    if (this.puffTimer > 0) return;
    const hard = this.phase === 'spin' || Math.abs(this.slip) > 0.2;
    this.puffTimer = this.hooks.effects.lowQuality ? 0.16 : hard ? 0.035 : 0.07;
    const back = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const side = new THREE.Vector3(back.z, 0, -back.x);
    if (this.grounded) {
      const at = this.pos.clone().addScaledVector(back, 1.25).addScaledVector(side, Math.random() < 0.5 ? 0.66 : -0.66);
      at.y = this.air + 0.2;
      this.hooks.effects.spawnSmokePuff(at, 0xf1f5f9, hard ? 0.32 : 0.2, back, hard ? 3.6 : 2);
    }
    if (Math.random() < 0.35) {
      const ex = this.model.body.localToWorld(this.model.exhausts[Math.random() < 0.5 ? 0 : 1].clone());
      this.hooks.effects.spawnSmokePuff(ex, Math.random() < 0.5 ? 0xfda4af : 0x64748b, 0.13, back, 1.2);
    }
  }

  applyPose(elapsed) {
    const m = this.model;
    m.root.position.set(this.pos.x, this.air + 0.1, this.pos.z);
    m.root.rotation.y = this.yaw;
    m.gear.rotation.x = this.grounded ? 0 : clamp(-this.vy * 0.05, -0.22, 0.22);
    m.body.position.y = RIDE_HEIGHT + this.heave + (this.grounded ? 0 : 0.1);
    // Roll to the outside of the turn, like a top-heavy truck
    m.body.rotation.set(this.pitch, 0, this.roll);
    m.body.position.x = -this.roll * 0.35;
    m.setTread(this.travel);

    for (const sp of m.springs) {
      const top = m.body.position.y - 0.05 + sp.x * Math.sin(this.roll) - sp.z * Math.sin(this.pitch);
      sp.mesh.scale.y = Math.max(0.16, top - 0.44);
    }

    const steer = clamp(this.slip * 3.2 + Math.sin(this.travel * 1.3) * 0.5, -1.8, 1.8);
    m.wheel.rotation.z = -steer;
    m.antenna.rotation.set(clamp(-this.v * 0.035 - this.pitchV * 0.08, -0.8, 0.5), 0, this.whip * 0.9);

    const bounce = Math.max(0, -this.heaveV * 0.045) + (this.grounded ? 0 : 0.12);
    const d = m.driver;
    d.root.position.y = 0.1 + bounce * 0.6;
    d.torso.rotation.set(0.12 - this.pitch * 0.8, 0, -this.roll * 0.9);
    d.head.rotation.set(Math.sin(elapsed * 9) * 0.05, clamp(this.slip * 1.6, -0.6, 0.6), -this.roll * 0.4);
    d.hat.rotation.set(-0.35 - clamp(this.v * 0.04, 0, 0.5), 0, this.whip);
    // Hands follow the rim; a hollering driver throws one arm in the air
    const yell = Math.min(1, (d.shout || 0) * 2);
    d.head.rotation.x -= yell * 0.4;
    d.leftArm.rotation.set(-0.15 - steer * 0.22, 0, 0);
    d.rightArm.rotation.set(-0.15 + steer * 0.22 - yell * (1.5 + Math.sin(elapsed * 22) * 0.25), 0, 0);

    for (const g of m.gunners) {
      const e = g.elf;
      const jig = Math.sin(elapsed * 11 + g.phase);
      e.root.position.y = g.seatY + bounce + Math.max(0, jig) * 0.03;
      // The front gunner never leans below level, so the bazooka stays above the windshield frame
      const front = g === m.gunners[0];
      const lean = -0.06 - g.recoil * 0.22 - this.pitch * 0.6;
      e.torso.rotation.set(front ? Math.min(lean, -0.06) : lean, 0, -this.roll * (front ? 0.3 : 0.8) * Math.cos(e.root.rotation.y));
      e.head.rotation.x = -Math.min(1, (e.shout || 0) * 2) * 0.45;
      e.head.rotation.z = Math.sin(elapsed * 7 + g.phase) * 0.1;
      e.hat.rotation.set(-0.3 + this.heaveV * 0.08, 0, this.whip * Math.cos(e.root.rotation.y));
      if (e.legs) e.legs.rotation.y = -e.root.rotation.y * 0.75; // Stay seated while the torso swivels
      // Long hair streams out behind with speed and swings with the body
      e.hair?.rotation.set(0.12 + clamp(this.v * 0.05, 0, 0.6) + jig * 0.07 - this.heaveV * 0.06, 0, this.whip * 0.6 * Math.cos(e.root.rotation.y));
      g.weapon.group.position.z = 0.16 - g.recoil * 0.13;
    }
  }

  /* ---------- Armory display: drives in place on the pedestal ---------- */
  showroom(tier, floorY) {
    this.model = buildNutcrawler(tier.crew);
    this.modelLevel = tier.level;
    this.model.beam.visible = false; // No road to light up
    this.tier = tier;
    this.damageMult = 1;
    Object.assign(this, {
      v: 7, travel: 0, time: 1, slip: 0, yaw: 0, vy: 0, grounded: true, air: floorY - 0.1,
      heave: 0, heaveV: 0, pitch: 0, pitchV: -1.5, roll: 0, rollV: 0, whip: 0, whipV: 0,
      nextBump: 1, hollerSeed: 1224, demoFire: 0
    });
    this.pos.set(0, 0, 0);
    this.scene.add(this.model.root);
  }

  /** Test Fire button: every elf blasts away and whoops about it */
  showroomFire() {
    this.demoFire = 1.8;
    const aim = (angle, dist) => {
      const a = this.yaw + angle;
      const position = new THREE.Vector3(Math.sin(a) * dist, 0.2, Math.cos(a) * dist);
      return { position, dead: false, reachedEnd: false, getHitPoint: () => position.clone().setY(0.8) };
    };
    this.demoTargets = [aim(0.15, 4.6), aim(0.8, 5), aim(-0.8, 5.2), aim(1.5, 4.8)];
    this.model.gunners.forEach((g, i) => { g.cooldown = 0.15 + i * 0.15; });
    this.holler('yeehaw', 0);
    this.holler(['woohoo', 'hoot', 'whee'][Math.floor(this.hollerRandom() * 3)], 1 + Math.floor(this.hollerRandom() * 3), { delay: 0.35 });
  }

  updateShowroom(dt, elapsed) {
    this.travel += this.v * dt;
    if (this.travel > this.nextBump) {
      this.nextBump = this.travel + 2 + Math.random() * 3;
      this.heaveV += 0.9 + Math.random() * 1.1;
      this.pitchV += (Math.random() - 0.5) * 2;
      this.rollV += (Math.random() - 0.5) * 2.4;
    }
    const sway = Math.sin(elapsed * 1.9);
    this.slip = sway * 0.25;
    for (let left = dt; left > 0; left -= 1 / 90) this.stepSuspension(Math.min(left, 1 / 90), sway * 0.9, 0);
    this.demoFire = Math.max(0, this.demoFire - dt);
    this.fireWeapons(dt, elapsed, this.demoFire > 0 ? this.demoTargets : []);
    for (const elf of [this.model.driver, ...this.model.gunners.map((g) => g.elf)]) {
      elf.shout = Math.max(0, (elf.shout || 0) - dt * 1.5);
    }
    this.applyPose(elapsed);
  }

  closeShowroom() {
    this.scene.remove(this.model.root);
    this.model.dispose();
    this.model = null;
  }

  finish() {
    this.holler('yeehaw', 0);
    this.holler('woohoo', 1, { delay: 0.15 });
    this.active = false;
    this.scene.remove(this.model.root);
    this.hooks.effects.spawnSmokePuff(this.pos.clone().setY(1.4), 0xf1f5f9, 0.5, null, 0);
    this.hooks.setGarage(false);
    this.hooks.onDone?.(this.bonkCount);
  }

  /** Remove immediately (restart / leaving the title screen) */
  cancel() {
    if (!this.active) return;
    this.active = false;
    this.scene.remove(this.model.root);
    this.hooks.setGarage(false);
  }
}
