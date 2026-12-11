import * as THREE from 'three';
import { TOWER_TYPES, GAME_CONFIG } from '../game/Config.js';
import { buildTowerModel, animateCrewRig, animateTowerIdle } from './TowerModels.js';

export class Tower {
  constructor(typeId, padData, scene) {
    this.typeId = typeId;
    this.config = TOWER_TYPES[typeId];
    this.padId = padData.id;
    this.position = new THREE.Vector3(padData.x, 0.26, padData.z);
    this.scene = scene;

    this.tierIndex = 0; // 0, 1, 2
    this.totalInvested = this.config.baseCost;
    this.targetMode = 'first'; // 'first' | 'strong' | 'close'
    this.cooldown = 0;
    this.kills = 0;
    this.recoil = 0;
    this.buildPop = 0.01;
    this.idlePhase = Math.random() * Math.PI * 2;
    this.idleBaseYaw = Math.random() * Math.PI * 2;

    this.group = new THREE.Group();
    this.group.position.copy(this.position);
    this.scene.add(this.group);

    this.modelParts = null;
    this.rebuildModel();
  }

  get stats() {
    return this.config.tiers[this.tierIndex];
  }

  get nextTier() {
    return this.tierIndex < this.config.tiers.length - 1
      ? this.config.tiers[this.tierIndex + 1]
      : null;
  }

  get sellValue() {
    return Math.round(this.totalInvested * GAME_CONFIG.sellRefundRatio);
  }

  disposeModel(root) {
    if (!root) return;
    const geos = new Set();
    const mats = new Set();
    root.traverse((obj) => {
      if (obj.isMesh) {
        if (obj.geometry && !geos.has(obj.geometry)) {
          obj.geometry.dispose();
          geos.add(obj.geometry);
        }
        if (obj.material) {
          const list = Array.isArray(obj.material) ? obj.material : [obj.material];
          list.forEach((m) => {
            if (!mats.has(m)) {
              m.dispose();
              mats.add(m);
            }
          });
        }
      }
    });
  }

  rebuildModel() {
    if (this.modelParts) {
      this.group.remove(this.modelParts.root);
      this.disposeModel(this.modelParts.root);
    }
    this.modelParts = buildTowerModel(this.typeId, this.tierIndex);
    if (this.modelParts.turret && this.typeId !== 'tinsel' && this.typeId !== 'snowglobe') {
      this.modelParts.turret.rotation.y = this.idleBaseYaw;
    }
    this.group.add(this.modelParts.root);

    // Tag all meshes so raycasting clicks anywhere on the tower selects it
    this.modelParts.root.traverse((obj) => {
      if (obj.isMesh) {
        obj.userData.type = 'tower';
        obj.userData.tower = this;
      }
    });

    this.buildPop = 0.35;
  }

  upgrade() {
    if (!this.nextTier) return false;
    this.totalInvested += this.nextTier.upgradeCost;
    this.tierIndex++;
    this.rebuildModel();
    return true;
  }

  getMuzzleWorldPos() {
    const offset = this.modelParts.muzzleOffset.clone();
    if (this.modelParts.turret) {
      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.modelParts.turret.rotation.y);
    }
    return this.position.clone().add(offset);
  }

  getForwardDir() {
    const yaw = this.modelParts.turret ? this.modelParts.turret.rotation.y : 0;
    return new THREE.Vector3(Math.sin(yaw), 0.18, Math.cos(yaw)).normalize();
  }

  findTarget(enemies) {
    const rangeSq = this.stats.range * this.stats.range;
    let best = null;
    let bestMetric = -Infinity;

    for (const enemy of enemies) {
      if (enemy.dead || enemy.reachedEnd) continue;
      if (enemy.isFlying && this.config.canHitAir === false) continue;
      const dx = enemy.position.x - this.position.x;
      const dz = enemy.position.z - this.position.z;
      const dSq = dx * dx + dz * dz;
      if (dSq > rangeSq) continue;

      let metric = 0;
      if (this.targetMode === 'first') {
        metric = enemy.pathProgress;
      } else if (this.targetMode === 'strong') {
        metric = enemy.hp + (enemy.isBoss ? 10000 : 0);
      } else {
        metric = -dSq;
      }

      if (metric > bestMetric) {
        bestMetric = metric;
        best = enemy;
      }
    }
    return best;
  }

  update(dt, elapsedTime, enemies, combatCallbacks) {
    // Smooth pop-in animation when built or upgraded
    if (this.buildPop < 1) {
      this.buildPop = Math.min(1, this.buildPop + dt * 4.2);
      const s = 0.5 + 0.5 * Math.sin((this.buildPop * Math.PI) / 2);
      this.modelParts.root.scale.setScalar(s);
    }

    if (this.cooldown > 0) {
      this.cooldown -= dt;
    }

    const target = this.findTarget(enemies);

    // Subtle "preparing for assault" idle animations centered around random / last-target heading
    animateTowerIdle(
      this.modelParts,
      this.typeId,
      this.tierIndex,
      dt,
      elapsedTime,
      this.idlePhase,
      !!target,
      this.recoil > 0,
      this.idleBaseYaw
    );

    // Expressive recoil & firing animations
    if (this.recoil > 0) {
      this.recoil = Math.max(0, this.recoil - dt * 3.8);
      const kickEase = Math.sin(this.recoil * Math.PI * 0.5);

      if (this.modelParts.barrel) {
        const baseZ = this.modelParts.baseBarrelZ ?? 0;
        const kick = this.typeId === 'nutcracker' ? 0.42 : this.typeId === 'snowball' ? 0.3 : 0.2;
        this.modelParts.barrel.position.z = baseZ - kickEase * kick;

        if (this.typeId === 'nutcracker' || this.typeId === 'snowball') {
          this.modelParts.barrel.rotation.x = -kickEase * (this.typeId === 'nutcracker' ? 0.22 : 0.18);
          this.modelParts.turret.rotation.x = -kickEase * 0.09;
        } else if (this.modelParts.spinner) {
          this.modelParts.spinner.rotation.z += dt * 18;
        }
      } else if (this.typeId === 'tinsel' || this.typeId === 'snowglobe') {
        const pulse = 1 + kickEase * 0.28;
        this.modelParts.turret.scale.setScalar(pulse);
      }
    } else {
      if (this.modelParts.barrel && target) {
        this.modelParts.barrel.rotation.x = 0;
      }
      if (this.modelParts.turret) {
        this.modelParts.turret.rotation.x = 0;
        if (this.typeId !== 'tinsel' && this.typeId !== 'snowglobe') {
          this.modelParts.turret.scale.setScalar(1);
        }
      }
    }

    // Animate crew gunner (Elf, Snowman, or Nutcracker) operating weapon controls
    animateCrewRig(this.modelParts.crewRig, dt, elapsedTime, this.recoil);

    if (!target) return;

    // Smoothly aim turret toward target for directional towers
    if (this.typeId !== 'tinsel' && this.typeId !== 'snowglobe') {
      const desiredYaw = Math.atan2(
        target.position.x - this.position.x,
        target.position.z - this.position.z
      );
      let diff = desiredYaw - this.modelParts.turret.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.modelParts.turret.rotation.y += diff * Math.min(1, dt * 12);
      this.idleBaseYaw = this.modelParts.turret.rotation.y;
    }

    if (this.cooldown <= 0) {
      this.cooldown = 1 / this.stats.fireRate;
      this.recoil = 1.0;
      combatCallbacks.onTowerFire(this, target, enemies);
    }
  }

  destroy() {
    if (this.modelParts) {
      this.disposeModel(this.modelParts.root);
    }
    this.scene.remove(this.group);
  }
}
