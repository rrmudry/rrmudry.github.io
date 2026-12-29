import * as THREE from 'three';
import { hardenCanvas } from '../scene/CelShading.js';
import { cone as coneShape, cylinder as cylinderShape, sphere as sphereShape, torus as torusShape } from '../entities/RoundShapes.js';
import { getSleighTeam, releaseSleighTeam, animateSleighTeam, prewarmSleigh } from '../entities/SleighModel.js';
import { PropBuilder, paint, bakedLitMaterial } from '../entities/BakedMesh.js';

const UP_AXIS = new THREE.Vector3(0, 1, 0);

const LIGHTNING_TIERS = [
  {
    coreColor: 0xfffbeb,
    glowColor: 0xfacc15,
    coreRadius: 0.055,
    glowRadius: 0.14,
    jitter: 0.36,
    forks: 0,
    duration: 0.24
  },
  {
    coreColor: 0xf0f9ff,
    glowColor: 0x38bdf8,
    coreRadius: 0.088,
    glowRadius: 0.23,
    jitter: 0.48,
    forks: 1,
    duration: 0.28
  },
  {
    coreColor: 0xffffff,
    glowColor: 0xc084fc,
    coreRadius: 0.125,
    glowRadius: 0.33,
    jitter: 0.62,
    forks: 2,
    duration: 0.33
  }
];

export class EffectsManager {
  constructor(scene) {
    this.scene = scene;
    this.projectiles = [];
    this.particles = [];
    this.boltGroups = [];
    this.rings = [];
    this.flashes = [];
    this.groundDecals = [];
    this.sleighRuns = [];
    prewarmSleigh(); // build the sleigh team once now, so the first strike doesn't hitch
    this.fallingPresents = [];

    // Chromebook-friendly caps to keep framerate smooth even during late waves
    this.maxGroundDecals = 16;
    this.maxParticles = 200;
    this.maxProjectiles = 55;
    this.maxFlashes = 18;
    this.maxRings = 16;
    this.maxBoltGroups = 14;

    // Shared reusable unit geometries (never reallocated per particle/projectile/bolt!)
    this.geos = {
      sphere: sphereShape(1, 8, 8),
      sphereLow: sphereShape(1, 5, 5),
      dodeca: new THREE.DodecahedronGeometry(1, 0),
      octa: new THREE.OctahedronGeometry(1, 0),
      boltCyl: cylinderShape(1, 1, 1, 6, 1, true),
      boltCap: cylinderShape(0.06, 0.06, 0.72, 6),
      ring: new THREE.RingGeometry(0.25, 0.48, 24),
      circle: new THREE.CircleGeometry(1, 12),
      decalRing: new THREE.RingGeometry(0.74, 1.0, 10),
      emberRing: new THREE.RingGeometry(0.24, 0.56, 12),
      craterTorus: torusShape(0.86, 0.14, 6, 12),
      cone: coneShape(0.11, 0.34, 5),
      plane: new THREE.PlaneGeometry(1, 0.08),
      quad: new THREE.PlaneGeometry(2.4, 2.4),
      box: new THREE.BoxGeometry(1, 1, 1)
    };
    this.geos.ring.rotateX(-Math.PI / 2);
    this.geos.circle.rotateX(-Math.PI / 2);
    this.geos.decalRing.rotateX(-Math.PI / 2);
    this.geos.emberRing.rotateX(-Math.PI / 2);
    this.geos.craterTorus.rotateX(Math.PI / 2);
    this.geos.plane.rotateX(-Math.PI / 2);
    this.geos.quad.rotateX(-Math.PI / 2);

    // High-detail painted procedural CanvasTextures for Sleigh Strike & Nutcracker blast craters
    this.sleighBlastTex = this.createSleighBlastTexture();
    const { baseTex, emberTex } = this.createNutcrackerCraterTextures();
    this.craterBaseTex = baseTex;
    this.craterEmberTex = emberTex;
    // Lightning strike marks: a few painted variants, made once and shared by every mark
    this.strikeTex = [11, 23, 37].map((seed) => this.createStrikeTextures(seed));

    // Shared projectile materials (reused across all shots, lightweight Lambert/Basic shading)
    this.projMats = {
      snowball: new THREE.MeshLambertMaterial({
        color: 0xf8fafc,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.45
      }),
      candycane: new THREE.MeshBasicMaterial({
        color: 0xfb7185
      }),
      nutcracker: new THREE.MeshBasicMaterial({
        color: 0xff6b1a
      }),
      cocoa: new THREE.MeshLambertMaterial({ color: 0x8a4a22, emissive: 0x5a2a0e, emissiveIntensity: 0.6 }),
      gumdrops: [0xef4444, 0x22c55e, 0xfacc15, 0xa855f7, 0xf97316].map(
        (color) => new THREE.MeshBasicMaterial({ color })
      )
    };
    this.gumdropIdx = 0;

    // Shared vertex-colored ammo for the cocoa tower & Nutcrawler elves
    const cane = new PropBuilder();
    cane.caneRod([[0, -0.5, 0], [0, 0, 0], [0, 0.42, 0], [0, 0.6, 0.1], [0, 0.6, 0.28], [0, 0.46, 0.36]], 0.085, 0.13);
    const cake = new PropBuilder();
    cake.add(new THREE.BoxGeometry(0.56, 0.36, 0.4), paint(0x7a3f1a));
    cake.add(new THREE.BoxGeometry(0.58, 0.08, 0.42), paint(0xfff1e0), { p: [0, 0.2, 0] });
    [0xef4444, 0x22c55e, 0xfacc15, 0xef4444].forEach((c, i) => {
      cake.add(sphereShape(0.07, 6, 5), paint(c), { p: [-0.2 + i * 0.13, 0.27, i % 2 ? 0.08 : -0.08] });
    });
    const bauble = new PropBuilder();
    bauble.add(sphereShape(0.24, 12, 10), paint(0x38bdf8));
    bauble.add(torusShape(0.24, 0.035, 5, 16), paint(0xfde047), { r: [Math.PI / 2, 0, 0] });
    bauble.add(cylinderShape(0.06, 0.06, 0.1, 7), paint(0xfbbf24), { p: [0, 0.27, 0] });
    const mallow = new PropBuilder();
    mallow.add(cylinderShape(0.75, 0.75, 0.95, 9), paint(0xfffaf3), { p: [0, 0.85, 0] });
    mallow.add(sphereShape(1, 9, 7), paint(0x8a4a22));
    this.ammoGeos = {
      bazooka: cane.buildGeometry(),
      fruitcake: cake.buildGeometry(),
      ornament: bauble.buildGeometry(),
      cocoa: mallow.buildGeometry()
    };
  }

  setLowQuality(isLow) {
    this.lowQuality = !!isLow;
    if (this.lowQuality) {
      this.maxGroundDecals = 4;
      this.maxParticles = 26;
      this.maxProjectiles = 28;
      this.maxFlashes = 5;
      this.maxRings = 5;
      this.maxBoltGroups = 5;
    } else {
      this.maxGroundDecals = 14;
      this.maxParticles = 140;
      this.maxProjectiles = 50;
      this.maxFlashes = 16;
      this.maxRings = 14;
      this.maxBoltGroups = 12;
    }
  }

  /* ============================================================
     PROJECTILES WITH DYNAMIC FLIGHT TRAILS
     ============================================================ */
  spawnProjectile({
    startPos,
    target,
    tower,
    speed = 18,
    arcHeight = 0,
    style = 'snowball',
    onImpact
  }) {
    // Enforce cap by finishing oldest projectile if saturated
    if (this.projectiles.length >= this.maxProjectiles) {
      const oldest = this.projectiles.shift();
      this.scene.remove(oldest.mesh);
    }

    let mesh;
    if (style === 'snowball') {
      mesh = new THREE.Mesh(this.geos.sphere, this.projMats.snowball);
      mesh.scale.setScalar(0.27 + tower.tierIndex * 0.06);
    } else if (style === 'candycane') {
      mesh = new THREE.Mesh(this.geos.boltCap, this.projMats.candycane);
      mesh.rotation.x = Math.PI / 2;
    } else if (style === 'cocoa') {
      mesh = new THREE.Mesh(this.ammoGeos.cocoa, bakedLitMaterial);
      mesh.scale.setScalar(0.2 + tower.tierIndex * 0.04);
    } else if (style === 'gumdrop') {
      mesh = new THREE.Mesh(this.geos.sphereLow, this.projMats.gumdrops[this.gumdropIdx++ % 5]);
      mesh.scale.setScalar(0.13);
    } else if (this.ammoGeos[style]) {
      mesh = new THREE.Mesh(this.ammoGeos[style], bakedLitMaterial);
    } else {
      mesh = new THREE.Mesh(this.geos.dodeca, this.projMats.nutcracker);
      mesh.scale.setScalar(0.28 + tower.tierIndex * 0.05);
    }

    mesh.position.copy(startPos);
    this.scene.add(mesh);

    const targetPos = target.getHitPoint
      ? target.getHitPoint()
      : target.position.clone().add(new THREE.Vector3(0, 0.9, 0));
    const dist = Math.max(0.5, startPos.distanceTo(targetPos));
    const duration = dist / speed;

    this.projectiles.push({
      mesh,
      startPos: startPos.clone(),
      target,
      lastTargetPos: targetPos,
      elapsed: 0,
      duration,
      arcHeight,
      style,
      tierIndex: tower.tierIndex,
      trailTimer: 0,
      onImpact
    });
  }

  /* ============================================================
     DETAILED FIRING ANIMATIONS (MUZZLE BLASTS, SMOKE & SPARKS)
     ============================================================ */
  spawnCannonFiringFX(muzzlePos, forwardDir, style = 'nutcracker', tierIndex = 0) {
    const dir = forwardDir.clone().normalize();

    if (style === 'nutcracker') {
      this.spawnMuzzleFlash(muzzlePos, 0xffaa00, 0.58 + tierIndex * 0.16);
      this.spawnDirectionalSparks(muzzlePos, dir, 0xff7b00, 4 + tierIndex, 6.5, 0.42);
      for (let i = 0; i < 2 + tierIndex; i++) {
        const pPos = muzzlePos.clone().addScaledVector(dir, 0.2 + Math.random() * 0.5);
        this.spawnSmokePuff(pPos, 0x475569, 0.24 + Math.random() * 0.14, dir, 1.8);
      }
      const groundFront = new THREE.Vector3(
        muzzlePos.x + dir.x * 1.1,
        0,
        muzzlePos.z + dir.z * 1.1
      );
      this.spawnGroundDecal(groundFront, 'soot', 0.85 + tierIndex * 0.15, 4.0);
    } else if (style === 'snowball') {
      this.spawnMuzzleFlash(muzzlePos, 0xbae6fd, 0.48 + tierIndex * 0.14);
      for (let i = 0; i < 2 + tierIndex; i++) {
        const pPos = muzzlePos.clone().addScaledVector(dir, 0.15 + Math.random() * 0.4);
        this.spawnSmokePuff(pPos, 0xe0f2fe, 0.22 + Math.random() * 0.12, dir, 2.2);
      }
      this.spawnDirectionalSparks(muzzlePos, dir, 0x7dd3fc, 4 + tierIndex, 5.5, 0.36);
    } else if (style === 'cocoa') {
      this.spawnMuzzleFlash(muzzlePos, 0xffd9a8, 0.3 + tierIndex * 0.07);
      for (let i = 0; i < 2 + tierIndex; i++) {
        const pPos = muzzlePos.clone().addScaledVector(dir, 0.1 + Math.random() * 0.4);
        this.spawnSmokePuff(pPos, 0xfff1e0, 0.17 + Math.random() * 0.1, dir, 1.5);
      }
      this.spawnDirectionalSparks(muzzlePos, dir, 0xb4692f, 3 + tierIndex, 4.6, 0.4);
    } else if (style === 'candycane') {
      this.spawnMuzzleFlash(muzzlePos, 0xfb7185, 0.28 + tierIndex * 0.06);
      this.spawnDirectionalSparks(muzzlePos, dir, 0xfef08a, 3, 5.0, 0.26);
    }
  }

  spawnMuzzleFlash(pos, color = 0xf97316, size = 0.55) {
    if (this.flashes.length >= this.maxFlashes) {
      const oldest = this.flashes.shift();
      this.scene.remove(oldest.mesh);
      oldest.mat.dispose();
    }
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(this.geos.sphere, mat);
    mesh.scale.setScalar(size);
    mesh.position.copy(pos);
    this.scene.add(mesh);
    this.flashes.push({ mesh, mat, baseSize: size, life: 0.15, maxLife: 0.15, expandRate: 1.1 });
  }

  _pushParticle(entry) {
    if (this.particles.length >= this.maxParticles) {
      const oldest = this.particles.shift();
      this.scene.remove(oldest.mesh);
      oldest.mesh.material.dispose();
    }
    this.particles.push(entry);
  }

  spawnSmokePuff(pos, color = 0x64748b, radius = 0.25, pushDir = null, pushSpeed = 1.0) {
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.52,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(this.geos.dodeca, mat);
    mesh.scale.setScalar(radius);
    mesh.position.copy(pos);
    this.scene.add(mesh);

    const vel = new THREE.Vector3(
      (Math.random() - 0.5) * 1.1,
      1.1 + Math.random() * 1.2,
      (Math.random() - 0.5) * 1.1
    );
    if (pushDir) {
      vel.addScaledVector(pushDir, pushSpeed * (0.5 + Math.random() * 0.7));
    }

    this._pushParticle({
      mesh,
      vel,
      baseScale: radius,
      gravity: -0.6,
      growRate: 1.7,
      life: 0.6 + Math.random() * 0.3,
      maxLife: 0.9,
      baseOpacity: 0.5
    });
  }

  spawnDirectionalSparks(pos, dir, color, count, speed, spread = 0.45) {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const mesh = new THREE.Mesh(this.geos.octa, mat);
      mesh.scale.setScalar(0.085);
      mesh.position.copy(pos);
      this.scene.add(mesh);

      const v = dir
        .clone()
        .add(
          new THREE.Vector3(
            (Math.random() - 0.5) * spread * 2,
            (Math.random() - 0.3) * spread * 2,
            (Math.random() - 0.5) * spread * 2
          )
        )
        .normalize()
        .multiplyScalar(speed * (0.6 + Math.random() * 0.7));

      this._pushParticle({
        mesh,
        vel: v,
        baseScale: 0.085,
        gravity: 8.5,
        growRate: 0,
        life: 0.28 + Math.random() * 0.2,
        maxLife: 0.48,
        baseOpacity: 1.0
      });
    }
  }

  /* ============================================================
     MULTI-STAGE IMPACT EXPLOSIONS + GROUND SURFACE EFFECTS
     ============================================================ */
  spawnSnowballImpact(impactPos, splashRadius, tierIndex = 0) {
    this.spawnMuzzleFlash(impactPos, 0xe0f2fe, 0.65 + tierIndex * 0.2);
    this.spawnShockwave(impactPos, splashRadius, 0x7dd3fc);
    if (tierIndex >= 1) {
      this.spawnShockwave(impactPos, splashRadius * 0.65, 0xffffff);
    }

    for (let i = 0; i < 4 + tierIndex * 2; i++) {
      const off = new THREE.Vector3((Math.random() - 0.5) * 0.8, 0.2, (Math.random() - 0.5) * 0.8);
      this.spawnSmokePuff(impactPos.clone().add(off), 0xf1f5f9, 0.28 + tierIndex * 0.05, null, 0);
    }

    this.spawnDebrisBurst(impactPos, 0x7dd3fc, 6 + tierIndex * 3, 5.2, true);
    this.spawnBurst(impactPos, 0xffffff, 6 + tierIndex * 2, 4.4);
    this.spawnGroundDecal(impactPos, 'frost', Math.min(2.6, splashRadius * 0.78), 10 + tierIndex * 2);
  }

  spawnNutcrackerImpact(impactPos, splashRadius, tierIndex = 0) {
    this.spawnMuzzleFlash(impactPos, 0xfff7ed, 0.72 + tierIndex * 0.24);
    this.spawnMuzzleFlash(impactPos, 0xff5500, 1.05 + tierIndex * 0.3);
    this.spawnShockwave(impactPos, Math.max(1.6, splashRadius * 1.15), 0xfb923c);
    this.spawnShockwave(impactPos, Math.max(1.0, splashRadius * 0.7), 0xfef08a);

    for (let i = 0; i < 5 + tierIndex * 2; i++) {
      const off = new THREE.Vector3((Math.random() - 0.5) * 0.7, 0.25, (Math.random() - 0.5) * 0.7);
      this.spawnSmokePuff(impactPos.clone().add(off), 0x334155, 0.32 + tierIndex * 0.07, null, 0);
    }

    this.spawnDebrisBurst(impactPos, 0xff6b00, 8 + tierIndex * 3, 6.2, true);
    this.spawnBurst(impactPos, 0xfef08a, 6 + tierIndex * 2, 5.4);
    this.spawnGroundDecal(impactPos, 'crater', Math.min(1.65, Math.max(0.95, splashRadius * 0.56)), 10 + tierIndex * 2);
  }

  spawnCandyImpact(impactPos, isCrit = false) {
    this.spawnBurst(impactPos, isCrit ? 0xfef08a : 0xfb7185, isCrit ? 9 : 4, isCrit ? 4.8 : 3.4);
    this.spawnDebrisBurst(impactPos, 0xffffff, isCrit ? 5 : 2, 4.0, false);
    if (isCrit) {
      this.spawnMuzzleFlash(impactPos, 0xfef08a, 0.45);
      this.spawnShockwave(impactPos, 1.4, 0xfef08a);
    }
  }

  spawnCocoaImpact(impactPos, splashRadius, tierIndex = 0) {
    this.spawnShockwave(impactPos, splashRadius, 0xd08a4e);
    if (tierIndex >= 1) this.spawnShockwave(impactPos, splashRadius * 0.6, 0xfff1e0);
    this.spawnDebrisBurst(impactPos, 0x7a3f1a, 7 + tierIndex * 3, 3.6, false);
    this.spawnDebrisBurst(impactPos, 0xfffaf3, 2 + tierIndex * 2, 3.8, false);
    for (let i = 0; i < 3 + tierIndex; i++) {
      const off = new THREE.Vector3((Math.random() - 0.5) * splashRadius * 0.7, 0.25, (Math.random() - 0.5) * splashRadius * 0.7);
      this.spawnSmokePuff(impactPos.clone().add(off), 0xfff3e6, 0.26 + tierIndex * 0.05, null, 0);
    }
    this.spawnGroundDecal(impactPos, 'cocoa', splashRadius * 0.62, 6 + tierIndex);
  }

  /** Elf-crew ordnance from the Nutcrawler */
  spawnElfWeaponImpact(type, pos, radius) {
    if (type === 'bazooka') {
      this.spawnFlash(pos.clone().setY(0.8), 0xffe4e6, 0.75, 0.16);
      this.spawnShockwave(pos, radius * 1.1, 0xf43f5e);
      this.spawnShockwave(pos, radius * 0.65, 0xffffff);
      this.spawnDebrisBurst(pos, 0xdc2626, 7, 5.6, false);
      this.spawnDebrisBurst(pos, 0xfff7f7, 7, 5.2, false);
      for (let i = 0; i < 3; i++) this.spawnSmokePuff(pos.clone().setY(0.4 + i * 0.25), 0xfda4af, 0.36, null, 0);
      this.spawnGroundDecal(pos, 'soot', radius * 0.5, 4);
    } else if (type === 'ornament') {
      this.spawnShockwave(pos, radius, 0x38bdf8);
      this.spawnGlitterShower(pos.clone().setY(0.6), 12, 2.6, 3.4);
      this.spawnDebrisBurst(pos, 0x7dd3fc, 8, 5.4, true);
    } else {
      // Fruitcake: the dense one
      this.spawnFlash(pos.clone().setY(0.6), 0xfef3c7, 0.9, 0.2);
      this.spawnShockwave(pos, radius * 1.15, 0xfbbf24);
      this.spawnDebrisBurst(pos, 0x7a3f1a, 12, 5.8, false);
      this.spawnDebrisBurst(pos, 0xef4444, 4, 6.4, true);
      this.spawnDebrisBurst(pos, 0x22c55e, 4, 6.4, true);
      this.spawnGroundDecal(pos, 'crater', Math.min(1.4, radius * 0.55), 7);
    }
  }

  spawnFrostGlobePulse(centerPos, range, tierIndex = 0) {
    this.spawnShockwave(centerPos, range, 0xa5f3fc);
    if (tierIndex >= 1) {
      this.spawnShockwave(centerPos, range * 0.65, 0x38bdf8);
    }
    for (let i = 0; i < 5 + tierIndex * 2; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.8 + Math.random() * (range * 0.55);
      const p = new THREE.Vector3(centerPos.x + Math.cos(a) * r, 0.3, centerPos.z + Math.sin(a) * r);
      this.spawnSmokePuff(p, 0xbae6fd, 0.2, null, 0);
    }
    this.spawnGroundDecal(centerPos, 'frostGlaze', Math.min(range * 0.52, 3.2), 6.0);
  }

  spawnDebrisBurst(pos, color, count, speed, glowing = false) {
    const actualCount = this.lowQuality ? Math.max(1, Math.ceil(count * 0.3)) : count;
    for (let i = 0; i < actualCount; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: glowing ? 0.95 : 0.85
      });
      const mesh = new THREE.Mesh(this.geos.dodeca, mat);
      const baseScale = 0.1 + Math.random() * 0.06;
      mesh.scale.setScalar(baseScale);
      mesh.position.copy(pos);
      this.scene.add(mesh);

      const angle = Math.random() * Math.PI * 2;
      const horiz = (0.35 + Math.random() * 0.85) * speed;
      const up = 2.6 + Math.random() * 3.8;
      this._pushParticle({
        mesh,
        vel: new THREE.Vector3(Math.cos(angle) * horiz, up, Math.sin(angle) * horiz),
        baseScale,
        gravity: 13.5,
        bounceGround: true,
        spin: new THREE.Vector3(Math.random() * 8, Math.random() * 8, Math.random() * 8),
        growRate: 0,
        life: 0.6 + Math.random() * 0.3,
        maxLife: 0.9,
        baseOpacity: 1.0
      });
    }
  }

  /* ============================================================
     PAINTED 256×256 PROCEDURAL CRATER + GLITTER TEXTURE
     ============================================================ */
  /**
   * Lightning strike mark: a soft ragged scorch (burnTex) and branching lightning cracks (glowTex,
   * white on black for additive glow, tinted per tower by the material color).
   */
  createStrikeTextures(seed) {
    const S = 256;
    const C = S / 2;
    let r = seed * 7919;
    const rand = () => ((r = (r * 16807) % 2147483647) / 2147483647);

    // Branching cracks, shared by both layers so the burn lines up with the glow
    const branches = [];
    const grow = (x, y, angle, len, width, depth) => {
      const pts = [[x, y]];
      const steps = 6 + Math.floor(rand() * 4);
      for (let i = 0; i < steps; i++) {
        angle += (rand() - 0.5) * 1.1;
        x += Math.cos(angle) * (len / steps);
        y += Math.sin(angle) * (len / steps);
        pts.push([x, y]);
        if (depth > 0 && rand() < 0.38) {
          grow(x, y, angle + (rand() < 0.5 ? -1 : 1) * (0.5 + rand() * 0.7), len * (0.35 + rand() * 0.2), width * 0.6, depth - 1);
        }
      }
      branches.push({ pts, width });
    };
    const arms = 5 + Math.floor(rand() * 3);
    for (let i = 0; i < arms; i++) {
      grow(C, C, (i / arms) * Math.PI * 2 + rand() * 0.7, S * (0.26 + rand() * 0.16), 5, 2);
    }
    const stroke = (g, width) => {
      for (const b of branches) {
        g.lineWidth = b.width * width;
        g.beginPath();
        b.pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.stroke();
      }
    };

    // Scorch: soft dark center with a ragged edge that fades into the snow, plus burned-in cracks
    const burn = document.createElement('canvas');
    burn.width = burn.height = S;
    const bg = burn.getContext('2d');
    for (let i = 0; i < 14; i++) {
      const a = rand() * Math.PI * 2;
      const d = rand() * S * 0.12;
      const rad = S * (0.16 + rand() * 0.14);
      const grad = bg.createRadialGradient(C + Math.cos(a) * d, C + Math.sin(a) * d, 0, C + Math.cos(a) * d, C + Math.sin(a) * d, rad);
      grad.addColorStop(0, 'rgba(30,27,46,0.38)');
      grad.addColorStop(0.6, 'rgba(51,47,70,0.16)');
      grad.addColorStop(1, 'rgba(51,47,70,0)');
      bg.fillStyle = grad;
      bg.fillRect(0, 0, S, S);
    }
    bg.lineCap = bg.lineJoin = 'round';
    bg.strokeStyle = 'rgba(20,16,30,0.55)';
    stroke(bg, 1.6);

    // Glow: blurred halo, then a bright thin core
    const glow = document.createElement('canvas');
    glow.width = glow.height = S;
    const gg = glow.getContext('2d');
    gg.fillStyle = '#000';
    gg.fillRect(0, 0, S, S);
    gg.lineCap = gg.lineJoin = 'round';
    gg.filter = 'blur(4px)';
    gg.strokeStyle = 'rgba(255,255,255,0.55)';
    stroke(gg, 2.2);
    gg.filter = 'none';
    gg.strokeStyle = '#fff';
    stroke(gg, 0.55);
    const hot = gg.createRadialGradient(C, C, 0, C, C, S * 0.09);
    hot.addColorStop(0, 'rgba(255,255,255,0.9)');
    hot.addColorStop(1, 'rgba(255,255,255,0)');
    gg.fillStyle = hot;
    gg.fillRect(0, 0, S, S);

    const toTex = (c) => {
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    return { burnTex: toTex(hardenCanvas(burn, 3)), glowTex: toTex(hardenCanvas(glow, 3, { colors: true })) };
  }

  createSleighBlastTexture() {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const cx = size / 2;
    const cy = size / 2;

    // 1. Soft feathered outer soot / blast dust halo
    const outer = ctx.createRadialGradient(cx, cy, 18, cx, cy, 122);
    outer.addColorStop(0, 'rgba(10, 14, 24, 0.92)');
    outer.addColorStop(0.38, 'rgba(18, 24, 38, 0.78)');
    outer.addColorStop(0.68, 'rgba(30, 41, 59, 0.36)');
    outer.addColorStop(1, 'rgba(30, 41, 59, 0)');
    ctx.fillStyle = outer;
    ctx.fillRect(0, 0, size, size);

    // 2. Soft feathery radial blast streaks (alpha-blended, zero hard edges)
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
      const rEnd = 78 + Math.random() * 44;
      const g = ctx.createLinearGradient(cx, cy, cx + Math.cos(a) * rEnd, cy + Math.sin(a) * rEnd);
      g.addColorStop(0, 'rgba(12, 16, 28, 0.55)');
      g.addColorStop(0.6, 'rgba(20, 28, 44, 0.22)');
      g.addColorStop(1, 'rgba(20, 28, 44, 0)');
      ctx.strokeStyle = g;
      ctx.lineWidth = 4 + Math.random() * 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 12, cy + Math.sin(a) * 12);
      ctx.lineTo(cx + Math.cos(a) * rEnd, cy + Math.sin(a) * rEnd);
      ctx.stroke();
    }

    // 3. 3D-shaded crater bowl depression (offset inner shadow + lit snow rim)
    const rimLight = ctx.createRadialGradient(cx + 12, cy + 12, 28, cx, cy, 62);
    rimLight.addColorStop(0, 'rgba(0,0,0,0)');
    rimLight.addColorStop(0.68, 'rgba(226, 238, 255, 0.38)');
    rimLight.addColorStop(0.85, 'rgba(248, 250, 252, 0.14)');
    rimLight.addColorStop(1, 'rgba(248, 250, 252, 0)');
    ctx.fillStyle = rimLight;
    ctx.beginPath();
    ctx.arc(cx, cy, 64, 0, Math.PI * 2);
    ctx.fill();

    const bowl = ctx.createRadialGradient(cx - 8, cy - 8, 4, cx, cy, 48);
    bowl.addColorStop(0, 'rgba(4, 7, 14, 0.96)');
    bowl.addColorStop(0.65, 'rgba(15, 23, 42, 0.85)');
    bowl.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = bowl;
    ctx.beginPath();
    ctx.arc(cx, cy, 48, 0, Math.PI * 2);
    ctx.fill();

    // 4. Glowing golden-orange branching fracture cracks
    const drawCrack = (x0, y0, angle, len, width, depth) => {
      if (depth <= 0 || len < 6) return;
      const segs = 4;
      let px = x0, py = y0, curA = angle;
      for (let s = 0; s < segs; s++) {
        curA += (Math.random() - 0.5) * 0.55;
        const step = len / segs;
        const nx = px + Math.cos(curA) * step;
        const ny = py + Math.sin(curA) * step;

        // Soft orange glow
        ctx.strokeStyle = 'rgba(249, 115, 22, 0.45)';
        ctx.lineWidth = width * 2.8;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.stroke();

        // Bright golden core
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.95)';
        ctx.lineWidth = width;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.stroke();

        if (depth > 1 && s === 2 && Math.random() < 0.7) {
          drawCrack(nx, ny, curA + (Math.random() < 0.5 ? 0.65 : -0.65), len * 0.52, width * 0.6, depth - 1);
        }
        px = nx; py = ny;
      }
    };
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
      drawCrack(cx, cy, a, 38 + Math.random() * 28, 2.2, 2);
    }

    // 5. Warm glowing core ember
    const glow = ctx.createRadialGradient(cx, cy, 1, cx, cy, 24);
    glow.addColorStop(0, 'rgba(255, 251, 210, 0.95)');
    glow.addColorStop(0.35, 'rgba(251, 146, 60, 0.65)');
    glow.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fill();

    // 6. Dusted holiday glitter & tiny sparkle stars around the crater
    const glitters = ['#ffffff', '#fef08a', '#67e8f9', '#fb7185', '#6ee7b7'];
    for (let i = 0; i < 55; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 18 + Math.random() * 92;
      const gx = cx + Math.cos(a) * r;
      const gy = cy + Math.sin(a) * r;
      const gs = 1.2 + Math.random() * 2.4;
      ctx.fillStyle = glitters[i % glitters.length];
      ctx.globalAlpha = 0.55 + Math.random() * 0.45;
      ctx.beginPath();
      ctx.arc(gx, gy, gs, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    hardenCanvas(canvas, 3);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  /**
   * Paints a realistic scorched-earth blast crater (base rocky bowl + separate additive fiery ember/fissure overlay)
   * inspired by deep terraced impact craters with smoldering rim pockets and radial fire cracks.
   */
  createNutcrackerCraterTextures() {
    const size = 256;
    const cx = size / 2;
    const cy = size / 2;

    // --- 1. BASE CRATER TEXTURE (charred soot, jagged radial ridges, terraced dark rocky bowl) ---
    const baseCanvas = document.createElement('canvas');
    baseCanvas.width = size;
    baseCanvas.height = size;
    const bctx = baseCanvas.getContext('2d');

    // Soft feathered outer ash/soot halo
    const soot = bctx.createRadialGradient(cx, cy, 24, cx, cy, 124);
    soot.addColorStop(0.0, 'rgba(12, 10, 10, 0.96)');
    soot.addColorStop(0.38, 'rgba(26, 20, 18, 0.86)');
    soot.addColorStop(0.64, 'rgba(38, 30, 26, 0.45)');
    soot.addColorStop(0.86, 'rgba(42, 34, 28, 0.14)');
    soot.addColorStop(1.0, 'rgba(42, 34, 28, 0)');
    bctx.fillStyle = soot;
    bctx.fillRect(0, 0, size, size);

    // Feathered radial blast-ejecta streaks
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2 + (Math.random() - 0.5) * 0.18;
      const rEnd = 82 + Math.random() * 42;
      const g = bctx.createLinearGradient(cx, cy, cx + Math.cos(a) * rEnd, cy + Math.sin(a) * rEnd);
      g.addColorStop(0, 'rgba(10, 8, 8, 0.62)');
      g.addColorStop(0.55, 'rgba(36, 28, 22, 0.28)');
      g.addColorStop(1, 'rgba(36, 28, 22, 0)');
      bctx.strokeStyle = g;
      bctx.lineWidth = 3 + Math.random() * 9;
      bctx.lineCap = 'round';
      bctx.beginPath();
      bctx.moveTo(cx + Math.cos(a) * 18, cy + Math.sin(a) * 18);
      bctx.lineTo(cx + Math.cos(a) * rEnd, cy + Math.sin(a) * rEnd);
      bctx.stroke();
    }

    // Irregular jagged outer crater rim ridge (rocky earthen lip)
    const drawJaggedPoly = (ctx, rBase, jitter, pts, fillStyle, strokeStyle, lineW = 0) => {
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2;
        const r = rBase + (Math.sin(i * 3.7) * 0.5 + Math.cos(i * 5.3) * 0.5) * jitter;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      if (fillStyle) { ctx.fillStyle = fillStyle; ctx.fill(); }
      if (strokeStyle && lineW > 0) { ctx.strokeStyle = strokeStyle; ctx.lineWidth = lineW; ctx.stroke(); }
    };

    // Raised dusty ash-brown lip around the crater rim
    const rimGrad = bctx.createRadialGradient(cx + 8, cy + 8, 30, cx, cy, 62);
    rimGrad.addColorStop(0, 'rgba(18, 14, 12, 0.95)');
    rimGrad.addColorStop(0.62, 'rgba(72, 58, 48, 0.85)');
    rimGrad.addColorStop(0.84, 'rgba(54, 44, 38, 0.52)');
    rimGrad.addColorStop(1, 'rgba(24, 20, 18, 0)');
    drawJaggedPoly(bctx, 56, 5.5, 28, rimGrad, 'rgba(15, 12, 10, 0.75)', 2.5);

    // Deep terraced inner crater bowl (dark shadow + lighter eroded inner terrace + central rock nub)
    const bowlGrad = bctx.createRadialGradient(cx - 5, cy - 5, 6, cx, cy, 44);
    bowlGrad.addColorStop(0.0, 'rgba(64, 54, 48, 0.95)');
    bowlGrad.addColorStop(0.28, 'rgba(42, 34, 30, 0.96)');
    bowlGrad.addColorStop(0.62, 'rgba(22, 18, 16, 0.98)');
    bowlGrad.addColorStop(0.88, 'rgba(10, 8, 8, 0.96)');
    bowlGrad.addColorStop(1.0, 'rgba(10, 8, 8, 0)');
    drawJaggedPoly(bctx, 43, 3.8, 24, bowlGrad, 'rgba(82, 68, 58, 0.45)', 1.8);

    // Inner rocky shelf terrace
    drawJaggedPoly(bctx, 25, 2.5, 18, 'rgba(34, 28, 25, 0.72)', 'rgba(12, 10, 10, 0.78)', 2.0);
    // Central fractured impact bump
    drawJaggedPoly(bctx, 11, 1.8, 12, 'rgba(58, 50, 44, 0.85)', 'rgba(12, 10, 10, 0.7)', 1.5);

    // Radial erosion grooves & dark rock fissures inside the bowl
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
      bctx.strokeStyle = i % 2 === 0 ? 'rgba(8, 6, 6, 0.72)' : 'rgba(92, 76, 64, 0.35)';
      bctx.lineWidth = 1.4 + Math.random() * 1.4;
      bctx.beginPath();
      bctx.moveTo(cx + Math.cos(a) * 11, cy + Math.sin(a) * 11);
      bctx.lineTo(cx + Math.cos(a + 0.08) * 44, cy + Math.sin(a + 0.08) * 44);
      bctx.stroke();
    }

    // --- 2. ADDITIVE FIERY EMBER & FISSURE OVERLAY (cools down smoothly over time!) ---
    const emberCanvas = document.createElement('canvas');
    emberCanvas.width = size;
    emberCanvas.height = size;
    const ectx = emberCanvas.getContext('2d');

    const drawFirePocket = (x, y, rad, intensity = 1) => {
      const g = ectx.createRadialGradient(x, y, 0.5, x, y, rad);
      g.addColorStop(0.0, `rgba(255, 252, 210, ${0.95 * intensity})`);
      g.addColorStop(0.28, `rgba(255, 165, 24, ${0.85 * intensity})`);
      g.addColorStop(0.62, `rgba(234, 68, 12, ${0.42 * intensity})`);
      g.addColorStop(1.0, 'rgba(180, 28, 0, 0)');
      ectx.fillStyle = g;
      ectx.beginPath();
      ectx.arc(x, y, rad, 0, Math.PI * 2);
      ectx.fill();
    };

    const drawLavaCrack = (x0, y0, angle, len, width, depth) => {
      if (depth <= 0 || len < 5) return;
      const segs = 4;
      let px = x0, py = y0, curA = angle;
      for (let s = 0; s < segs; s++) {
        curA += (Math.random() - 0.5) * 0.62;
        const step = len / segs;
        const nx = px + Math.cos(curA) * step;
        const ny = py + Math.sin(curA) * step;

        // Soft orange-red heat aura
        ectx.strokeStyle = 'rgba(249, 88, 12, 0.45)';
        ectx.lineWidth = width * 3.4;
        ectx.lineCap = 'round';
        ectx.beginPath(); ectx.moveTo(px, py); ectx.lineTo(nx, ny); ectx.stroke();

        // Molten bright yellow-white core
        ectx.strokeStyle = 'rgba(255, 244, 175, 0.96)';
        ectx.lineWidth = width;
        ectx.beginPath(); ectx.moveTo(px, py); ectx.lineTo(nx, ny); ectx.stroke();

        if (depth > 1 && s >= 1 && Math.random() < 0.72) {
          drawLavaCrack(nx, ny, curA + (Math.random() < 0.5 ? 0.65 : -0.65), len * 0.55, width * 0.62, depth - 1);
        }
        px = nx; py = ny;
      }
    };

    // 4 smoldering inner-bowl ember pockets tucked near the crater wall (just like the reference!)
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4 + (Math.random() - 0.5) * 0.4;
      const r = 24 + Math.random() * 11;
      drawFirePocket(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 9 + Math.random() * 6, 0.95);
    }

    // 9 outer rim burning hotspots + jagged radial fire fissures fanning into the scorched earth
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      const rStart = 54 + Math.random() * 18;
      const sx = cx + Math.cos(a) * rStart;
      const sy = cy + Math.sin(a) * rStart;
      drawFirePocket(sx, sy, 12 + Math.random() * 12, 0.9);
      drawLavaCrack(sx, sy, a + (Math.random() - 0.5) * 0.3, 22 + Math.random() * 24, 2.0, 2);
    }

    // Scattered tiny glowing ember sparks around the scorched perimeter
    for (let i = 0; i < 85; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 34 + Math.random() * 78;
      const ex = cx + Math.cos(a) * r;
      const ey = cy + Math.sin(a) * r;
      const es = 1.0 + Math.random() * 2.2;
      ectx.fillStyle = i % 3 === 0 ? 'rgba(255, 248, 190, 0.95)' : 'rgba(255, 130, 24, 0.85)';
      ectx.beginPath();
      ectx.arc(ex, ey, es, 0, Math.PI * 2);
      ectx.fill();
    }

    const baseTex = new THREE.CanvasTexture(baseCanvas);
    baseTex.needsUpdate = true;
    const emberTex = new THREE.CanvasTexture(emberCanvas);
    emberTex.needsUpdate = true;
    return { baseTex, emberTex };
  }

  /* ============================================================
     PERSISTENT / FADING EARTH SURFACE DECALS (SHARED GEOMETRIES)
     ============================================================ */
  spawnGroundDecal(pos, type, radius = 1.4, duration = 11, accentColor = null) {
    if (this.groundDecals.length >= this.maxGroundDecals) {
      const oldest = this.groundDecals.shift();
      this.disposeDecal(oldest);
    }

    const group = new THREE.Group();
    const yBase = 0.135 + (this.groundDecals.length % 7) * 0.003;
    group.position.set(pos.x, yBase, pos.z);
    group.rotation.y = Math.random() * Math.PI * 2;

    const mats = [];
    let emberMat = null;

    const makeFlatMat = (opts) => {
      const { roughness, metalness, ...cleanOpts } = opts;
      const m = new THREE.MeshLambertMaterial({
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        ...cleanOpts
      });
      mats.push(m);
      return m;
    };

    if (type === 'crater') {
      // Painted realistic scorched-earth blast crater + cooling additive ember/fissure overlay
      const baseMat = new THREE.MeshBasicMaterial({
        map: this.craterBaseTex,
        transparent: true,
        opacity: 0.94,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2
      });
      mats.push(baseMat);
      const baseQuad = new THREE.Mesh(this.geos.quad, baseMat);
      baseQuad.scale.setScalar(radius);
      group.add(baseQuad);

      emberMat = new THREE.MeshBasicMaterial({
        map: this.craterEmberTex,
        transparent: true,
        opacity: 0.96,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3
      });
      mats.push(emberMat);
      const emberQuad = new THREE.Mesh(this.geos.quad, emberMat);
      emberQuad.scale.setScalar(radius);
      emberQuad.position.y = 0.008;
      group.add(emberQuad);
    } else if (type === 'sleighBlast') {
      // Smooth painted 256x256 radial crater + branching golden ember cracks + dusted glitter
      const decalMat = new THREE.MeshBasicMaterial({
        map: this.sleighBlastTex,
        transparent: true,
        opacity: 0.96,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2
      });
      mats.push(decalMat);
      const quad = new THREE.Mesh(this.geos.quad, decalMat);
      quad.scale.setScalar(radius);
      group.add(quad);
    } else if (type === 'frost' || type === 'frostGlaze') {
      const iceMat = makeFlatMat({
        color: 0xbae6fd,
        emissive: 0x0284c7,
        emissiveIntensity: 0.42,
        roughness: 0.12,
        metalness: 0.35,
        opacity: type === 'frostGlaze' ? 0.45 : 0.72
      });
      const iceDisc = new THREE.Mesh(this.geos.circle, iceMat);
      iceDisc.scale.setScalar(radius);
      group.add(iceDisc);

      const rimMat = makeFlatMat({
        color: 0xe0f2fe,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.65,
        roughness: 0.2,
        opacity: type === 'frostGlaze' ? 0.55 : 0.85
      });
      const ring = new THREE.Mesh(this.geos.decalRing, rimMat);
      ring.scale.setScalar(radius * 1.02);
      ring.position.y = 0.008;
      group.add(ring);

      if (type === 'frost') {
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + Math.random() * 0.5;
          const spike = new THREE.Mesh(this.geos.cone, rimMat);
          spike.position.set(Math.cos(a) * radius * 0.65, 0.12, Math.sin(a) * radius * 0.65);
          spike.rotation.z = (Math.random() - 0.5) * 0.5;
          spike.rotation.x = (Math.random() - 0.5) * 0.5;
          group.add(spike);
        }
      }
    } else if (type === 'cocoa') {
      const rimMat = makeFlatMat({ color: 0xc98b58, opacity: 0.75 });
      const rim = new THREE.Mesh(this.geos.circle, rimMat);
      rim.scale.set(radius * 1.1, 1, radius * 0.96);
      group.add(rim);
      const poolMat = makeFlatMat({ color: 0x6b3417, opacity: 0.92, polygonOffsetFactor: -3 });
      const pool = new THREE.Mesh(this.geos.circle, poolMat);
      pool.scale.set(radius * 0.94, 1, radius * 0.82);
      pool.position.y = 0.006;
      group.add(pool);
    } else if (type === 'electric') {
      // Lightning strike: ragged scorch + branching cracks glowing in the tower's lightning color
      const { burnTex, glowTex } = this.strikeTex[Math.floor(Math.random() * this.strikeTex.length)];
      const burnMat = new THREE.MeshBasicMaterial({
        map: burnTex,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2
      });
      mats.push(burnMat);
      const burn = new THREE.Mesh(this.geos.quad, burnMat);
      burn.scale.setScalar(radius * 0.85);
      group.add(burn);

      emberMat = new THREE.MeshBasicMaterial({
        map: glowTex,
        color: accentColor || 0x38bdf8,
        transparent: true,
        opacity: 0.96,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3
      });
      mats.push(emberMat);
      const glow = new THREE.Mesh(this.geos.quad, emberMat);
      glow.scale.setScalar(radius * 0.85);
      glow.position.y = 0.008;
      group.add(glow);
    } else if (type === 'soot') {
      const sootMat = makeFlatMat({ color: 0x1e293b, roughness: 1.0, opacity: 0.45 });
      const disc = new THREE.Mesh(this.geos.circle, sootMat);
      disc.scale.setScalar(radius);
      group.add(disc);
    }

    this.scene.add(group);
    this.groundDecals.push({
      group,
      mats,
      emberMat,
      type,
      life: duration,
      maxLife: duration,
      smokeTimer: 0.35,
      pos: pos.clone()
    });
  }

  disposeDecal(d) {
    this.scene.remove(d.group);
    // Geometries are shared in this.geos — only dispose per-decal materials!
    d.mats.forEach((m) => m.dispose());
  }

  /* ============================================================
     THICK HIGH-ENERGY 3D LIGHTNING CHAINS (SHARED CYLINDER GEO)
     ============================================================ */
  /** Queue one stick of a bolt. Sticks are drawn all together by _buildBolt. */
  _addBoltSegment(sticks, p1, p2, radius) {
    const dir = new THREE.Vector3().subVectors(p2, p1);
    const len = dir.length();
    if (len < 0.01) return;

    sticks.push(
      new THREE.Matrix4().compose(
        new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5),
        new THREE.Quaternion().setFromUnitVectors(UP_AXIS, dir.normalize()),
        new THREE.Vector3(radius, len, radius)
      )
    );
  }

  _addCopies(group, geo, mat, matrices) {
    if (!matrices.length) return;
    const mesh = new THREE.InstancedMesh(geo, mat, matrices.length);
    matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.frustumCulled = false;
    group.add(mesh);
  }

  _removeBolt(b) {
    this.scene.remove(b.group);
    b.group.children.forEach((mesh) => mesh.dispose());
    b.coreMat.dispose();
    b.glowMat.dispose();
  }

  spawnLightningChain(points, tierIndex = 0) {
    if (this.boltGroups.length >= this.maxBoltGroups) {
      const oldest = this.boltGroups.shift();
      this._removeBolt(oldest);
    }

    const preset = LIGHTNING_TIERS[Math.min(tierIndex, LIGHTNING_TIERS.length - 1)];
    const group = new THREE.Group();

    const coreMat = new THREE.MeshBasicMaterial({
      color: preset.coreColor,
      transparent: true,
      opacity: 1.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const glowMat = new THREE.MeshBasicMaterial({
      color: preset.glowColor,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    if (points.length > 0) {
      this.spawnMuzzleFlash(points[0], preset.glowColor, 0.55 + tierIndex * 0.2);
    }

    const coreSticks = [];
    const glowSticks = [];
    const coreNodes = [];
    const glowNodes = [];
    const nodeR = preset.glowRadius * 1.45;
    points.forEach((pt, idx) => {
      const size = idx === 0 ? nodeR * 1.4 : nodeR;
      (idx === 0 ? coreNodes : glowNodes).push(new THREE.Matrix4().makeScale(size, size, size).setPosition(pt));

      if (idx > 0 && idx <= 3) {
        const groundPt = new THREE.Vector3(pt.x, 0.14, pt.z);
        const midPt = new THREE.Vector3(
          pt.x + (Math.random() - 0.5) * 0.35,
          pt.y * 0.5,
          pt.z + (Math.random() - 0.5) * 0.35
        );
        this._addBoltSegment(coreSticks, pt, midPt, preset.coreRadius * 0.65);
        this._addBoltSegment(coreSticks, midPt, groundPt, preset.coreRadius * 0.55);
        this._addBoltSegment(glowSticks, pt, midPt, preset.glowRadius * 0.7);
        this._addBoltSegment(glowSticks, midPt, groundPt, preset.glowRadius * 0.65);

        this.spawnGroundDecal(groundPt, 'electric', 0.8 + tierIndex * 0.2, 6.5, preset.glowColor);
      }
    });

    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i];
      const b = points[i + 1];
      const segs = 5;
      const verts = [];

      for (let s = 0; s <= segs; s++) {
        const t = s / segs;
        const p = new THREE.Vector3().lerpVectors(a, b, t);
        if (s > 0 && s < segs) {
          p.x += (Math.random() - 0.5) * preset.jitter;
          p.y += (Math.random() - 0.5) * preset.jitter * 0.8;
          p.z += (Math.random() - 0.5) * preset.jitter;
        }
        verts.push(p);
      }

      for (let s = 0; s < segs; s++) {
        this._addBoltSegment(coreSticks, verts[s], verts[s + 1], preset.coreRadius);
        this._addBoltSegment(glowSticks, verts[s], verts[s + 1], preset.glowRadius);

        if (preset.forks > 0 && s > 0 && s < segs - 1 && Math.random() < 0.55) {
          for (let f = 0; f < preset.forks; f++) {
            const branchEnd = verts[s]
              .clone()
              .add(
                new THREE.Vector3(
                  (Math.random() - 0.5) * 1.4,
                  (Math.random() - 0.4) * 1.1,
                  (Math.random() - 0.5) * 1.4
                )
              );
            this._addBoltSegment(coreSticks, verts[s], branchEnd, preset.coreRadius * 0.45);
            this._addBoltSegment(glowSticks, verts[s], branchEnd, preset.glowRadius * 0.55);
          }
        }
      }
    }

    // Four drawing steps per bolt instead of sixty or more
    this._addCopies(group, this.geos.sphereLow, coreMat, coreNodes);
    this._addCopies(group, this.geos.sphereLow, glowMat, glowNodes);
    this._addCopies(group, this.geos.boltCyl, coreMat, coreSticks);
    this._addCopies(group, this.geos.boltCyl, glowMat, glowSticks);
    this.scene.add(group);
    this.boltGroups.push({
      group,
      coreMat,
      glowMat,
      life: preset.duration,
      maxLife: preset.duration
    });
  }

  spawnFlash(pos, color = 0xfef08a, size = 1.4, duration = 0.25) {
    if (this.flashes.length >= this.maxFlashes) {
      const oldest = this.flashes.shift();
      this.scene.remove(oldest.mesh);
      oldest.mat.dispose();
    }
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.92,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(this.geos.sphere, mat);
    mesh.position.copy(pos);
    mesh.scale.setScalar(size);
    this.scene.add(mesh);
    this.flashes.push({ mesh, mat, baseSize: size, life: duration, maxLife: duration, expandRate: 1.4 });
  }

  spawnShockwave(centerPos, maxRadius, color = 0x7dd3fc) {
    if (this.rings.length >= this.maxRings) {
      const oldest = this.rings.shift();
      this.scene.remove(oldest.mesh);
      oldest.mat.dispose();
    }
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(this.geos.ring, mat);
    mesh.position.set(centerPos.x, 0.22, centerPos.z);
    this.scene.add(mesh);

    this.rings.push({
      mesh,
      mat,
      life: 0.42,
      maxLife: 0.42,
      maxRadius
    });
  }

  spawnGlitterShower(pos, count = 18, spread = 3.2, maxUp = 5.5) {
    const palette = [0xffffff, 0xfef08a, 0xfde047, 0x67e8f9, 0xfb7185, 0x6ee7b7, 0xf0abfc];
    for (let i = 0; i < count; i++) {
      const color = palette[i % palette.length];
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 1,
        depthWrite: false
      });
      const mesh = new THREE.Mesh(this.geos.octa, mat);
      const baseScale = 0.09 + Math.random() * 0.11;
      mesh.scale.setScalar(baseScale);
      mesh.position.set(
        pos.x + (Math.random() - 0.5) * 0.8,
        pos.y + Math.random() * 0.6,
        pos.z + (Math.random() - 0.5) * 0.8
      );
      this.scene.add(mesh);

      const angle = Math.random() * Math.PI * 2;
      const horiz = (0.25 + Math.random() * 0.85) * spread;
      const up = 1.4 + Math.random() * maxUp;
      const maxLife = 1.15 + Math.random() * 0.95;
      this._pushParticle({
        mesh,
        vel: new THREE.Vector3(Math.cos(angle) * horiz, up, Math.sin(angle) * horiz),
        baseScale,
        gravity: 2.1, // gentle floating flutter
        drag: 0.96,
        growRate: 0,
        twinkle: true,
        phase: Math.random() * Math.PI * 2,
        life: maxLife,
        maxLife,
        baseOpacity: 1.0
      });
    }
  }

  spawnBurst(pos, color = 0xffffff, count = 10, speed = 4.2) {
    const actualCount = this.lowQuality ? Math.max(1, Math.ceil(count * 0.35)) : count;
    for (let i = 0; i < actualCount; i++) {
      const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 });
      const pMesh = new THREE.Mesh(this.geos.sphereLow, mat);
      pMesh.scale.setScalar(0.11);
      pMesh.position.copy(pos);
      this.scene.add(pMesh);

      const angle = Math.random() * Math.PI * 2;
      const up = 1.6 + Math.random() * 2.8;
      const horiz = (0.4 + Math.random() * 0.8) * speed;
      this._pushParticle({
        mesh: pMesh,
        vel: new THREE.Vector3(Math.cos(angle) * horiz, up, Math.sin(angle) * horiz),
        baseScale: 0.11,
        gravity: 9.8,
        growRate: 0,
        life: 0.4 + Math.random() * 0.22,
        maxLife: 0.62,
        baseOpacity: 1.0
      });
    }
  }

  /* ============================================================
     FRAME UPDATE
     ============================================================ */
  update(dt) {
    // Update projectiles & spawn flight trails
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.elapsed += dt;
      const t = Math.min(1, p.elapsed / p.duration);

      if (p.target && !p.target.dead && !p.target.reachedEnd) {
        p.lastTargetPos.copy(
          p.target.getHitPoint
            ? p.target.getHitPoint()
            : p.target.position.clone().add(new THREE.Vector3(0, 0.9, 0))
        );
      }

      const prevPos = p.mesh.position.clone();
      p.mesh.position.lerpVectors(p.startPos, p.lastTargetPos, t);
      if (p.arcHeight > 0) {
        p.mesh.position.y += Math.sin(t * Math.PI) * p.arcHeight;
      }

      if (!this.lowQuality) {
        p.trailTimer -= dt;
        if (p.trailTimer <= 0 && this.particles.length < this.maxParticles * 0.85) {
          if (p.style === 'nutcracker') {
            p.trailTimer = 0.055;
            this.spawnSmokePuff(p.mesh.position, 0x475569, 0.16, null, 0);
            this.spawnBurst(p.mesh.position, 0xff7b00, 1, 1.2);
          } else if (p.style === 'snowball') {
            p.trailTimer = 0.065;
            this.spawnSmokePuff(p.mesh.position, 0xe0f2fe, 0.15, null, 0);
          } else if (p.style === 'cocoa') {
            p.trailTimer = 0.07;
            this.spawnBurst(p.mesh.position, 0x8a4a22, 1, 0.5);
            this.spawnSmokePuff(p.mesh.position, 0xfff1e0, 0.11, null, 0);
          } else if (p.style === 'bazooka') {
            p.trailTimer = 0.03;
            this.spawnSmokePuff(p.mesh.position, 0xfecdd3, 0.17, null, 0);
          } else if (p.style === 'candycane') {
            p.trailTimer = 0.055;
            this.spawnBurst(p.mesh.position, 0xfb7185, 1, 0.6);
          }
        }
      }

      if (p.style === 'candycane' || p.style === 'bazooka') {
        p.mesh.lookAt(p.lastTargetPos);
        p.mesh.rotateX(Math.PI / 2);
      } else {
        p.mesh.rotation.x += dt * 7;
        p.mesh.rotation.z += dt * 5;
      }

      if (t >= 1) {
        this.scene.remove(p.mesh);
        this.projectiles.splice(i, 1);
        if (p.onImpact) p.onImpact(p.lastTargetPos, prevPos);
      }
    }

    // Update 3D volumetric lightning bolt groups
    for (let i = this.boltGroups.length - 1; i >= 0; i--) {
      const b = this.boltGroups[i];
      b.life -= dt;
      if (b.life <= 0) {
        this._removeBolt(b);
        this.boltGroups.splice(i, 1);
      } else {
        const ratio = b.life / b.maxLife;
        b.coreMat.opacity = Math.min(1, ratio * 1.4);
        b.glowMat.opacity = ratio * 0.78;
      }
    }

    // Update flashes
    for (let i = this.flashes.length - 1; i >= 0; i--) {
      const f = this.flashes[i];
      f.life -= dt;
      if (f.life <= 0) {
        this.scene.remove(f.mesh);
        f.mat.dispose();
        this.flashes.splice(i, 1);
      } else {
        const ratio = f.life / f.maxLife;
        f.mat.opacity = ratio;
        f.mesh.scale.setScalar(f.baseSize * (1 + (1 - ratio) * (f.expandRate || 0.8)));
      }
    }

    // Update shockwave rings
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        this.scene.remove(r.mesh);
        r.mat.dispose();
        this.rings.splice(i, 1);
      } else {
        const progress = 1 - r.life / r.maxLife;
        const scale = 1 + progress * r.maxRadius * 2.1;
        r.mesh.scale.set(scale, 1, scale);
        r.mat.opacity = (1 - progress) * 0.72;
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.scene.remove(pt.mesh);
        pt.mesh.material.dispose();
        this.particles.splice(i, 1);
      } else {
        pt.vel.y -= (pt.gravity ?? 9.8) * dt;
        pt.mesh.position.addScaledVector(pt.vel, dt);

        if (pt.bounceGround && pt.mesh.position.y < 0.16) {
          pt.mesh.position.y = 0.16;
          pt.vel.y = Math.abs(pt.vel.y) * 0.38;
          pt.vel.x *= 0.65;
          pt.vel.z *= 0.65;
        }
        if (pt.spin) {
          pt.mesh.rotation.x += pt.spin.x * dt;
          pt.mesh.rotation.y += pt.spin.y * dt;
          pt.mesh.rotation.z += pt.spin.z * dt;
        }

        const ratio = Math.max(0, pt.life / pt.maxLife);
        if (pt.drag) {
          pt.vel.x *= pt.drag;
          pt.vel.z *= pt.drag;
        }
        if (pt.twinkle) {
          const shimmer = 0.45 + 0.55 * Math.abs(Math.sin(pt.life * 22 + (pt.phase || 0)));
          pt.mesh.material.opacity = ratio * shimmer;
          pt.mesh.rotation.x += 7.5 * dt;
          pt.mesh.rotation.y += 9.5 * dt;
          pt.mesh.scale.setScalar((pt.baseScale || 0.12) * (0.65 + 0.65 * shimmer) * Math.max(0.25, ratio));
        } else {
          pt.mesh.material.opacity = ratio * (pt.baseOpacity ?? 1.0);
          const base = pt.baseScale || 0.12;
          if (pt.growRate > 0) {
            pt.mesh.scale.setScalar(base * (1 + (1 - ratio) * pt.growRate));
          } else {
            pt.mesh.scale.setScalar(base * Math.max(0.2, ratio));
          }
        }
      }
    }

    // Update earth decals
    for (let i = this.groundDecals.length - 1; i >= 0; i--) {
      const d = this.groundDecals[i];
      d.life -= dt;
      if (d.life <= 0) {
        this.disposeDecal(d);
        this.groundDecals.splice(i, 1);
        continue;
      }

      const lifeRatio = d.life / d.maxLife;
      if (d.emberMat) {
        if ('emissiveIntensity' in d.emberMat) {
          d.emberMat.emissiveIntensity = Math.max(0, 2.2 * Math.pow(lifeRatio, 1.8));
        } else {
          // Smoothly cool & subtly flicker additive ember/lava cracks over the crater's lifetime
          const flicker = 0.86 + 0.14 * Math.sin(d.life * 14 + d.group.rotation.y * 5);
          d.emberMat.opacity = Math.max(0, 0.96 * Math.pow(lifeRatio, 1.35) * flicker);
        }
      }
      if (!this.lowQuality && d.type === 'crater' && lifeRatio > 0.55 && this.particles.length < this.maxParticles * 0.7) {
        d.smokeTimer -= dt;
        if (d.smokeTimer <= 0) {
          d.smokeTimer = 0.65 + Math.random() * 0.5;
          this.spawnSmokePuff(
            new THREE.Vector3(
              d.pos.x + (Math.random() - 0.5) * 0.6,
              0.2,
              d.pos.z + (Math.random() - 0.5) * 0.6
            ),
            0x64748b,
            0.18,
            null,
            0
          );
        }
      }

      if (lifeRatio < 0.25) {
        const fade = lifeRatio / 0.25;
        d.mats.forEach((m) => {
          m.opacity = Math.min(m.opacity, fade * 0.85);
        });
      }
    }

    // Update 3D Santa's Sleigh flyovers
    for (let i = this.sleighRuns.length - 1; i >= 0; i--) {
      const run = this.sleighRuns[i];
      run.t += dt / run.duration;
      if (run.t >= 1) {
        this.scene.remove(run.group);
        if (run.group.children[0]?.userData.reindeer) releaseSleighTeam(run.group.children[0]);
        this.sleighRuns.splice(i, 1);
        continue;
      }

      const u = run.t;
      const x = THREE.MathUtils.lerp(run.startPos.x, run.endPos.x, u);
      const z = THREE.MathUtils.lerp(run.startPos.z, run.endPos.z, u);
      // Graceful swoop dip over the target zone
      const swoop = Math.sin(u * Math.PI);
      const y = THREE.MathUtils.lerp(14.5, 6.8, swoop);
      run.group.position.set(x, y, z);

      // Pitch nose down on approach, level over target, climb out
      const dy = Math.cos(u * Math.PI) * -0.26;
      run.group.rotation.z = dy;

      // Galloping bob on reindeer team
      if (run.group.children[0]?.userData.reindeer) animateSleighTeam(run.group.children[0], run.t * run.duration);

      // Shimmering holiday glitter ribbon behind sleigh (scales richer with sleigh level)
      run.trailTimer -= dt;
      if (run.trailTimer <= 0) {
        run.trailTimer = 0.035;
        const trailPos = new THREE.Vector3(
          x - run.dir.x * 1.8,
          y - 0.15,
          z - run.dir.z * 1.8
        );
        this.spawnGlitterShower(trailPos, 2 + (run.level || 1), 1.4, 1.2);
      }

      // Drop 7 wrapped 3D presents in sequence along the bombing corridor
      while (run.nextDropIdx < run.dropTimes.length && u >= run.dropTimes[run.nextDropIdx]) {
        const dropIdx = run.nextDropIdx++;
        const targetPos = run.dropTargets[dropIdx];
        const startDrop = new THREE.Vector3(
          x - run.dir.x * 0.5,
          y - 0.45,
          z - run.dir.z * 0.5
        );
        this.spawnFallingPresent(
          startDrop,
          targetPos,
          dropIdx,
          run.level || 1,
          () => {
            if (run.onPresentLand) run.onPresentLand(targetPos, dropIdx, run.dropTargets.length);
          }
        );
      }
    }

    // Update falling 3D wrapped explosive presents
    for (let i = this.fallingPresents.length - 1; i >= 0; i--) {
      const pr = this.fallingPresents[i];
      pr.t += dt / pr.duration;
      if (pr.t >= 1) {
        this.scene.remove(pr.group);
        this.fallingPresents.splice(i, 1);

        // Tier-scaled dramatic explosion on touchdown!
        const lv = pr.level || 1;
        const baseRad = [2.9, 3.7, 4.5, 5.6][Math.min(3, lv - 1)];
        this.spawnShockwave(pr.targetPos, baseRad, pr.wrapColor);

        if (lv >= 2) {
          // Blinding core blast flash dome
          this.spawnFlash(pr.targetPos.clone().add(new THREE.Vector3(0, 0.6, 0)), 0xfef08a, 0.9 + lv * 0.45, 0.24 + lv * 0.04);
        }
        if (lv >= 3) {
          // Double concentric shockwave + detailed festive scorch & wrapping-scrap blast mark
          this.spawnShockwave(pr.targetPos, baseRad * 0.62, 0xfbbf24);
          if (pr.idx % 3 === 0) {
            this.spawnGroundDecal(pr.targetPos, 'sleighBlast', 0.95 + Math.random() * 0.45, 9, pr.wrapColor);
          }
        }
        if (lv >= 4) {
          // Hyper-Sleigh: Triple shockwave + blinding white-gold flash + skyward firework pillar!
          this.spawnShockwave(pr.targetPos, baseRad * 0.42, 0xffffff);
          this.spawnBurst(pr.targetPos.clone().add(new THREE.Vector3(0, 2.2, 0)), 0xf43f5e, 16, 8.2);
          this.spawnBurst(pr.targetPos.clone().add(new THREE.Vector3(0, 3.0, 0)), 0x38bdf8, 12, 7.4);
        }

        const pCount = 10 + lv * 3;
        const pSpeed = 4.8 + lv * 1.1;
        this.spawnBurst(pr.targetPos.clone().add(new THREE.Vector3(0, 0.75, 0)), pr.wrapColor, pCount, pSpeed);
        // Sparkling diamond glitter shower lingering in the air!
        this.spawnGlitterShower(
          pr.targetPos.clone().add(new THREE.Vector3(0, 0.9, 0)),
          12 + lv * 6,
          2.6 + lv * 0.85,
          4.0 + lv * 1.3
        );
        if (pr.onLand) pr.onLand();
        continue;
      }

      const u = pr.t;
      const x = THREE.MathUtils.lerp(pr.startPos.x, pr.targetPos.x, u);
      const z = THREE.MathUtils.lerp(pr.startPos.z, pr.targetPos.z, u);
      // Gravity-accelerated drop curve (u^2)
      const y = THREE.MathUtils.lerp(pr.startPos.y, pr.targetPos.y, u * u);
      pr.group.position.set(x, y, z);
      pr.group.rotation.x += pr.spin.x * dt;
      pr.group.rotation.y += pr.spin.y * dt;
      pr.group.rotation.z += pr.spin.z * dt;
    }
  }

  /* ============================================================
     SANTA'S SLEIGH STRIKE — PATH-PARALLEL 3D BOMBING RUN
     ============================================================ */
  spawnSleighStrike({ impactPos, direction, runLength = 10.5, presentCount = 7, reindeerCount = 2, level = 1, onPresentLand }) {
    const group = new THREE.Group();
    const dir = new THREE.Vector3(direction?.x ?? 1, 0, direction?.z ?? 0);
    if (dir.lengthSq() < 0.001) dir.set(1, 0, 0);
    dir.normalize();
    const perp = new THREE.Vector3(-dir.z, 0, dir.x);

    // Santa, sleigh and reindeer: shared, pre-built parts reused from a pool (no new geometry or materials per strike)
    const team = getSleighTeam(reindeerCount);
    group.add(team);
    const reindeer = team.userData.reindeer;

    const startPos = new THREE.Vector3(
      impactPos.x - dir.x * 24,
      14.5,
      impactPos.z - dir.z * 24
    );
    const endPos = new THREE.Vector3(
      impactPos.x + dir.x * (runLength + 24),
      14.5,
      impactPos.z + dir.z * (runLength + 24)
    );
    group.position.copy(startPos);
    // Align sleigh nose (+X in local space) directly along flight direction
    group.rotation.y = Math.atan2(-dir.z, dir.x);
    this.scene.add(group);

    // Drop presents sequentially from impactPos -> impactPos + dir * runLength
    const count = Math.max(4, presentCount);
    const totalFlight = runLength + 48;
    const dropTimes = [];
    const dropTargets = [];
    for (let i = 0; i < count; i++) {
      const frac = i / (count - 1);
      const along = frac * runLength;
      const side = (i % 2 === 0 ? 1 : -1) * (i === 0 ? 0 : 0.42);
      dropTargets.push(
        new THREE.Vector3(
          impactPos.x + dir.x * along + perp.x * side,
          0.25,
          impactPos.z + dir.z * along + perp.z * side
        )
      );
      // Drop slightly ahead of ground target so present arcs cleanly onto target
      dropTimes.push((22.5 + along) / totalFlight);
    }

    this.sleighRuns.push({
      group,
      reindeer,
      dir,
      startPos,
      endPos,
      impactPos: impactPos.clone(),
      t: 0,
      duration: 1.9,
      trailTimer: 0,
      dropTimes,
      dropTargets,
      nextDropIdx: 0,
      level,
      onPresentLand
    });
  }

  spawnFallingPresent(startPos, targetPos, idx, level = 1, onLand) {
    const palette = [0xef4444, 0x22c55e, 0x3b82f6, 0xf59e0b, 0xec4899, 0x10b981, 0xe11d48];
    const wrapColor = palette[idx % palette.length];
    const wrapMat = new THREE.MeshLambertMaterial({ color: wrapColor });
    const ribbonMat = new THREE.MeshLambertMaterial({ color: 0xfef08a, emissive: 0xfbbf24, emissiveIntensity: 0.5 });

    const group = new THREE.Group();
    const box = new THREE.Mesh(this.geos.box, wrapMat);
    box.scale.setScalar(0.68);
    group.add(box);

    // Cross ribbons
    const rib1 = new THREE.Mesh(this.geos.box, ribbonMat);
    rib1.scale.set(0.72, 0.72, 0.16);
    group.add(rib1);
    const rib2 = new THREE.Mesh(this.geos.box, ribbonMat);
    rib2.scale.set(0.16, 0.72, 0.72);
    group.add(rib2);

    // Top bow knot
    const bow = new THREE.Mesh(this.geos.sphereLow, ribbonMat);
    bow.scale.set(0.24, 0.14, 0.24);
    bow.position.set(0, 0.4, 0);
    group.add(bow);

    group.position.copy(startPos);
    this.scene.add(group);

    this.fallingPresents.push({
      group,
      startPos: startPos.clone(),
      targetPos: targetPos.clone(),
      wrapColor,
      idx,
      level,
      isMain: !!onLand,
      onLand,
      t: 0,
      duration: 0.48 + (idx % 3) * 0.06,
      spin: new THREE.Vector3(3.5 + Math.random() * 3, 4.0 + Math.random() * 3, 2.5 + Math.random() * 2)
    });
  }

  clear() {
    this.projectiles.forEach((p) => this.scene.remove(p.mesh));
    this.boltGroups.forEach((b) => this._removeBolt(b));
    this.flashes.forEach((f) => {
      this.scene.remove(f.mesh);
      f.mat.dispose();
    });
    this.rings.forEach((r) => {
      this.scene.remove(r.mesh);
      r.mat.dispose();
    });
    this.particles.forEach((p) => {
      this.scene.remove(p.mesh);
      p.mesh.material.dispose();
    });
    this.groundDecals.forEach((d) => this.disposeDecal(d));
    this.sleighRuns.forEach((s) => {
      this.scene.remove(s.group);
      if (s.group.children[0]?.userData.reindeer) releaseSleighTeam(s.group.children[0]);
    });
    this.fallingPresents.forEach((p) => this.scene.remove(p.group));

    this.projectiles = [];
    this.boltGroups = [];
    this.flashes = [];
    this.rings = [];
    this.particles = [];
    this.groundDecals = [];
    this.sleighRuns = [];
    this.fallingPresents = [];
  }
}
