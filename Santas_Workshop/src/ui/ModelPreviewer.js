import * as THREE from 'three';
import { getCrewGunMuzzle } from '../entities/NavalGunModels.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { TOWER_TYPES, TOWER_ORDER, ENEMY_TYPES, GAME_CONFIG } from '../game/Config.js';
import { buildTowerModel, animateCrewRig, animateTowerIdle } from '../entities/TowerModels.js';
import { buildEnemyModel } from '../entities/EnemyModels.js';
import { EffectsManager } from '../game/Effects.js';
import { Nutcrawler } from '../entities/Nutcrawler.js';

const ENEMY_ORDER = [
  'imp',
  'gingerbread',
  'wraith',
  'coalGolem',
  'coalMini',
  'acolyte',
  'snowBat',
  'krampusCrow',
  'evilSnowman',
  'krampus'
];

export class ModelPreviewer {
  constructor(onOpenChange, sound) {
    this.onOpenChange = onOpenChange;
    this.sound = sound;
    this.jeep = null; // Nutcrawler on display, if any
    this.isOpen = false;
    this.category = 'towers'; // 'towers' | 'enemies' | 'nutcrawler'
    this.selectedId = 'snowball';
    this.selectedTier = 0; // 0, 1, 2
    this.sideBySide = false;
    this.autoSpin = false;

    this.overlay = document.getElementById('preview-overlay');
    this.canvasWrap = document.getElementById('preview-canvas-wrap');
    this.elTabs = document.getElementById('preview-entity-tabs');
    this.elTierRow = document.getElementById('preview-tier-row');
    this.elInfoTitle = document.getElementById('preview-info-title');
    this.elInfoSub = document.getElementById('preview-info-sub');
    this.elInfoStats = document.getElementById('preview-info-stats');
    this.btnSideBySide = document.getElementById('btn-preview-compare');
    this.btnAutoSpin = document.getElementById('btn-preview-spin');
    this.btnTestFire = document.getElementById('btn-preview-fire');

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.effects = null;
    this.showcaseGroup = null;
    this.displayedEntries = []; // [{ parts, recoil }]
    this.rafId = null;
    this.clock = new THREE.Clock();
    this.elapsed = 0;

    this.bindUI();
  }

  bindUI() {
    document.getElementById('btn-close-preview').addEventListener('click', () => this.close());
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) this.close();
    });

    document.querySelectorAll('.preview-cat-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.category = btn.dataset.cat;
        this.selectedId = { towers: 'snowball', enemies: 'krampus', nutcrawler: 1 }[this.category];
        this.selectedTier = 0;
        this.sideBySide = false;
        this.syncControlsUI();
        this.rebuildTabs();
        this.loadCurrentModel();
      });
    });

    document.querySelectorAll('.preview-tier-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectedTier = Number(btn.dataset.tier);
        this.sideBySide = false;
        this.syncControlsUI();
        this.loadCurrentModel();
      });
    });

    this.btnSideBySide.addEventListener('click', () => {
      this.sideBySide = !this.sideBySide;
      this.syncControlsUI();
      this.loadCurrentModel();
    });

    this.btnAutoSpin.addEventListener('click', () => {
      this.autoSpin = !this.autoSpin;
      this.btnAutoSpin.classList.toggle('active-toggle', this.autoSpin);
    });

    this.btnTestFire.addEventListener('click', () => this.triggerTestFire());
  }

  initThreeIfNeeded() {
    if (this.renderer) return;

    const width = this.canvasWrap.clientWidth || 680;
    const height = this.canvasWrap.clientHeight || 420;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0f1d38);

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    this.camera.position.set(0, 2.9, 5.4);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.canvasWrap.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.target.set(0, 1.1, 0);
    this.controls.minDistance = 2.2;
    this.controls.maxDistance = 14;
    this.controls.maxPolarAngle = Math.PI * 0.49;

    // Bright 3-point studio lighting so every bevel, barrel, and dark enemy detail is crystal clear
    this.scene.add(new THREE.HemisphereLight(0xdbeafe, 0x334155, 1.25));

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.6);
    keyLight.position.set(5, 9, 6);
    keyLight.castShadow = true;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.9);
    rimLight.position.set(-6, 5, -5);
    this.scene.add(rimLight);

    const warmFill = new THREE.DirectionalLight(0xffcf87, 0.6);
    warmFill.position.set(4, 3, -4);
    this.scene.add(warmFill);

    // Subtle icy studio floor grid
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(9, 40),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75, metalness: 0.15 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    this.showcaseGroup = new THREE.Group();
    this.scene.add(this.showcaseGroup);

    this.effects = new EffectsManager(this.scene);

    window.addEventListener('resize', () => this.handleResize());
  }

  handleResize() {
    if (!this.isOpen || !this.renderer) return;
    const width = this.canvasWrap.clientWidth;
    const height = this.canvasWrap.clientHeight;
    if (width <= 0 || height <= 0) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  open(initialTowerId = null) {
    if (initialTowerId && TOWER_TYPES[initialTowerId]) {
      this.category = 'towers';
      this.selectedId = initialTowerId;
    }
    this.isOpen = true;
    this.overlay.classList.remove('hidden');
    this.initThreeIfNeeded();
    this.handleResize();
    this.syncControlsUI();
    this.rebuildTabs();
    this.loadCurrentModel();

    if (this.onOpenChange) this.onOpenChange(true);
    this.clock.getDelta();
    this.animate();
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.overlay.classList.add('hidden');
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.onOpenChange) this.onOpenChange(false);
  }

  syncControlsUI() {
    document.querySelectorAll('.preview-cat-btn').forEach((btn) => {
      btn.classList.toggle('active-toggle', btn.dataset.cat === this.category);
    });

    const isTowers = this.category === 'towers';
    this.elTierRow.classList.toggle('hidden', !isTowers);
    this.btnSideBySide.classList.toggle('hidden', !isTowers);
    this.btnTestFire.classList.toggle('hidden', this.category === 'enemies');
    this.btnSideBySide.classList.toggle('active-toggle', this.sideBySide);
    this.btnAutoSpin.classList.toggle('active-toggle', this.autoSpin);

    document.querySelectorAll('.preview-tier-btn').forEach((btn) => {
      const t = Number(btn.dataset.tier);
      btn.classList.toggle('active-toggle', !this.sideBySide && t === this.selectedTier);
    });
  }

  rebuildTabs() {
    this.elTabs.innerHTML = '';
    if (this.category === 'nutcrawler') {
      for (const tier of GAME_CONFIG.nutcrawler.tiers) {
        this.addTab(tier.level, `Lv.${tier.level}`, tier.name);
      }
      return;
    }
    const list = this.category === 'towers' ? TOWER_ORDER : ENEMY_ORDER;
    for (const id of list) {
      const cfg = this.category === 'towers' ? TOWER_TYPES[id] : ENEMY_TYPES[id];
      const label = this.category === 'towers' ? cfg.shortName || cfg.tiers[0].name.split(' ')[0] : cfg.name;
      this.addTab(id, cfg.icon, label);
    }
  }

  addTab(id, icon, label) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preview-tab-btn' + (id === this.selectedId ? ' active' : '');
    btn.innerHTML = `<span>${icon}</span><span>${label}</span>`;
    btn.addEventListener('click', () => {
      this.selectedId = id;
      this.rebuildTabs();
      this.loadCurrentModel();
    });
    this.elTabs.appendChild(btn);
  }

  loadNutcrawler() {
    const cfg = GAME_CONFIG.nutcrawler;
    const tier = cfg.tiers[this.selectedId - 1];
    this.showcaseGroup.add(this.createPedestal(0, 2.1));
    const nothing = () => {};
    this.jeep = new Nutcrawler(this.scene, {
      effects: this.effects,
      sound: this.sound,
      damage: nothing,
      splash: nothing,
      popup: nothing,
      shake: nothing,
      setGarage: nothing
    });
    this.jeep.showroom(tier, 0.24);

    this.camera.position.set(3.5, 3.1, 5.2);
    this.controls.target.set(0, 1.35, 0);
    this.controls.update();

    const counts = {};
    for (const w of tier.crew) counts[w] = (counts[w] || 0) + 1;
    const crew = Object.entries(counts).map(([w, n]) => cfg.weapons[w].label + (n > 1 ? ` ×${n}` : ''));
    this.elInfoTitle.textContent = `🚙 ${tier.name} (Lv.${tier.level})`;
    this.elInfoSub.textContent = `1 driver + ${tier.crew.length} gunners: ${crew.join(', ')}`;
    this.elInfoStats.innerHTML = `
      <div class="pstat"><span>Ram Damage</span><strong>${tier.ramDamage}</strong></div>
      <div class="pstat"><span>Weapon Power</span><strong>×${tier.weaponMult}</strong></div>
      <div class="pstat"><span>Cooldown</span><strong>${tier.cooldown}s</strong></div>
      <div class="pstat"><span>${tier.cost ? 'Upgrade' : 'Unlocks'}</span><strong>${tier.cost ? `🍬 ${tier.cost}` : `Wave ${cfg.unlockWave}`}</strong></div>
    `;
  }

  createPedestal(xPos = 0, radius = 1.25) {
    const ped = new THREE.Group();
    ped.position.set(xPos, 0, 0);

    const slab = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius * 1.1, 0.24, 16),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65, metalness: 0.25 })
    );
    slab.position.y = 0.12;
    slab.receiveShadow = true;
    ped.add(slab);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.96, 0.045, 8, 28),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.8
      })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.24;
    ped.add(ring);

    return ped;
  }

  loadCurrentModel() {
    while (this.showcaseGroup.children.length > 0) {
      this.showcaseGroup.remove(this.showcaseGroup.children[0]);
    }
    this.effects.clear();
    this.displayedEntries = [];
    this.jeep?.closeShowroom();
    this.jeep = null;

    if (this.category === 'nutcrawler') {
      this.loadNutcrawler();
      return;
    }

    if (this.category === 'towers') {
      const cfg = TOWER_TYPES[this.selectedId];

      if (this.sideBySide) {
        // Line up Tier 1, Tier 2, Tier 3 side-by-side!
        const xs = [-3.1, 0, 3.1];
        for (let t = 0; t < 3; t++) {
          const ped = this.createPedestal(xs[t], 1.18);
          this.showcaseGroup.add(ped);

          const parts = buildTowerModel(this.selectedId, t, false);
          parts.root.position.set(xs[t], 0.24, 0);
          this.showcaseGroup.add(parts.root);
          this.displayedEntries.push({
            parts,
            tier: t,
            recoil: 0,
            pos: new THREE.Vector3(xs[t], 0.24, 0)
          });
        }

        this.camera.position.set(0, 3.8, 8.8);
        this.controls.target.set(0, 1.35, 0);
        this.controls.update();

        this.elInfoTitle.textContent = `${cfg.icon} ${cfg.tiers[0].name} — All 3 Tiers`;
        this.elInfoSub.textContent = `Left → Right: Tier 1 (${cfg.tiers[0].name}) · Tier 2 (${cfg.tiers[1].name}) · Tier 3 (${cfg.tiers[2].name})`;
        this.elInfoStats.innerHTML = cfg.tiers
          .map(
            (st, idx) =>
              `<div class="pstat"><span>Tier ${idx + 1}</span><strong>DMG ${st.damage} · RNG ${st.range}</strong></div>`
          )
          .join('');
      } else {
        const ped = this.createPedestal(0, 1.35);
        this.showcaseGroup.add(ped);

        const parts = buildTowerModel(this.selectedId, this.selectedTier, false);
        parts.root.position.set(0, 0.24, 0);
        this.showcaseGroup.add(parts.root);
        this.displayedEntries.push({
          parts,
          tier: this.selectedTier,
          recoil: 0,
          pos: new THREE.Vector3(0, 0.24, 0)
        });

        this.camera.position.set(2.8, 2.7, 4.4);
        this.controls.target.set(0, 1.25, 0);
        this.controls.update();

        const st = cfg.tiers[this.selectedTier];
        const stars = '★'.repeat(this.selectedTier + 1) + '☆'.repeat(2 - this.selectedTier);
        this.elInfoTitle.textContent = `${cfg.icon} ${st.name} (${stars})`;
        this.elInfoSub.textContent = `${cfg.role} — ${st.desc}`;
        this.elInfoStats.innerHTML = `
          <div class="pstat"><span>Damage</span><strong>${st.damage}</strong></div>
          <div class="pstat"><span>Range</span><strong>${st.range}m</strong></div>
          <div class="pstat"><span>Fire Rate</span><strong>${st.fireRate}/s</strong></div>
          <div class="pstat"><span>Special</span><strong>${st.special}</strong></div>
        `;
      }
    } else {
      // Enemy preview
      const cfg = ENEMY_TYPES[this.selectedId];
      const ped = this.createPedestal(0, cfg.isBoss ? 1.75 : 1.25);
      this.showcaseGroup.add(ped);

      const model = buildEnemyModel(this.selectedId);
      const yOff = cfg.isFlying ? 0.95 : 0.26;
      model.root.position.set(0, yOff, 0);
      this.showcaseGroup.add(model.root);
      this.displayedEntries.push({
        parts: {
          root: model.root,
          wingLeft: model.wingLeft,
          wingRight: model.wingRight,
          flapSpeed: model.flapSpeed || 10,
          baseY: yOff
        },
        recoil: 0,
        pos: new THREE.Vector3(0, yOff, 0),
        isEnemy: true,
        isFlying: !!cfg.isFlying
      });

      const dist = cfg.isBoss ? 6.6 : 4.3;
      this.camera.position.set(dist * 0.55, cfg.isBoss ? 3.2 : 2.3, dist * 0.85);
      this.controls.target.set(0, cfg.isBoss ? 1.8 : 1.05, 0);
      this.controls.update();

      this.elInfoTitle.textContent = `${cfg.icon} ${cfg.name}`;
      this.elInfoSub.textContent = cfg.isBoss
        ? 'Boss Demon — Appears every 5th wave!'
        : cfg.isFlying
        ? '🪽 Flying Enemy — Evades Ground-Only Snowball Mortars! (+35% dmg from Candy Cane Ballista)' + (cfg.frozen ? ' Frozen: weak to Hot Cocoa ☕' : '')
        : cfg.splitType
        ? 'Fractures at 50% HP into 2 fast Mini Coal Golems!'
        : cfg.id === 'coalMini'
        ? 'Fast ember-core fragment split from a damaged Coal Golem'
        : cfg.id === 'evilSnowman'
        ? 'Ice-spiked frost juggernaut — Immune to frost slows, but melts in Hot Cocoa ☕'
        : cfg.slowImmune
        ? 'Immune to frost slows, but melts in Hot Cocoa ☕'
        : cfg.regenPerSec
        ? 'Regenerates health over time'
        : cfg.auraSpeedBoost
        ? 'Speeds up nearby minions with jingle-bell aura'
        : 'Krampus Minion';

      this.elInfoStats.innerHTML = `
        <div class="pstat"><span>Base HP</span><strong>${cfg.hp}</strong></div>
        <div class="pstat"><span>Speed</span><strong>${cfg.speed}</strong></div>
        <div class="pstat"><span>Armor</span><strong>${Math.round(cfg.armor * 100)}%</strong></div>
        <div class="pstat"><span>Reward</span><strong>🍬 ${cfg.reward}</strong></div>
      `;
    }
  }

  triggerTestFire() {
    this.jeep?.showroomFire();
    if (this.category !== 'towers') return;

    for (const entry of this.displayedEntries) {
      entry.recoil = 1.0;
      const rootYaw = entry.parts.root.rotation.y;
      const turretYaw = entry.parts.turret ? entry.parts.turret.rotation.y : 0;
      const totalYaw = rootYaw + turretYaw;

      const offset = entry.parts.muzzleOffset
        ? entry.parts.muzzleOffset.clone()
        : new THREE.Vector3(0, 1.5, 1.0);
      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), totalYaw);
      const muzzle = entry.parts.crewGun ? getCrewGunMuzzle(entry.parts) : entry.pos.clone().add(offset);
      const forwardDir = new THREE.Vector3(Math.sin(totalYaw), 0.16, Math.cos(totalYaw)).normalize();
      const impactTarget = {
        position: entry.pos.clone().add(new THREE.Vector3(Math.sin(totalYaw) * 3.4, 0, Math.cos(totalYaw) * 3.4)),
        dead: false,
        reachedEnd: false
      };

      if (this.selectedId === 'tinsel') {
        const p1 = muzzle.clone();
        const p2 = entry.pos.clone().add(new THREE.Vector3(Math.sin(totalYaw) * 2.5, 1.1, Math.cos(totalYaw) * 2.5));
        const p3 = entry.pos.clone().add(new THREE.Vector3(Math.sin(totalYaw + 0.55) * 3.2, 0.9, Math.cos(totalYaw + 0.55) * 3.2));
        this.effects.spawnLightningChain([p1, p2, p3], entry.tier);
        const col = entry.tier === 0 ? 0xfacc15 : entry.tier === 1 ? 0x38bdf8 : 0xc084fc;
        this.effects.spawnBurst(p2, col, 10, 3.2);
      } else if (this.selectedId === 'snowglobe') {
        this.effects.spawnFrostGlobePulse(entry.pos, 3.2 + entry.tier * 0.5, entry.tier);
      } else if (this.selectedId === 'nutcracker') {
        this.effects.spawnCannonFiringFX(muzzle, forwardDir, 'nutcracker', entry.tier);
        this.effects.spawnProjectile({
          startPos: muzzle,
          target: impactTarget,
          tower: { tierIndex: entry.tier },
          speed: 14,
          arcHeight: 1.1,
          style: 'nutcracker',
          onImpact: (pos) => this.effects.spawnNutcrackerImpact(pos, 1.9 + entry.tier * 0.3, entry.tier)
        });
      } else if (this.selectedId === 'cocoa') {
        this.effects.spawnCannonFiringFX(muzzle, forwardDir, 'cocoa', entry.tier);
        this.effects.spawnProjectile({
          startPos: muzzle,
          target: impactTarget,
          tower: { tierIndex: entry.tier },
          speed: 11,
          arcHeight: 1.4,
          style: 'cocoa',
          onImpact: (pos) => this.effects.spawnCocoaImpact(pos, 1.7 + entry.tier * 0.4, entry.tier)
        });
      } else if (this.selectedId === 'snowball') {
        this.effects.spawnCannonFiringFX(muzzle, forwardDir, 'snowball', entry.tier);
        this.effects.spawnProjectile({
          startPos: muzzle,
          target: impactTarget,
          tower: { tierIndex: entry.tier },
          speed: 11,
          arcHeight: 1.9,
          style: 'snowball',
          onImpact: (pos) => this.effects.spawnSnowballImpact(pos, 2.0 + entry.tier * 0.35, entry.tier)
        });
      } else {
        this.effects.spawnCannonFiringFX(muzzle, forwardDir, 'candycane', entry.tier);
        this.effects.spawnProjectile({
          startPos: muzzle,
          target: impactTarget,
          tower: { tierIndex: entry.tier },
          speed: 22,
          arcHeight: 0.2,
          style: 'candycane',
          onImpact: (pos) => this.effects.spawnCandyImpact(pos, entry.tier >= 1)
        });
      }
    }
  }

  animate() {
    if (!this.isOpen) return;
    this.rafId = requestAnimationFrame(() => this.animate());

    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.elapsed += dt;
    this.controls.update();

    if (this.jeep) {
      if (this.autoSpin) this.jeep.yaw += dt * 0.55;
      this.jeep.updateShowroom(dt, this.elapsed);
    }

    for (const entry of this.displayedEntries) {
      if (this.autoSpin) {
        entry.parts.root.rotation.y += dt * 0.55;
      }

      if (entry.isEnemy && entry.isFlying) {
        const flap = Math.sin(this.elapsed * entry.parts.flapSpeed);
        entry.parts.root.position.y = entry.parts.baseY + Math.sin(this.elapsed * 2.8) * 0.16;
        if (entry.parts.wingLeft && entry.parts.wingRight) {
          entry.parts.wingLeft.rotation.z = flap * 0.68;
          entry.parts.wingRight.rotation.z = -flap * 0.68;
        }
      }

      if (!entry.isEnemy) {
        animateTowerIdle(
          entry.parts,
          this.selectedId,
          entry.tier ?? 0,
          dt,
          this.elapsed,
          (entry.tier ?? 0) * 1.4,
          false,
          entry.recoil > 0
        );
      }

      if (entry.recoil > 0) {
        entry.recoil = Math.max(0, entry.recoil - dt * 3.8);
        const kickEase = Math.sin(entry.recoil * Math.PI * 0.5);
        if (entry.parts.barrel) {
          const baseZ = entry.parts.baseBarrelZ ?? 0;
          entry.parts.barrel.position.z = baseZ - kickEase * 0.38;
          if (this.selectedId === 'nutcracker' || this.selectedId === 'snowball') {
            entry.parts.barrel.rotation.x = -kickEase * 0.2;
            entry.parts.turret.rotation.x = -kickEase * 0.08;
          } else if (entry.parts.spinner) {
            entry.parts.spinner.rotation.z += dt * 18;
          }
        } else if (entry.parts.turret && !entry.parts.crewGun) {
          entry.parts.turret.scale.setScalar(1 + kickEase * 0.25);
        }
      } else {
        if (entry.parts.turret) {
          entry.parts.turret.rotation.x = 0;
        }
      }

      // Animate crew gunner (Elf, Snowman, or Nutcracker) operating controls in the Armory!
      animateCrewRig(entry.parts.crewRig, dt, this.elapsed, entry.recoil);
    }

    this.effects.update(dt);
    this.renderer.render(this.scene, this.camera);
  }
}
