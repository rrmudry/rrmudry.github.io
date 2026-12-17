import * as THREE from 'three';
import { ENEMY_TYPES, PATH_WAYPOINTS } from '../game/Config.js';
import { buildEnemyModel } from './EnemyModels.js';

// Shared geometries & materials across all Enemy instances (zero per-spawn buffer allocation)
const SHARED_FLYING_SHADOW_GEO = new THREE.RingGeometry(0.32, 0.56, 12);
const SHARED_FLYING_SHADOW_MAT = new THREE.MeshBasicMaterial({
  color: 0x0f172a,
  transparent: true,
  opacity: 0.45,
  side: THREE.DoubleSide,
  depthWrite: false
});
const SHARED_HP_BG_MAT = new THREE.MeshBasicMaterial({ color: 0x0f172a, side: THREE.DoubleSide });
const SHARED_HP_BG_GEO_NORM = new THREE.PlaneGeometry(1.18, 0.20);
const SHARED_HP_FILL_GEO_NORM = new THREE.PlaneGeometry(1.1, 0.14);
const SHARED_HP_BG_GEO_BOSS = new THREE.PlaneGeometry(2.48, 0.28);
const SHARED_HP_FILL_GEO_BOSS = new THREE.PlaneGeometry(2.4, 0.22);

export class Enemy {
  constructor(typeId, waveMultiplier, scene) {
    this.typeId = typeId;
    this.config = ENEMY_TYPES[typeId];
    this.waveMultiplier = waveMultiplier;
    this.scene = scene;

    const speedJitter = this.config.isBoss ? 1.0 : 0.94 + Math.random() * 0.12;
    const scaleJitter = this.config.isBoss ? 1.0 : 0.93 + Math.random() * 0.14;
    this.visualScale = this.config.scale * 0.78 * scaleJitter;
    this.laneOffset = this.config.isBoss ? 0 : (Math.random() - 0.5) * 1.44;
    this.currentLateral = new THREE.Vector2(0, 0);

    this.maxHp = Math.round(this.config.hp * waveMultiplier.hp);
    this.hp = this.maxHp;
    this.baseSpeed = this.config.speed * waveMultiplier.speed * speedJitter;
    this.armor = this.config.armor;
    const rewardMult = Number.isFinite(waveMultiplier?.reward) ? waveMultiplier.reward : 1;
    this.reward = Math.round(this.config.reward * rewardMult);
    this.scoreValue = this.config.score;
    this.workshopDamage = this.config.damage;
    this.isBoss = !!this.config.isBoss;
    this.isFlying = !!this.config.isFlying;
    this.flyHeight = this.config.flyHeight || 0;
    this.slowImmune = !!this.config.slowImmune;
    this.frozen = !!this.config.frozen; // Takes bonus damage from hot cocoa
    this.regenPerSec = this.config.regenPerSec || 0;
    this.splitAtHpRatio = this.config.splitAtHpRatio || 0;
    this.splitType = this.config.splitType || null;
    this.splitCount = this.config.splitCount || 0;
    this.hasSplit = false;
    this.shouldSplit = false;

    // Status effects
    this.slowFactor = 1.0;
    this.slowTimer = 0;
    this.stunTimer = 0;
    this.burnDps = 0;
    this.burnTimer = 0;
    this.hitFlash = 0;
    this.meltTimer = 0; // Cocoa melt: removes slow immunity, softens armor, shrinks the model
    this.meltShrink = 0;
    this.bonkTimer = 0; // Airborne tumble after being hit by the Nutcrawler
    this.bonkDuration = 1;

    // Path tracking
    this.waypointIndex = 1;
    this.pathProgress = 0;
    this.dead = false;
    this.reachedEnd = false;
    this.animOffset = Math.random() * Math.PI * 2;

    const start = PATH_WAYPOINTS[0];
    this.position = new THREE.Vector3(start.x, 0.1, start.z);

    this.group = new THREE.Group();
    this.group.position.copy(this.position);

    const modelData = buildEnemyModel(typeId);
    this.meshRoot = modelData.root;
    this.meshRoot.scale.setScalar(this.visualScale);
    this.isFloating = !!modelData.isFloating;
    this.wingLeft = modelData.wingLeft || null;
    this.wingRight = modelData.wingRight || null;
    this.flapSpeed = modelData.flapSpeed || 10;
    this.group.add(this.meshRoot);

    // Subtle ground shadow ring beneath flying enemies so their track position is always readable
    this.groundShadow = null;
    if (this.isFlying) {
      this.groundShadow = new THREE.Mesh(SHARED_FLYING_SHADOW_GEO, SHARED_FLYING_SHADOW_MAT);
      this.groundShadow.userData.sharedAsset = true;
      this.groundShadow.rotation.x = -Math.PI / 2;
      this.groundShadow.position.set(start.x, 0.14, start.z);
      this.scene.add(this.groundShadow);
    }

    // Floating 3D health bar above enemy
    this.hpBarHeight = modelData.height * this.config.scale * 0.8 + 0.35;
    this.buildHealthBar();

    this.scene.add(this.group);
  }

  getHitPoint() {
    return new THREE.Vector3(
      this.position.x + this.currentLateral.x,
      this.isFlying ? this.flyHeight + 0.65 : 0.9,
      this.position.z + this.currentLateral.y
    );
  }

  buildHealthBar() {
    const width = this.isBoss ? 2.4 : 1.1;
    this.hpBarWidth = width;

    this.hpBarGroup = new THREE.Group();
    this.hpBarGroup.position.y = this.hpBarHeight;

    const bg = new THREE.Mesh(
      this.isBoss ? SHARED_HP_BG_GEO_BOSS : SHARED_HP_BG_GEO_NORM,
      SHARED_HP_BG_MAT
    );
    bg.userData.sharedAsset = true;
    this.hpBarGroup.add(bg);

    this.hpFillMat = new THREE.MeshBasicMaterial({
      color: this.isBoss ? 0xef4444 : 0x4ade80,
      side: THREE.DoubleSide
    });
    this.hpFill = new THREE.Mesh(
      this.isBoss ? SHARED_HP_FILL_GEO_BOSS : SHARED_HP_FILL_GEO_NORM,
      this.hpFillMat
    );
    this.hpFill.userData.sharedGeoOnly = true;
    this.hpFill.position.z = 0.01;
    this.hpBarGroup.add(this.hpFill);

    this.hpBarGroup.visible = this.isBoss;
    this.group.add(this.hpBarGroup);
  }

  applySlow(factor, duration) {
    if (this.slowImmune && this.meltTimer <= 0) return;
    if (factor < this.slowFactor || this.slowTimer <= 0) {
      this.slowFactor = Math.min(this.slowFactor, factor);
    }
    this.slowTimer = Math.max(this.slowTimer, duration);
  }

  applyBurn(dps, duration) {
    if (dps <= 0 || duration <= 0) return;
    this.burnDps = Math.max(this.burnDps, dps);
    this.burnTimer = Math.max(this.burnTimer, duration);
  }

  applyMelt(duration) {
    if (!this.frozen || duration <= 0) return;
    this.meltTimer = Math.max(this.meltTimer, duration);
  }

  /** Sent flying by the Nutcrawler (visual tumble + stun). Bosses only flinch. */
  applyBonk(stunDuration) {
    this.applyStun(stunDuration);
    if (this.isBoss || this.isFlying) return;
    this.bonkDuration = Math.min(0.85, stunDuration);
    this.bonkTimer = this.bonkDuration;
    this.bonkSpin = (Math.random() < 0.5 ? -1 : 1) * (1 + Math.floor(Math.random() * 2));
  }

  applyStun(duration) {
    if (duration <= 0) return;
    const effective = this.isBoss ? duration * 0.55 : duration;
    this.stunTimer = Math.max(this.stunTimer, effective);
  }

  setPathState(pos, waypointIndex, pathProgress) {
    this.position.copy(pos);
    this.waypointIndex = waypointIndex;
    this.pathProgress = pathProgress;
    this.group.position.copy(this.position);
  }

  takeDamage(rawDamage, armorPierce = 0, sourceTower = null, isTick = false) {
    if (this.dead || this.reachedEnd) return 0;
    if (sourceTower) this.lastHitTower = sourceTower;

    const armor = this.meltTimer > 0 ? this.armor * 0.5 : this.armor;
    const effectiveArmor = Math.max(0, armor * (1 - armorPierce));
    // Per-frame burn ticks skip the 1-damage minimum, or burn would scale with frame rate
    const dmg = Math.max(isTick ? 0 : 1, rawDamage * (1 - effectiveArmor));
    this.hp -= dmg;
    this.hitFlash = 0.14;

    this.updateHealthBar();

    // Coal Golem splits into smaller golems once damaged past its fracture threshold!
    if (
      this.splitType &&
      !this.hasSplit &&
      this.hp / this.maxHp <= this.splitAtHpRatio
    ) {
      this.hasSplit = true;
      this.shouldSplit = true;
      this.dead = true;
      if (sourceTower) sourceTower.kills++;
      return dmg;
    }

    if (this.hp <= 0) {
      this.hp = 0;
      this.dead = true;
      if (sourceTower) sourceTower.kills++;
      return dmg;
    }
    return dmg;
  }

  updateHealthBar() {
    const ratio = Math.max(0, this.hp / this.maxHp);
    this.hpBarGroup.visible = this.isBoss || ratio < 0.999;
    this.hpFill.scale.x = Math.max(0.001, ratio);
    this.hpFill.position.x = -(1 - ratio) * (this.hpBarWidth / 2);

    if (!this.isBoss) {
      if (ratio > 0.55) this.hpFillMat.color.setHex(0x4ade80);
      else if (ratio > 0.25) this.hpFillMat.color.setHex(0xfacc15);
      else this.hpFillMat.color.setHex(0xef4444);
    }
  }

  update(dt, elapsedTime, camera, allEnemies) {
    if (this.dead || this.reachedEnd) return;

    // Slow timer
    if (this.slowTimer > 0) {
      this.slowTimer -= dt;
      if (this.slowTimer <= 0) {
        this.slowFactor = 1.0;
      }
    }

    // Cocoa melt: frozen foes visibly slump & shrink while they drip
    if (this.meltTimer > 0) {
      this.meltTimer = Math.max(0, this.meltTimer - dt);
      const maxShrink = 0.12 + 0.26 * (1 - this.hp / this.maxHp);
      this.meltShrink += (maxShrink - this.meltShrink) * Math.min(1, dt * 3);
    }

    // Burn DoT
    if (this.burnTimer > 0) {
      this.burnTimer -= dt;
      this.takeDamage(this.burnDps * dt, 0.5, null, true);
      if (this.dead) return;
      if (this.burnTimer <= 0) this.burnDps = 0;
    }

    // Natural regeneration (e.g., Gingerbread Brute)
    if (this.regenPerSec > 0 && this.hp < this.maxHp) {
      this.hp = Math.min(this.maxHp, this.hp + this.regenPerSec * dt);
      this.updateHealthBar();
    }

    // Check nearby Krampus Acolyte speed aura
    let auraMult = 1.0;
    if (this.typeId !== 'acolyte') {
      for (const other of allEnemies) {
        if (other !== this && !other.dead && other.config.auraSpeedBoost) {
          if (other.position.distanceToSquared(this.position) < 16) {
            auraMult = Math.max(auraMult, other.config.auraSpeedBoost);
          }
        }
      }
    }

    // Stun timer (from Santa's Sleigh Strike)
    if (this.stunTimer > 0) {
      this.stunTimer = Math.max(0, this.stunTimer - dt);
      if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt);
      if (this.bonkTimer > 0) {
        // Cartoon tumble through the air
        this.bonkTimer = Math.max(0, this.bonkTimer - dt);
        const u = 1 - this.bonkTimer / this.bonkDuration;
        this.group.position.y = 0.1 + Math.sin(u * Math.PI) * 2.1;
        this.meshRoot.rotation.x = u * Math.PI * 2 * this.bonkSpin;
        if (this.bonkTimer <= 0) this.meshRoot.rotation.x = 0;
      } else {
        this.group.position.y = this.isFlying ? this.group.position.y : 0.1;
      }
      this.meshRoot.rotation.z = Math.sin(elapsedTime * 28 + this.animOffset) * 0.14;
      if (this.hpBarGroup.visible && camera) {
        this.hpBarGroup.quaternion.copy(camera.quaternion);
      }
      return;
    }

    if (this.bonkTimer > 0) {
      this.bonkTimer = 0;
      this.meshRoot.rotation.x = 0;
    }

    // Move along path with smooth staggered lane offset
    const speed = this.baseSpeed * this.slowFactor * auraMult;
    const prevWp = PATH_WAYPOINTS[Math.max(0, this.waypointIndex - 1)];
    const targetWp = PATH_WAYPOINTS[this.waypointIndex];
    const segDx = targetWp.x - prevWp.x;
    const segDz = targetWp.z - prevWp.z;
    const segLen = Math.hypot(segDx, segDz) || 1;
    // Perpendicular lane vector for this road segment
    const desiredLatX = (-segDz / segLen) * this.laneOffset;
    const desiredLatZ = (segDx / segLen) * this.laneOffset;
    this.currentLateral.x += (desiredLatX - this.currentLateral.x) * Math.min(1, dt * 4.5);
    this.currentLateral.y += (desiredLatZ - this.currentLateral.y) * Math.min(1, dt * 4.5);

    const dx = targetWp.x - this.position.x;
    const dz = targetWp.z - this.position.z;
    const dist = Math.hypot(dx, dz);
    const step = speed * dt;

    if (dist <= step) {
      this.position.x = targetWp.x;
      this.position.z = targetWp.z;
      this.pathProgress += dist;
      this.waypointIndex++;
      if (this.waypointIndex >= PATH_WAYPOINTS.length) {
        this.reachedEnd = true;
        return;
      }
    } else {
      this.position.x += (dx / dist) * step;
      this.position.z += (dz / dist) * step;
      this.pathProgress += step;

      // Face walking direction smoothly
      const desiredRot = Math.atan2(dx, dz);
      let diff = desiredRot - this.meshRoot.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.meshRoot.rotation.y += diff * Math.min(1, dt * 10);
    }

    // Walking bounce / floating hover / aerial flapping animation
    const walkFreq = 6.5 * (speed / 2.5);
    let yPos = 0.1;
    if (this.isFlying) {
      const flap = Math.sin(elapsedTime * this.flapSpeed + this.animOffset);
      yPos = this.flyHeight + Math.sin(elapsedTime * 2.8 + this.animOffset) * 0.24 - flap * 0.06;
      if (this.wingLeft && this.wingRight) {
        this.wingLeft.rotation.z = flap * 0.68;
        this.wingRight.rotation.z = -flap * 0.68;
      }
      this.meshRoot.rotation.z = Math.sin(elapsedTime * 2.2 + this.animOffset) * 0.12;
    } else if (this.isFloating) {
      yPos = 0.35 + Math.sin(elapsedTime * 3.5 + this.animOffset) * 0.16;
    } else {
      yPos = 0.1 + Math.abs(Math.sin(elapsedTime * walkFreq + this.animOffset)) * 0.14;
      this.meshRoot.rotation.z = Math.sin(elapsedTime * walkFreq + this.animOffset) * 0.08;
    }

    const worldX = this.position.x + this.currentLateral.x;
    const worldZ = this.position.z + this.currentLateral.y;
    this.group.position.set(worldX, yPos, worldZ);

    if (this.groundShadow) {
      this.groundShadow.position.set(worldX, 0.14, worldZ);
    }

    // Billboard health bar toward camera
    if (this.hpBarGroup.visible && camera) {
      this.hpBarGroup.quaternion.copy(camera.quaternion);
    }

    // Visual tint for hit flash / slow / burn
    if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt);
    const scalePulse = this.hitFlash > 0 ? 1.07 : 1.0;
    const wide = this.visualScale * scalePulse;
    this.meshRoot.scale.set(
      wide * (1 - this.meltShrink * 0.45),
      wide * (1 - this.meltShrink),
      wide * (1 - this.meltShrink * 0.45)
    );
  }

  destroy() {
    this.scene.remove(this.group);
    if (this.hpFillMat) {
      this.hpFillMat.dispose();
      this.hpFillMat = null;
    }
    if (this.groundShadow) {
      this.scene.remove(this.groundShadow);
      this.groundShadow = null;
    }
  }
}
