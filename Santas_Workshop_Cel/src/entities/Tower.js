import * as THREE from 'three';
import { cylinder as cylinderShape } from './RoundShapes.js';
import { getCrewGunMuzzle } from './NavalGunModels.js';
import { TOWER_TYPES, TOWER_POWERUPS, GAME_CONFIG } from '../game/Config.js';
import { buildTowerModel, buildAccessoryModel, animateCrewRig, animateTowerIdle } from './TowerModels.js';

// Shared procedural Aurora Borealis vertical-ray texture (created once for all towers)
let SHARED_AURORA_TEX = null;
function getAuroraTexture() {
  if (SHARED_AURORA_TEX) return SHARED_AURORA_TEX;
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  // Paint vertical shimmering northern-lights curtains with soft top/bottom fade
  ctx.clearRect(0, 0, 256, 64);
  for (let x = 0; x < 256; x++) {
    const wave =
      0.52 +
      0.26 * Math.sin((x / 256) * Math.PI * 2 * 5) +
      0.16 * Math.sin((x / 256) * Math.PI * 2 * 13 + 1.4) +
      0.12 * Math.cos((x / 256) * Math.PI * 2 * 23 + 0.7);
    const alpha = Math.max(0.08, Math.min(1, wave));
    const grad = ctx.createLinearGradient(0, 0, 0, 64);
    grad.addColorStop(0.0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.28, `rgba(255,255,255,${(alpha * 0.45).toFixed(3)})`);
    grad.addColorStop(0.72, `rgba(255,255,255,${alpha.toFixed(3)})`);
    grad.addColorStop(0.92, `rgba(255,255,255,${(alpha * 0.65).toFixed(3)})`);
    grad.addColorStop(1.0, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, 1, 64);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  SHARED_AURORA_TEX = tex;
  return tex;
}

/**
 * Maps overclock energy level (0..maxRank) to the visible light spectrum:
 * Low energy = Red (0°) -> Orange -> Yellow -> Green -> Cyan -> Blue -> High energy = Violet (280°).
 */
export function getOverclockSpectrumHue(level, maxRank = GAME_CONFIG.overclock.maxRank) {
  const t = Math.max(0, Math.min(1, (level - 0.15) / Math.max(0.1, maxRank - 0.15)));
  return t * 0.78; // 0.0 (Red) -> 0.78 (Violet ~280°)
}

export class Tower {
  constructor(typeId, padData, scene) {
    this.typeId = typeId;
    this.config = TOWER_TYPES[typeId];
    this.padId = padData.id;
    this.position = new THREE.Vector3(padData.x, 0.26, padData.z);
    this.scene = scene;

    this.tierIndex = 0; // 0, 1, 2
    this.overclockLevel = 0; // Continuous 0.0 .. maxRank; gradually decays during combat & can be re-boosted
    this.overclockHoldTimer = 0; // Peak hold seconds before decay begins
    this.overclockHalo = null;
    this.accessories = []; // Array of powerup IDs equipped on this tower
    this.accessoryVisuals = []; // Array of { id, root, spinner, bobPhase, slotIndex }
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

    this.accessoriesGroup = new THREE.Group();
    this.group.add(this.accessoriesGroup);

    this.modelParts = null;
    this.rebuildModel();
  }

  get overclockRank() {
    return Math.floor(this.overclockLevel);
  }

  get stats() {
    const base = this.config.tiers[this.tierIndex];
    const oc = GAME_CONFIG.overclock;

    let dmgMult = 1 + this.overclockLevel * oc.dmgBonusPerRank;
    let rateMult = 1 + this.overclockLevel * oc.rateBonusPerRank;
    let rangeMult = 1;
    let splashMult = 1;
    let chainAdd = 0;
    let critChanceAdd = 0;
    let armorPierceAdd = 0;
    let bonusSlowFactor = 1.0;
    let bonusSlowDuration = 0;
    let goldBonusMult = 0;

    for (const accId of this.accessories) {
      const pu = TOWER_POWERUPS[accId];
      if (!pu || !pu.modifiers) continue;
      const m = pu.modifiers;
      if (m.damageMult) dmgMult += m.damageMult;
      if (m.fireRateMult) rateMult += m.fireRateMult;
      if (m.rangeMult) rangeMult += m.rangeMult;
      if (m.splashMult) splashMult += m.splashMult;
      if (m.chainAdd) chainAdd += m.chainAdd;
      if (m.critChanceAdd) critChanceAdd += m.critChanceAdd;
      if (m.armorPierceAdd) armorPierceAdd += m.armorPierceAdd;
      if (m.bonusSlowFactor) {
        bonusSlowFactor = Math.min(bonusSlowFactor, m.bonusSlowFactor);
        bonusSlowDuration = Math.max(bonusSlowDuration, m.bonusSlowDuration || 2.0);
      }
      if (m.goldBonusMult) goldBonusMult += m.goldBonusMult;
    }

    const effectiveSlowFactor = base.slowFactor
      ? Math.max(0.28, base.slowFactor * (bonusSlowFactor < 1 ? 0.85 : 1))
      : bonusSlowFactor;
    const effectiveSlowDuration = Math.max(base.slowDuration || 0, bonusSlowDuration);

    return {
      ...base,
      damage: Math.round(base.damage * dmgMult),
      range: Number((base.range * rangeMult).toFixed(2)),
      fireRate: Number((base.fireRate * rateMult).toFixed(2)),
      burnDps: base.burnDps ? Math.round(base.burnDps * dmgMult) : 0,
      splashRadius: base.splashRadius ? Number((base.splashRadius * splashMult).toFixed(2)) : 0,
      chainCount: base.chainCount ? base.chainCount + chainAdd : 0,
      critChance: base.critChance ? Math.min(0.85, base.critChance + critChanceAdd) : critChanceAdd,
      critMult: base.critMult || (critChanceAdd > 0 ? 1.75 : 1),
      armorPierce: Math.min(1.0, (base.armorPierce || 0) + armorPierceAdd),
      slowFactor: effectiveSlowFactor,
      slowDuration: effectiveSlowDuration,
      goldBonusMult
    };
  }

  get nextTier() {
    return this.tierIndex < this.config.tiers.length - 1
      ? this.config.tiers[this.tierIndex + 1]
      : null;
  }

  get canOverclock() {
    return this.tierIndex === this.config.tiers.length - 1 &&
      this.overclockLevel < GAME_CONFIG.overclock.maxRank - 0.05;
  }

  get overclockCost() {
    const oc = GAME_CONFIG.overclock;
    const tierStep = Math.min(oc.maxRank - 1, Math.floor(this.overclockLevel));
    return Math.round(oc.baseCost * Math.pow(oc.costMult, tierStep));
  }

  overclock() {
    if (!this.canOverclock) return false;
    const oc = GAME_CONFIG.overclock;
    const cost = this.overclockCost;
    this.totalInvested += Math.round(cost * 0.4);
    this.overclockLevel = Math.min(oc.maxRank, this.overclockLevel + (oc.boostAmount || 1.0));
    this.overclockHoldTimer = oc.holdSeconds || 4.0;
    this.updateOverclockHalo();
    this.buildPop = 0.55;
    return true;
  }

  canAddAccessory() {
    return this.accessories.length < (GAME_CONFIG.powerups?.maxPerTower ?? 3);
  }

  addAccessory(powerupId) {
    if (!this.canAddAccessory() || !TOWER_POWERUPS[powerupId]) return false;
    const slotIndex = this.accessories.length;
    this.accessories.push(powerupId);

    const visual = buildAccessoryModel(powerupId);
    visual.id = powerupId;
    visual.slotIndex = slotIndex;
    visual.root.traverse((obj) => {
      if (obj.isMesh) {
        obj.userData.type = 'tower';
        obj.userData.tower = this;
      }
    });
    this.accessoriesGroup.add(visual.root);
    this.accessoryVisuals.push(visual);
    this.layoutAccessoryVisuals();
    this.buildPop = 0.55;
    return true;
  }

  layoutAccessoryVisuals() {
    // Standardized base-rim socket positions resting directly on the octagonal build pad (y = 0)
    // Slot 0: front-right, Slot 1: front-left, Slot 2: back-center (always clear of every tower base)
    const slotAngles = [Math.PI * 0.24, Math.PI * 0.76, -Math.PI * 0.5];
    const rimRadius = 1.14;
    this.accessoryVisuals.forEach((v, idx) => {
      const angle = slotAngles[idx % slotAngles.length];
      v.baseX = Math.cos(angle) * rimRadius;
      v.baseZ = Math.sin(angle) * rimRadius;
      v.baseY = 0;
      v.root.position.set(v.baseX, v.baseY, v.baseZ);
      // Orient accessory outward from the tower center
      v.root.rotation.y = Math.atan2(v.baseX, v.baseZ);
    });
  }

  updateOverclockHalo() {
    if (this.overclockLevel <= 0.001) {
      if (this.overclockHalo) this.overclockHalo.visible = false;
      return;
    }

    if (!this.overclockHalo) {
      const auraGroup = new THREE.Group();
      const auroraTex = getAuroraTexture();

      // Layer 1: Outer shimmering Aurora Borealis curtain ring
      const outerGeo = cylinderShape(1.52, 1.38, 1.65, 36, 1, true);
      const outerMat = new THREE.MeshBasicMaterial({
        map: auroraTex,
        color: 0xff3b30,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const outerCurtain = new THREE.Mesh(outerGeo, outerMat);
      outerCurtain.position.y = 0.85;
      auraGroup.add(outerCurtain);

      // Layer 2: Inner counter-drifting harmonic Aurora ribbon (slightly shifted spectrum hue)
      const innerGeo = cylinderShape(1.30, 1.22, 1.25, 28, 1, true);
      const innerMat = new THREE.MeshBasicMaterial({
        map: auroraTex,
        color: 0xff9500,
        transparent: true,
        opacity: 0.4,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const innerCurtain = new THREE.Mesh(innerGeo, innerMat);
      innerCurtain.position.y = 0.65;
      auraGroup.add(innerCurtain);

      // Layer 3: Soft additive ground aurora glow ring around the pad base
      const glowGeo = new THREE.RingGeometry(1.06, 1.78, 32);
      glowGeo.rotateX(-Math.PI / 2);
      const glowMat = new THREE.MeshBasicMaterial({
        color: 0xff3b30,
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const groundGlow = new THREE.Mesh(glowGeo, glowMat);
      groundGlow.position.y = 0.05;
      auraGroup.add(groundGlow);

      auraGroup.userData = {
        outerCurtain,
        innerCurtain,
        groundGlow,
        outerMat,
        innerMat,
        glowMat
      };
      this.overclockHalo = auraGroup;
      this.group.add(this.overclockHalo);
    }

    this.overclockHalo.visible = true;
    const maxRank = GAME_CONFIG.overclock.maxRank;
    const norm = Math.max(0, Math.min(1, this.overclockLevel / maxRank));
    const hue = getOverclockSpectrumHue(this.overclockLevel, maxRank);
    const secondaryHue = Math.min(0.82, hue + 0.075);

    const { outerCurtain, innerCurtain, outerMat, innerMat, glowMat } = this.overclockHalo.userData;
    outerMat.color.setHSL(hue, 0.96, 0.56);
    innerMat.color.setHSL(secondaryHue, 0.95, 0.62);
    glowMat.color.setHSL(hue, 0.98, 0.52);

    // Height & brightness intensify with light-spectrum energy level
    const heightScale = 0.55 + norm * 0.85;
    outerCurtain.scale.set(1, heightScale, 1);
    outerCurtain.position.y = 0.82 * heightScale;
    innerCurtain.scale.set(1, heightScale * 0.92, 1);
    innerCurtain.position.y = 0.62 * heightScale;

    outerMat.opacity = 0.32 + norm * 0.42;
    innerMat.opacity = 0.22 + norm * 0.34;
    glowMat.opacity = 0.20 + norm * 0.32;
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
            if (!m.userData?.shared && !mats.has(m)) {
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

  /** Swap to the model that suits the current graphics quality */
  refreshDetail() {
    const pop = this.buildPop;
    this.rebuildModel();
    this.buildPop = Math.min(pop, 0.99);
  }

  upgrade() {
    if (!this.nextTier) return false;
    this.totalInvested += this.nextTier.upgradeCost;
    this.tierIndex++;
    this.rebuildModel();
    this.layoutAccessoryVisuals();
    return true;
  }

  getMuzzleWorldPos() {
    if (this.modelParts.crewGun) return getCrewGunMuzzle(this.modelParts);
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

      // Cocoa crews always pour on frozen foes first
      if (this.config.prefersFrozen && enemy.frozen) metric += 100000;

      if (metric > bestMetric) {
        bestMetric = metric;
        best = enemy;
      }
    }
    return best;
  }

  update(dt, elapsedTime, enemies, combatCallbacks, inCombat = false) {
    // Smooth pop-in animation when built or upgraded
    if (this.buildPop < 1) {
      this.buildPop = Math.min(1, this.buildPop + dt * 4.2);
      const s = 0.5 + 0.5 * Math.sin((this.buildPop * Math.PI) / 2);
      this.modelParts.root.scale.setScalar(s);
    }

    // Gradual Overclock decay during active wave combat (pauses between waves)
    if (inCombat && this.overclockLevel > 0) {
      if (this.overclockHoldTimer > 0) {
        this.overclockHoldTimer = Math.max(0, this.overclockHoldTimer - dt);
      } else {
        const decayRate = GAME_CONFIG.overclock.decayPerSec ?? 0.022;
        this.overclockLevel = Math.max(0, this.overclockLevel - decayRate * dt);
      }
      this.updateOverclockHalo();
    }

    // Animate equipped 3D power-up accessories (grounded pedestal stays planted on pad rim; top element spins/hovers)
    if (this.accessoryVisuals.length > 0) {
      for (const acc of this.accessoryVisuals) {
        if (acc.bobTarget) {
          acc.bobTarget.position.y = acc.bobBaseY + Math.sin(elapsedTime * 3.0 + acc.bobPhase) * 0.05;
        }
        if (acc.spinner) {
          if (acc.id === 'rapidGear') {
            acc.spinner.rotation.z += dt * 4.2;
          } else if (acc.id === 'mintMagnet') {
            acc.spinner.rotation.z -= dt * 2.6;
          } else {
            acc.spinner.rotation.y += dt * 2.0;
          }
        }
      }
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

    if (this.modelParts.crewGun) {
      // Tip up for flying or close-by foes, down for distant ones
      const { aim } = this.modelParts.crewRig;
      let elevation = null;
      if (target?.isFlying && aim.air) elevation = aim.air;
      else if (target) {
        const reach = Math.hypot(target.position.x - this.position.x, target.position.z - this.position.z) / this.stats.range;
        elevation = THREE.MathUtils.lerp(aim.near, aim.far, Math.min(1, reach));
      }
      this.modelParts.crewRig.targetElevation = elevation;
    }

    // Animate crew gunner (Elf, Snowman, or Nutcracker) operating weapon controls
    animateCrewRig(this.modelParts.crewRig, dt, elapsedTime, this.recoil);

    if (this.overclockHalo && this.overclockHalo.visible) {
      const { outerCurtain, innerCurtain, groundGlow } = this.overclockHalo.userData;
      const speed = 0.45 + this.overclockLevel * 0.14;
      outerCurtain.rotation.y += dt * speed;
      innerCurtain.rotation.y -= dt * (speed * 0.72);
      const ripple = 1 + Math.sin(elapsedTime * 2.6 + this.idlePhase) * 0.045;
      outerCurtain.scale.x = ripple;
      outerCurtain.scale.z = ripple;
      groundGlow.scale.setScalar(1 + Math.cos(elapsedTime * 2.2 + this.idlePhase) * 0.05);
    }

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
    if (this.accessoriesGroup) {
      this.disposeModel(this.accessoriesGroup);
    }
    if (this.overclockHalo) {
      this.disposeModel(this.overclockHalo);
    }
    this.scene.remove(this.group);
  }
}
