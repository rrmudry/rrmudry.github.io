import * as THREE from 'three';
import { cone as coneShape } from '../entities/RoundShapes.js';
import { setupCelRenderer } from '../scene/CelShading.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GAME_CONFIG, TOWER_TYPES, TOWER_ORDER, TOWER_POWERUPS, POWERUP_ORDER, ACTIVE_MAP, PATCH_INFO, ROAD_SEGMENTS } from './Config.js';
import { WorldBuilder } from '../scene/WorldBuilder.js';
import { Tower } from '../entities/Tower.js';
import { Enemy } from '../entities/Enemy.js';
import { EnemyCrowd } from '../entities/EnemyCrowd.js';
import { setFastModels } from '../entities/ModelDetail.js';
import { Nutcrawler } from '../entities/Nutcrawler.js';
import { WaveManager } from './WaveManager.js';
import { SnowGlobes } from './SnowGlobes.js';
import { FrozenLake } from './FrozenLake.js';
import { EffectsManager } from './Effects.js';
import { SoundManager } from '../audio/SoundManager.js';
import { UIManager } from '../ui/UIManager.js';
import { ModelPreviewer } from '../ui/ModelPreviewer.js';
import { LeaderboardService } from './Leaderboard.js';

export class GameEngine {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(
      46,
      window.innerWidth / window.innerHeight,
      0.5,
      180
    );
    this.defaultCamPos = new THREE.Vector3(0, 26, 27);
    this.defaultCamTarget = new THREE.Vector3(0, 0, -1);
    this.camera.position.copy(this.defaultCamPos);

    // Auto-detect Chromebooks, low-RAM (<=8GB) school laptops, or integrated/software WebGL GPUs
    const savedQuality = localStorage.getItem('sw_quality');
    const isChromebookOrLowSpec =
      /CrOS/i.test(navigator.userAgent || '') ||
      (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
      (navigator.deviceMemory && navigator.deviceMemory <= 8);
    this.lowQuality = savedQuality ? savedQuality === 'low' : !!isChromebookOrLowSpec;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: !this.lowQuality,
      stencil: false,
      depth: true,
      powerPreference: this.lowQuality ? 'low-power' : 'high-performance'
    });
    // Also detect software / low-VRAM integrated GPUs directly from WebGL renderer string
    if (!savedQuality && !this.lowQuality) {
      try {
        const gl = this.renderer.getContext();
        const dbg = gl.getExtension('WEBGL_debug_renderer_info');
        const gpuName = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
        if (/SwiftShader|llvmpipe|WARP|Intel.*(UHD|HD|Iris)|Mali|Adreno|Mesa/i.test(gpuName)) {
          this.lowQuality = true;
        }
      } catch {
        // ignore WebGL debug info restrictions
      }
    }
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, this.lowQuality ? 0.65 : 1.25)
    );
    this.renderer.shadowMap.enabled = !this.lowQuality;
    this.renderer.shadowMap.autoUpdate = !this.lowQuality;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    setupCelRenderer(this.renderer);

    // Adaptive Chromebook performance guard (steps down quality automatically if FPS stays low)
    this.perfLowFrames = 0;
    this.perfDegraded = this.lowQuality;
    this.hudDirty = false;
    this.hudFlushAccum = 0;
    this.lastPointerRaycast = 0;

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.target.copy(this.defaultCamTarget);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.maxPolarAngle = Math.PI * 0.43;
    this.controls.minPolarAngle = 0.35;
    this.controls.minDistance = 12;
    this.controls.maxDistance = 46;
    this.controls.update();

    setFastModels(this.lowQuality); // before anything is built, so round shapes get the right number of sides
    this.world = new WorldBuilder(this.scene);
    const { padMeshes } = this.world.build();
    this.padMeshes = padMeshes;
    this.padOccupied = new Map(); // padId -> Tower

    this.effects = new EffectsManager(this.scene);
    this.waveManager = new WaveManager();
    this.sound = new SoundManager();
    this.leaderboard = new LeaderboardService();

    // Game state
    this.started = false;
    this.paused = false;
    this.gameOver = false;
    this.victoryShown = false;
    this.gameSpeed = 1;
    this.health = GAME_CONFIG.startingHealth;
    this.gold = GAME_CONFIG.startingGold;
    this.score = 0;

    // Active Ability: Santa's Sleigh Strike
    this.sleighLevel = 0;
    this.sleighCooldown = 0;
    this.sleighTargeting = false;

    // Call-in: the Nutcrawler elf war-jeep
    this.nutLevel = 0;
    this.nutCooldown = 0;
    this.nutcrawler = new Nutcrawler(this.scene, {
      effects: this.effects,
      sound: this.sound,
      damage: (enemy, dmg, pierce) => this.damageEnemy(enemy, dmg, pierce, null),
      splash: (pos, radius, dmg, pierce) => this.splashDamage(pos, radius, dmg, pierce),
      popup: (pos, text, color) => {
        if (!this.attractActive) this.spawnWorldPopup(pos, text, color);
      },
      shake: (amt) => {
        if (!this.attractActive) this.shakeIntensity = Math.max(this.shakeIntensity, amt);
      },
      setGarage: (open) => {
        this.world.garageOpen = open;
      },
      onDone: () => this.refreshHUD()
    });
    this.shakeIntensity = 0;
    this.shakeOffset = new THREE.Vector3();
    this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    this.sleighHitPoint = new THREE.Vector3();

    this.towers = [];
    this.enemies = [];
    this.enemyCrowd = new EnemyCrowd(this.scene, () => this.enemies);
    this.selectedBuildId = null;
    this.inspectedTower = null;
    this.hoveredPad = null;

    // Power-Up Accessories state (drafted every 3rd wave)
    this.pendingAccessories = []; // Stashed accessory IDs waiting to be equipped
    this.equippingAccessoryId = null; // Currently active accessory being placed on a tower
    this.powerupModalOpen = false;
    this.inspectorRefreshAccum = 0;

    // 3D Range preview ring & Sleigh bombing-run strip
    this.globes = new SnowGlobes(this);
    this.lake = new FrozenLake(this);
    this.rangeRing = this.createRangeRing();
    this.scene.add(this.rangeRing);
    this.sleighStrip = this.createSleighStrip();
    this.scene.add(this.sleighStrip);

    // Raycasting
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.pointerDownPos = { x: 0, y: 0 };

    this.ui = new UIManager({
      onStartGame: () => this.startGame(),
      onStartWave: () => this.triggerNextWave(),
      onSelectBuildTower: (id) => this.selectBuildTower(id),
      onToggleSpeed: () => this.toggleSpeed(),
      onTogglePause: () => this.togglePause(),
      onResetCamera: () => this.resetCamera(),
      onToggleQuality: () => this.toggleQualityMode(),
      onToggleSfx: () => this.toggleSfx(),
      onToggleMusic: () => this.toggleMusic(),
      onToggleSleighStrike: () => this.toggleSleighTargeting(),
      onUpgradeSleigh: () => this.upgradeSleighStrike(),
      onLaunchNutcrawler: () => this.launchNutcrawler(),
      onUpgradeNutcrawler: () => this.upgradeNutcrawler(),
      onToggleSnowGlobe: () => this.toggleGlobePlacing(),
      onCloseInspector: () => this.clearInspection(),
      onUpgradeTower: () => this.upgradeInspectedTower(),
      onSellTower: () => this.sellInspectedTower(),
      onChangeTargetMode: (mode) => this.changeTargetMode(mode),
      onSelectPowerup: (powerupId) => this.onPowerupDrafted(powerupId),
      onToggleEquipPending: () => this.toggleEquipPendingAccessory(),
      onEquipToInspected: () => this.equipPendingToInspectedTower(),
      onContinueEndless: () => this.enterEndlessMode(),
      onRestart: () => this.restartGame(),
      onOpenLeaderboard: () => this.openLeaderboardModal(),
      onSubmitHighScore: (initials) => this.submitHighScore(initials)
    });

    // Load global arcade leaderboard on startup
    this.leaderboard.fetchTop10().then((entries) => {
      this.ui.renderLeaderboard(entries, this.leaderboard.error);
    });

    this.pausedByPreview = false;
    this.previewer = new ModelPreviewer((isOpen) => {
      if (isOpen) {
        this.pausedByPreview = !this.paused;
        this.paused = true;
      } else if (this.pausedByPreview) {
        this.paused = false;
        this.pausedByPreview = false;
      }
      this.ui.setPauseButton(this.paused);
    }, this.sound);

    const openArmory = () => {
      const initialId = this.inspectedTower ? this.inspectedTower.typeId : null;
      this.previewer.open(initialId);
    };
    document.getElementById('btn-preview-start')?.addEventListener('click', openArmory);
    document.getElementById('btn-preview-hud')?.addEventListener('click', openArmory);

    this.bindInputEvents();
    this.applyQualityMode(this.lowQuality, false);
    this.clock = new THREE.Clock();
    this.elapsedTime = 0;

    // Live background battle attract mode on the start screen!
    this.attractActive = false;
    this.attractSpawnTimer = 0;
    this.attractSleighTimer = 3.5;
    this.initAttractMode();

    this.animate();
  }

  createRangeRing() {
    const group = new THREE.Group();
    const fillGeo = new THREE.CircleGeometry(1, 48);
    fillGeo.rotateX(-Math.PI / 2);
    const fillMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.16,
      depthWrite: false
    });
    group.add(new THREE.Mesh(fillGeo, fillMat));

    const borderGeo = new THREE.RingGeometry(0.96, 1.0, 48);
    borderGeo.rotateX(-Math.PI / 2);
    const borderMat = new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.72,
      depthWrite: false
    });
    group.add(new THREE.Mesh(borderGeo, borderMat));

    group.visible = false;
    return group;
  }

  showRangeRing(x, z, radius, isStrike = false) {
    this.rangeRing.position.set(x, 0.22, z);
    this.rangeRing.scale.set(radius, 1, radius);
    const fillMat = this.rangeRing.children[0].material;
    const borderMat = this.rangeRing.children[1].material;
    fillMat.color.setHex(isStrike ? 0xf43f5e : 0x38bdf8);
    fillMat.opacity = isStrike ? 0.24 : 0.16;
    borderMat.color.setHex(isStrike ? 0xfbbf24 : 0x7dd3fc);
    this.rangeRing.visible = true;
  }

  createSleighStrip() {
    const group = new THREE.Group();
    const runLen = 10.5;
    const width = 4.2;

    // Bombing corridor fill (extends from x=0 to x=runLen along local +X)
    const fillGeo = new THREE.PlaneGeometry(runLen, width);
    fillGeo.rotateX(-Math.PI / 2);
    const fillMat = new THREE.MeshBasicMaterial({
      color: 0xf43f5e,
      transparent: true,
      opacity: 0.26,
      depthWrite: false
    });
    const fillMesh = new THREE.Mesh(fillGeo, fillMat);
    fillMesh.position.x = runLen / 2;
    group.add(fillMesh);

    // Glowing golden border rails + start marker + direction chevrons
    const railMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.9,
      depthWrite: false
    });
    [-width / 2, width / 2].forEach((zOff) => {
      const railGeo = new THREE.PlaneGeometry(runLen, 0.16);
      railGeo.rotateX(-Math.PI / 2);
      const rail = new THREE.Mesh(railGeo, railMat);
      rail.position.set(runLen / 2, 0.02, zOff);
      group.add(rail);
    });

    // Start ring at cursor (x = 0)
    const startGeo = new THREE.RingGeometry(0.45, 0.72, 20);
    startGeo.rotateX(-Math.PI / 2);
    const startRing = new THREE.Mesh(startGeo, railMat);
    startRing.position.set(0, 0.03, 0);
    group.add(startRing);

    // 3 forward chevrons showing bombing run direction
    [2.8, 5.8, 8.8].forEach((cx) => {
      const chevGeo = coneShape(0.55, 1.0, 3);
      chevGeo.rotateZ(-Math.PI / 2);
      const chev = new THREE.Mesh(chevGeo, railMat);
      chev.scale.set(1, 0.15, 1);
      chev.position.set(cx, 0.03, 0);
      group.add(chev);
    });

    group.visible = false;
    return group;
  }

  getNearestPathDirection(pos) {
    let bestDistSq = Infinity;
    let bestDir = { x: 1, z: 0 };

    for (const { a, b } of ROAD_SEGMENTS) {
      const ax = a.x, az = a.z;
      const bx = b.x, bz = b.z;
      const vx = bx - ax, vz = bz - az;
      const lenSq = vx * vx + vz * vz;
      if (lenSq < 0.0001) continue;
      const t = Math.max(0, Math.min(1, ((pos.x - ax) * vx + (pos.z - az) * vz) / lenSq));
      const px = ax + vx * t, pz = az + vz * t;
      const dSq = (pos.x - px) ** 2 + (pos.z - pz) ** 2;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        const len = Math.sqrt(lenSq);
        bestDir = { x: vx / len, z: vz / len };
      }
    }
    return bestDir;
  }

  getSleighTier() {
    const tiers = GAME_CONFIG.sleighStrike.tiers;
    return tiers[Math.min(this.sleighLevel, tiers.length - 1)];
  }

  showSleighStrip(pos, dir) {
    const tier = this.getSleighTier();
    this.rangeRing.visible = false;
    this.sleighStrip.position.set(pos.x, 0.24, pos.z);
    this.sleighStrip.rotation.y = Math.atan2(-dir.z, dir.x);
    this.sleighStrip.scale.set(tier.runLength / 10.5, 1, tier.blastRadius / 3.2);
    this.sleighStrip.visible = true;
  }

  hideRangeRing() {
    this.rangeRing.visible = false;
    if (this.sleighStrip) this.sleighStrip.visible = false;
  }

  bindInputEvents() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    this.canvas.addEventListener('pointermove', (e) => this.onPointerMove(e));
    // Browsers keep sound off until the player clicks; switch it on at the first click anywhere
    // (needed after picking a map, when the game starts on its own after the reload)
    window.addEventListener('pointerdown', () => {
      this.sound.init();
      if (this.started) this.sound.startAmbience();
    }, { capture: true });
    this.refreshAudioButtons();
    this.canvas.addEventListener('pointerdown', (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    });
    this.canvas.addEventListener('pointerup', (e) => this.onPointerUp(e));
    this.canvas.addEventListener('contextmenu', (e) => {
      if (this.selectedBuildId || this.sleighTargeting || this.equippingAccessoryId || this.globes.placing) {
        e.preventDefault();
        this.selectedBuildId = null;
        this.sleighTargeting = false;
        this.stopGlobePlacing();
        this.equippingAccessoryId = null;
        this.hideRangeRing();
        this.refreshHUD();
      }
    });

    window.addEventListener('keydown', (e) => {
      // Never hijack typing when entering arcade initials
      if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
        return;
      }
      if (e.key === 'Escape' && this.previewer.isOpen) {
        this.previewer.close();
        return;
      }
      if (e.key.toLowerCase() === 'p') {
        if (this.previewer.isOpen) this.previewer.close();
        else this.previewer.open(this.inspectedTower ? this.inspectedTower.typeId : null);
        return;
      }
      if (!this.started || this.gameOver || this.previewer.isOpen || this.powerupModalOpen) return;
      const idx = TOWER_ORDER.findIndex((id) => TOWER_TYPES[id].hotkey === e.key);
      if (idx !== -1) {
        this.sleighTargeting = false;
        this.equippingAccessoryId = null;
        this.stopGlobePlacing();
        this.selectBuildTower(TOWER_ORDER[idx]);
      } else if (e.key.toLowerCase() === 'q') {
        this.equippingAccessoryId = null;
        this.stopGlobePlacing();
        this.toggleSleighTargeting();
      } else if (e.key.toLowerCase() === 'g') {
        this.toggleGlobePlacing();
      } else if (e.key.toLowerCase() === 'e') {
        this.launchNutcrawler();
      } else if (e.key === 'Escape') {
        this.selectedBuildId = null;
        this.sleighTargeting = false;
        this.stopGlobePlacing();
        this.equippingAccessoryId = null;
        this.clearInspection();
        this.refreshHUD();
      } else if (e.key === ' ') {
        e.preventDefault();
        this.togglePause();
      } else if (e.key.toLowerCase() === 'r') {
        this.resetCamera();
      } else if (e.key.toLowerCase() === 'm') {
        this.toggleSfx();
      } else if (e.key.toLowerCase() === 'n') {
        this.toggleMusic();
      }
    });
  }

  updatePointer(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  onPointerMove(e) {
    if (!this.started) return;
    const now = performance.now();
    if (now - this.lastPointerRaycast < 32) return;
    this.lastPointerRaycast = now;
    this.updatePointer(e);
    this.raycaster.setFromCamera(this.pointer, this.camera);

    // Snow Globe Snare placement preview
    if (this.globes.placing) {
      if (this.raycaster.ray.intersectPlane(this.groundPlane, this.sleighHitPoint)) {
        const spot = this.globes.showGhost(this.sleighHitPoint);
        this.canvas.style.cursor = spot.ok ? 'copy' : 'not-allowed';
      }
      return;
    }

    // Santa's Sleigh Strike path-parallel bombing corridor reticle
    if (this.sleighTargeting) {
      if (this.raycaster.ray.intersectPlane(this.groundPlane, this.sleighHitPoint)) {
        const dir = this.getNearestPathDirection(this.sleighHitPoint);
        this.showSleighStrip(this.sleighHitPoint, dir);
        this.canvas.style.cursor = 'crosshair';
      }
      return;
    }

    // Reset previous hovered pad highlight
    if (this.hoveredPad) {
      const occupied = this.padOccupied.has(this.hoveredPad.userData.padId);
      this.hoveredPad.userData.ringMat.color.setHex(occupied ? 0xfbbf24 : 0x38bdf8);
      this.hoveredPad.userData.ringMat.emissiveIntensity = occupied ? 0.25 : 0.55;
      this.hoveredPad = null;
    }

    const padHits = this.raycaster.intersectObjects(this.padMeshes, false);
    if (padHits.length > 0) {
      const hit = padHits[0].object;
      const padId = hit.userData.padId;
      const occupied = this.padOccupied.has(padId);
      this.hoveredPad = hit;

      if (this.equippingAccessoryId && occupied) {
        const tower = this.padOccupied.get(padId);
        const canEquip = tower && tower.canAddAccessory();
        hit.userData.ringMat.color.setHex(canEquip ? 0x4ade80 : 0xf43f5e);
        hit.userData.ringMat.emissiveIntensity = 1.6;
        if (tower) {
          this.showRangeRing(tower.position.x, tower.position.z, tower.stats.range);
        }
        this.canvas.style.cursor = canEquip ? 'pointer' : 'not-allowed';
        return;
      }

      if (this.selectedBuildId && !occupied) {
        hit.userData.ringMat.color.setHex(0x4ade80);
        hit.userData.ringMat.emissiveIntensity = 1.4;
        const cfg = TOWER_TYPES[this.selectedBuildId];
        this.showRangeRing(hit.userData.padData.x, hit.userData.padData.z, cfg.tiers[0].range);
        this.canvas.style.cursor = 'pointer';
        return;
      }
      this.canvas.style.cursor = occupied ? 'pointer' : 'default';
    } else {
      this.canvas.style.cursor = 'default';
    }

    if (this.selectedBuildId && !this.inspectedTower) {
      this.hideRangeRing();
    }
  }

  onPointerUp(e) {
    if (!this.started || e.button !== 0) return;
    // Ignore camera orbit drags
    const moved = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
    if (moved > 6) return;

    this.updatePointer(e);
    this.raycaster.setFromCamera(this.pointer, this.camera);

    // 0. Drop a Snow Globe Snare on the road
    if (this.globes.placing) {
      if (this.raycaster.ray.intersectPlane(this.groundPlane, this.sleighHitPoint)) {
        this.placeSnowGlobe(this.sleighHitPoint.clone());
      }
      return;
    }

    // 0. Cast Santa's Sleigh Strike if targeting
    if (this.sleighTargeting) {
      if (this.raycaster.ray.intersectPlane(this.groundPlane, this.sleighHitPoint)) {
        this.castSleighStrike(this.sleighHitPoint.clone());
      }
      return;
    }

    // 1. Check build pads first
    const padHits = this.raycaster.intersectObjects(this.padMeshes, false);
    if (padHits.length > 0) {
      const padObj = padHits[0].object;
      const padId = padObj.userData.padId;
      const existingTower = this.padOccupied.get(padId);

      if (existingTower) {
        if (this.equippingAccessoryId) {
          this.tryEquipAccessoryOnTower(existingTower, this.equippingAccessoryId);
          return;
        }
        this.selectedBuildId = null;
        this.inspectTower(existingTower);
        this.refreshHUD();
        return;
      }

      if (this.selectedBuildId) {
        this.tryBuildTower(this.selectedBuildId, padObj.userData.padData);
        return;
      }
    }

    // 2. Check clicking directly on a tower mesh
    const towerRoots = this.towers.map((t) => t.group);
    const towerHits = this.raycaster.intersectObjects(towerRoots, true);
    if (towerHits.length > 0) {
      const tower = towerHits[0].object.userData.tower;
      if (tower) {
        if (this.equippingAccessoryId) {
          this.tryEquipAccessoryOnTower(tower, this.equippingAccessoryId);
          return;
        }
        this.selectedBuildId = null;
        this.inspectTower(tower);
        this.refreshHUD();
        return;
      }
    }

    // Clicked empty snow — clear inspection
    this.clearInspection();
  }

  /* ============================================================
     START-SCREEN LIVE BATTLE ATTRACT MODE
     ============================================================ */
  initAttractMode() {
    this.attractActive = true;
    this.attractSpawnTimer = 0.2;
    this.attractSleighTimer = 4.0;
    this.attractNutTimer = 1.6;

    // Place 5 showcase Tier-2 towers across spread-out pads on today's map
    const pads = ACTIVE_MAP.pads;
    const step = Math.max(1, Math.floor(pads.length / TOWER_ORDER.length));
    TOWER_ORDER.forEach((typeId, idx) => {
      const pad = pads[(idx * step + 1) % pads.length];
      if (!pad || this.padOccupied.has(pad.id)) return;
      const tower = new Tower(typeId, pad, this.scene);
      tower.upgrade(); // Tier 2 visuals for extra flair
      this.towers.push(tower);
      this.padOccupied.set(pad.id, tower);
    });

    // Spawn an initial marching squad so action is immediate on load
    const starters = ['imp', 'gingerbread', 'imp', 'wraith', 'gingerbread'];
    starters.forEach((type, idx) => {
      const e = new Enemy(type, { hp: 1.4, speed: 1.0, reward: 0 });
      // Pre-advance along path so enemies are visibly fighting right away
      for (let s = 0; s < idx * 14; s++) {
        e.update(0.08, 0, this.enemies);
      }
      this.enemies.push(e);
    });
  }

  clearAttractMode() {
    if (!this.attractActive) return;
    this.attractActive = false;

    this.towers.forEach((t) => t.destroy());
    this.nutcrawler.cancel();
    this.globes.reset();
    this.lake.reset();
    this.effects.clear();
    this.towers = [];
    this.enemies = [];
    this.padOccupied.clear();

    // Restore default gameplay camera
    this.camera.position.copy(this.defaultCamPos);
    this.controls.target.copy(this.defaultCamTarget);
    this.controls.update();
  }

  updateAttractMode(dt) {
    // Very slow, calm cinematic drift over the live winter battle (zero motion sickness)
    const a = this.elapsedTime * 0.032;
    this.camera.position.set(
      Math.sin(a) * 6.5,
      24.5 + Math.sin(a * 0.5) * 0.6,
      26.5 + Math.cos(a) * 1.5
    );
    this.controls.target.set(0, 0.4, -1);

    // Keep enemies steadily marching in
    this.attractSpawnTimer -= dt;
    if (this.attractSpawnTimer <= 0 && this.enemies.length < 18) {
      this.attractSpawnTimer = 0.85;
      const pool = ['imp', 'imp', 'gingerbread', 'wraith', 'acolyte'];
      const pick = pool[Math.floor(Math.random() * pool.length)];
      this.enemies.push(new Enemy(pick, { hp: 1.5, speed: 1.05, reward: 0 }));
    }

    // Periodic dramatic Santa's Sleigh Strike flyover across the background battle!
    this.attractSleighTimer -= dt;
    if (this.attractSleighTimer <= 0 && this.enemies.length > 0) {
      this.attractSleighTimer = 8.5;
      const targetEnemy = this.enemies[Math.floor(this.enemies.length / 2)];
      const impactPos = targetEnemy.position.clone();
      impactPos.y = 0;
      const dir = this.getNearestPathDirection(impactPos);
      this.effects.spawnSleighStrike({
        impactPos,
        direction: dir,
        runLength: 13.5,
        presentCount: 10,
        reindeerCount: 4,
        level: 3,
        onPresentLand: (dropPos) => {
          for (const e of this.enemies) {
            if (e.dead || e.reachedEnd) continue;
            if (Math.hypot(e.position.x - dropPos.x, e.position.z - dropPos.z) <= 3.6) {
              e.applyStun(2.2);
              e.takeDamage(180, 0.4);
            }
          }
        }
      });
    }

    // ...and the Nutcrawler tearing through the crowd
    const prevMute = this.sound.muted;
    this.sound.muted = true;
    this.attractNutTimer -= dt;
    if (this.attractNutTimer <= 0 && !this.nutcrawler.active) {
      this.attractNutTimer = 24;
      this.nutcrawler.launch(GAME_CONFIG.nutcrawler.tiers[1], 1.2);
    }
    this.nutcrawler.update(dt, this.elapsedTime, this.enemies);

    // Update attract enemies
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.update(dt, this.elapsedTime, this.enemies);
      if (e.dead || e.reachedEnd) {
        if (e.dead) this.effects.spawnBurst(e.position, 0xfef08a, 8, 3.8);
        this.enemies.splice(i, 1);
      }
    }

    // Update showcase towers silently (mute audio during pre-start attract mode)
    for (const tower of this.towers) {
      tower.update(dt, this.elapsedTime, this.enemies, {
        onTowerFire: (t, target, all) => this.onTowerFire(t, target, all)
      });
    }
    this.effects.update(dt);
    this.sound.muted = prevMute;
  }

  startGame() {
    this.clearAttractMode();
    this.health = GAME_CONFIG.startingHealth;
    this.gold = GAME_CONFIG.startingGold;
    this.score = 0;
    this.sleighLevel = 0;
    this.sleighCooldown = 0;
    this.sleighTargeting = false;
    this.nutLevel = 0;
    this.nutCooldown = 0;
    this.globes.reset();
    this.lake.reset();
    this.pendingAccessories = [];
    this.equippingAccessoryId = null;
    this.powerupModalOpen = false;
    this.started = true;
    this.sound.init();
    this.sound.startAmbience();
    this.ui.updateWaveIntel(this.waveManager.getNextWavePreview());
    this.refreshHUD();
    this.ui.showBanner(
      'DEFEND THE WORKSHOP!',
      'Place festive towers on glowing pads, then press Start Wave 1.'
    );
  }

  selectBuildTower(typeId) {
    this.stopGlobePlacing();
    if (this.gold < TOWER_TYPES[typeId].baseCost) return;
    this.clearInspection();
    this.selectedBuildId = this.selectedBuildId === typeId ? null : typeId;
    if (!this.selectedBuildId) this.hideRangeRing();
    this.refreshHUD();
  }

  tryBuildTower(typeId, padData) {
    const cfg = TOWER_TYPES[typeId];
    if (this.gold < cfg.baseCost) return;

    this.gold -= cfg.baseCost;
    const tower = new Tower(typeId, padData, this.scene);
    this.towers.push(tower);
    this.padOccupied.set(padData.id, tower);

    const padHit = this.padMeshes.find((p) => p.userData.padId === padData.id);
    if (padHit) {
      padHit.userData.ringMat.color.setHex(0xfbbf24);
      padHit.userData.ringMat.emissiveIntensity = 0.25;
    }

    this.effects.spawnBurst(
      new THREE.Vector3(padData.x, 1.0, padData.z),
      0xfef08a,
      14,
      3.5
    );
    this.sound.playBuild();
    this.selectedBuildId = null;
    this.inspectTower(tower);
    this.refreshHUD();
  }

  inspectTower(tower) {
    this.inspectedTower = tower;
    this.showRangeRing(tower.position.x, tower.position.z, tower.stats.range);
    this.ui.showInspector(tower, this.gold, this.pendingAccessories);
  }

  clearInspection() {
    this.inspectedTower = null;
    this.ui.hideInspector();
    if (!this.selectedBuildId) this.hideRangeRing();
  }

  upgradeInspectedTower() {
    if (!this.inspectedTower) return;

    if (this.inspectedTower.nextTier) {
      const cost = this.inspectedTower.nextTier.upgradeCost;
      if (this.gold < cost) return;
      this.gold -= cost;
      this.inspectedTower.upgrade();
      this.sound.playUpgrade();
      this.effects.spawnBurst(
        this.inspectedTower.position.clone().add(new THREE.Vector3(0, 1.5, 0)),
        0xfbbf24,
        20,
        4.8
      );
      this.effects.spawnShockwave(this.inspectedTower.position, 2.2, 0xfef08a);
    } else if (this.inspectedTower.canOverclock) {
      const cost = this.inspectedTower.overclockCost;
      if (this.gold < cost) return;
      this.gold -= cost;
      this.inspectedTower.overclock();
      this.sound.playUpgrade();
      this.effects.spawnBurst(
        this.inspectedTower.position.clone().add(new THREE.Vector3(0, 1.7, 0)),
        0xc084fc,
        26,
        5.5
      );
      this.effects.spawnShockwave(this.inspectedTower.position, 2.8, 0xfbbf24);
      this.spawnWorldPopup(
        this.inspectedTower.position,
        `OVERCLOCK ⚡ ${this.inspectedTower.overclockLevel.toFixed(1)}!`,
        '#fde047'
      );
    } else {
      return;
    }

    this.showRangeRing(
      this.inspectedTower.position.x,
      this.inspectedTower.position.z,
      this.inspectedTower.stats.range
    );
    this.refreshHUD();
    this.ui.showInspector(this.inspectedTower, this.gold, this.pendingAccessories);
  }

  /* ============================================================
     TOWER POWER-UP ACCESSORIES (DRAFT EVERY 3RD WAVE)
     ============================================================ */
  triggerPowerupDraft(waveNumber) {
    const pool = [...POWERUP_ORDER];
    // Fisher-Yates shuffle to pick 3 distinct power-up accessories
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const choicesCount = GAME_CONFIG.powerups?.choicesCount ?? 3;
    const choices = pool.slice(0, choicesCount).map((id) => TOWER_POWERUPS[id]);
    this.powerupModalOpen = true;
    this.ui.showPowerupDraft(waveNumber, choices);
  }

  onPowerupDrafted(powerupId) {
    if (!TOWER_POWERUPS[powerupId]) return;
    this.powerupModalOpen = false;
    this.pendingAccessories.push(powerupId);
    this.equippingAccessoryId = powerupId;
    this.selectedBuildId = null;
    this.sleighTargeting = false;
    this.stopGlobePlacing();
    this.clearInspection();
    this.sound.playUpgrade();

    const pu = TOWER_POWERUPS[powerupId];
    this.ui.showBanner(
      `${pu.icon} ${pu.name.toUpperCase()}`,
      'Click any placed tower to mount this accessory!'
    );
    this.refreshHUD();
  }

  toggleEquipPendingAccessory() {
    if (this.pendingAccessories.length === 0) return;
    if (this.equippingAccessoryId) {
      this.equippingAccessoryId = null;
    } else {
      this.equippingAccessoryId = this.pendingAccessories[0];
      this.selectedBuildId = null;
      this.sleighTargeting = false;
      this.clearInspection();
    }
    this.refreshHUD();
  }

  equipPendingToInspectedTower() {
    if (!this.inspectedTower || this.pendingAccessories.length === 0) return;
    const nextId = this.equippingAccessoryId || this.pendingAccessories[0];
    this.tryEquipAccessoryOnTower(this.inspectedTower, nextId);
  }

  tryEquipAccessoryOnTower(tower, powerupId) {
    const pu = TOWER_POWERUPS[powerupId];
    if (!pu) return false;
    if (!tower.canAddAccessory()) {
      const max = GAME_CONFIG.powerups?.maxPerTower ?? 3;
      this.spawnWorldPopup(tower.position, `Max ${max} Accessories!`, '#f87171');
      return false;
    }

    tower.addAccessory(powerupId);
    const idx = this.pendingAccessories.indexOf(powerupId);
    if (idx !== -1) this.pendingAccessories.splice(idx, 1);

    // Automatically arm next stashed accessory if player has more waiting, else exit equip mode
    this.equippingAccessoryId = this.pendingAccessories.length > 0 ? this.pendingAccessories[0] : null;

    this.sound.playUpgrade();
    this.effects.spawnBurst(
      tower.position.clone().add(new THREE.Vector3(0, 1.7, 0)),
      pu.colorHex,
      24,
      5.0
    );
    this.effects.spawnShockwave(tower.position, 2.5, pu.colorHex);
    this.spawnWorldPopup(tower.position, `${pu.icon} +${pu.name}!`, pu.accent);
    this.inspectTower(tower);
    this.refreshHUD();
    return true;
  }

  toggleSleighTargeting() {
    if (!this.started || this.gameOver || this.sleighCooldown > 0) return;
    this.sleighTargeting = !this.sleighTargeting;
    if (this.sleighTargeting) {
      this.stopGlobePlacing();
      this.selectedBuildId = null;
      this.clearInspection();
    } else {
      this.hideRangeRing();
      this.canvas.style.cursor = 'default';
    }
    this.refreshHUD();
  }

  upgradeSleighStrike() {
    if (!this.started || this.gameOver) return;
    const tiers = GAME_CONFIG.sleighStrike.tiers;
    const next = tiers[this.sleighLevel + 1];
    if (!next || this.gold < next.cost) return;

    this.gold -= next.cost;
    this.sleighLevel += 1;
    if (this.sound.playUpgrade) this.sound.playUpgrade();
    else if (this.sound.playSleighShimmer) this.sound.playSleighShimmer(0.12);

    this.ui.showBanner(
      `🛷 SLEIGH LV.${next.level}: ${next.name.toUpperCase()}`,
      `${next.presents} presents · ${next.reindeer} reindeer · ${next.baseDamage} base dmg · ${next.stunDuration}s stun!`
    );
    this.refreshHUD();
  }

  castSleighStrike(impactPos) {
    const cfg = GAME_CONFIG.sleighStrike;
    const tier = this.getSleighTier();
    const waveMult = this.waveManager.getWaveMultipliers(Math.max(1, this.waveManager.waveNumber));
    const strikeDamage = Math.round(tier.baseDamage * waveMult.hp);
    const dir = this.getNearestPathDirection(impactPos);
    const runLength = tier.runLength;
    const presentBlastRadius = tier.blastRadius;

    this.sleighTargeting = false;
    this.sleighCooldown = cfg.testNoCooldown ? 0 : tier.cooldown;
    this.hideRangeRing();
    this.canvas.style.cursor = 'default';

    // Target beacon + sleigh-bell cue on call-in
    if (this.sound.playSleighShimmer) this.sound.playSleighShimmer(0.08);
    this.effects.spawnShockwave(impactPos, presentBlastRadius, 0xfef08a);
    this.spawnWorldPopup(impactPos, `🛷 ${tier.name.toUpperCase()}!`, '#fef08a');

    // Track enemies already damaged during this bombing run so each takes one clean hit + stun
    const hitSet = new Set();

    // Launch path-parallel 3D Santa's Sleigh flyover + sequential explosive presents
    this.effects.spawnSleighStrike({
      impactPos,
      direction: dir,
      runLength,
      presentCount: tier.presents,
      reindeerCount: tier.reindeer,
      level: tier.level,
      onPresentLand: (dropPos, idx, total) => {
        const levelBoost = 0.85 + tier.level * 0.14;
        const intensity = ((idx === 0 || idx === Math.floor(total / 2) || idx === total - 1) ? 1.0 : 0.72) * levelBoost;
        if (this.sound.playSleighImpact) {
          this.sound.playSleighImpact(intensity);
        } else {
          this.sound.playImpact('nutcracker');
        }
        // Tier-scaled camera screen shake!
        const shakeAmt = [0.10, 0.24, 0.42, 0.62][Math.min(3, tier.level - 1)];
        this.shakeIntensity = Math.max(this.shakeIntensity, shakeAmt);

        for (const enemy of this.enemies) {
          if (enemy.dead || enemy.reachedEnd || hitSet.has(enemy)) continue;
          const d = Math.hypot(enemy.position.x - dropPos.x, enemy.position.z - dropPos.z);
          if (d <= presentBlastRadius) {
            hitSet.add(enemy);
            enemy.applyStun(tier.stunDuration);
            this.damageEnemy(enemy, strikeDamage, 0.5, null);
          }
        }

        if (idx === total - 1) {
          this.spawnWorldPopup(
            dropPos,
            hitSet.size > 0 ? `🎁 BOMBING RUN! (${hitSet.size} hit)` : '🎁 BOMBING RUN!',
            '#fef08a'
          );
        }
      }
    });
    this.refreshHUD();
  }

  /* ============================================================
     SNOW GLOBE SNARES (G)
     ============================================================ */
  toggleGlobePlacing() {
    if (!this.started || this.gameOver) return;
    if (this.globes.placing) {
      this.stopGlobePlacing();
      this.refreshHUD();
      return;
    }
    const why = this.globes.blockedReason(this.gold);
    if (why) {
      this.ui.showBanner('🔮 SNOW GLOBE', why);
      return;
    }
    this.globes.placing = true;
    this.selectedBuildId = null;
    this.sleighTargeting = false;
    this.equippingAccessoryId = null;
    this.hideRangeRing();
    this.clearInspection();
    this.refreshHUD();
  }

  stopGlobePlacing() {
    if (!this.globes?.placing) return;
    this.globes.placing = false;
    this.globes.hideGhost();
    this.canvas.style.cursor = 'default';
  }

  placeSnowGlobe(point) {
    const why = this.globes.blockedReason(this.gold);
    if (why) {
      this.stopGlobePlacing();
      this.refreshHUD();
      return;
    }
    const res = this.globes.place(point);
    if (!res.ok) {
      this.spawnWorldPopup(new THREE.Vector3(point.x, 0, point.z), res.why, '#f87171');
      return;
    }
    this.gold -= GAME_CONFIG.snowGlobe.cost;
    this.sound.playBuild();
    this.effects.spawnBurst(new THREE.Vector3(res.x, 0.6, res.z), 0xe0f2fe, 12, 3);
    // Keep placing while there's room and gold; otherwise drop out of placing mode
    if (this.globes.blockedReason(this.gold)) this.stopGlobePlacing();
    this.refreshHUD();
  }

  getGlobeHudState() {
    return {
      count: this.globes.count,
      max: GAME_CONFIG.snowGlobe.maxOnRoad,
      cost: GAME_CONFIG.snowGlobe.cost,
      placing: this.globes.placing
    };
  }

  /* ============================================================
     THE NUTCRAWLER (ELF WAR-JEEP CALL-IN)
     ============================================================ */
  get nutUnlocked() {
    return this.waveManager.waveNumber >= GAME_CONFIG.nutcrawler.unlockWave;
  }

  get inCombat() {
    return this.waveManager.active || this.enemies.length > 0;
  }

  getNutTier() {
    const tiers = GAME_CONFIG.nutcrawler.tiers;
    return tiers[Math.min(this.nutLevel, tiers.length - 1)];
  }

  launchNutcrawler() {
    if (!this.started || this.paused || this.gameOver || !this.nutUnlocked) return;
    if (this.nutcrawler.active || this.nutCooldown > 0 || !this.inCombat) return;
    const tier = this.getNutTier();
    const waveMult = this.waveManager.getWaveMultipliers(Math.max(1, this.waveManager.waveNumber));
    if (!this.nutcrawler.launch(tier, waveMult.hp)) return;
    this.nutCooldown = tier.cooldown;
    this.ui.showBanner(`🚙 ${tier.name.toUpperCase()}!`, `${tier.crew.length + 1} elves. Zero driving lessons.`);
    this.refreshHUD();
  }

  upgradeNutcrawler() {
    if (!this.started || this.gameOver || !this.nutUnlocked) return;
    const next = GAME_CONFIG.nutcrawler.tiers[this.nutLevel + 1];
    if (!next || this.gold < next.cost) return;
    this.gold -= next.cost;
    this.nutLevel += 1;
    this.sound.playUpgrade();
    this.ui.showBanner(
      `🚙 NUTCRAWLER LV.${next.level}: ${next.name.toUpperCase()}`,
      next.crew.map((w) => GAME_CONFIG.nutcrawler.weapons[w].label).join(' · ')
    );
    this.refreshHUD();
  }

  splashDamage(pos, radius, dmg, pierce) {
    for (const enemy of this.enemies) {
      if (enemy.dead || enemy.reachedEnd) continue;
      const d = Math.hypot(enemy.position.x - pos.x, enemy.position.z - pos.z);
      if (d <= radius) this.damageEnemy(enemy, dmg * (1 - (d / radius) * 0.4), pierce, null);
    }
  }

  /* ============================================================
     CANDY BANK INTEREST
     ============================================================ */
  /** Interest the current savings will earn when this wave (or the next one) is cleared */
  getBankInterest() {
    const cfg = GAME_CONFIG.interest;
    const wave = Math.max(1, this.waveManager.waveNumber + (this.waveManager.active ? 0 : 1));
    const cap = cfg.capBase + cfg.capPerWave * wave;
    const raw = Math.floor(this.gold * cfg.rate);
    return { amount: Math.min(cap, raw), cap, capped: raw >= cap };
  }

  sellInspectedTower() {
    if (!this.inspectedTower) return;
    const tower = this.inspectedTower;
    const refund = tower.sellValue;
    this.gold += refund;
    this.padOccupied.delete(tower.padId);

    const padHit = this.padMeshes.find((p) => p.userData.padId === tower.padId);
    if (padHit) {
      padHit.userData.ringMat.color.setHex(0x38bdf8);
      padHit.userData.ringMat.emissiveIntensity = 0.55;
    }

    this.spawnWorldPopup(tower.position, `+${refund} 🍬`, '#fef08a');
    tower.destroy();
    this.towers = this.towers.filter((t) => t !== tower);
    this.sound.playSell();
    this.clearInspection();
    this.refreshHUD();
  }

  changeTargetMode(mode) {
    if (!this.inspectedTower) return;
    this.inspectedTower.targetMode = mode;
    this.ui.showInspector(this.inspectedTower, this.gold, this.pendingAccessories);
  }

  triggerNextWave() {
    if (this.waveManager.active || this.gameOver) return;
    const waveInfo = this.waveManager.startNextWave();
    this.sound.setWaveActive(true, waveInfo.isBossWave);
    this.sound.playWaveStart(waveInfo.isBossWave);
    const garageOpens = waveInfo.waveNumber === GAME_CONFIG.nutcrawler.unlockWave;
    this.ui.showBanner(
      `WAVE ${waveInfo.waveNumber}`,
      garageOpens ? `${waveInfo.title} · 🚙 The garage is open: press E!` : waveInfo.title,
      waveInfo.isBossWave
    );
    this.refreshHUD();
  }

  onTowerFire(tower, target, enemies) {
    const muzzle = tower.getMuzzleWorldPos();
    const forwardDir = tower.getForwardDir();
    const stats = tower.stats;
    this.sound.playShoot(tower.typeId, tower.tierIndex);

    if (tower.typeId === 'snowball') {
      this.effects.spawnCannonFiringFX(muzzle, forwardDir, 'snowball', tower.tierIndex);
      this.effects.spawnProjectile({
        startPos: muzzle,
        target,
        tower,
        speed: 14,
        arcHeight: 2.8,
        style: 'snowball',
        onImpact: (impactPos) => {
          this.sound.playImpact('snowball');
          this.effects.spawnSnowballImpact(impactPos, stats.splashRadius, tower.tierIndex);
          for (const enemy of enemies) {
            if (enemy.dead || enemy.reachedEnd || enemy.isFlying) continue;
            const d = Math.hypot(
              enemy.position.x - impactPos.x,
              enemy.position.z - impactPos.z
            );
            if (d <= stats.splashRadius) {
              const falloff = 1 - (d / stats.splashRadius) * 0.35;
              this.damageEnemy(enemy, stats.damage * falloff, stats.armorPierce, tower);
              enemy.applySlow(stats.slowFactor, stats.slowDuration);
            }
          }
        }
      });
    } else if (tower.typeId === 'candycane') {
      this.effects.spawnCannonFiringFX(muzzle, forwardDir, 'candycane', tower.tierIndex);
      this.effects.spawnProjectile({
        startPos: muzzle,
        target,
        tower,
        speed: 28,
        arcHeight: 0.3,
        style: 'candycane',
        onImpact: (impactPos) => {
          const isCrit = Math.random() < stats.critChance;
          const airMult = target.isFlying && tower.config.antiAirBonus ? tower.config.antiAirBonus : 1.0;
          const dmg = (isCrit ? stats.damage * stats.critMult : stats.damage) * airMult;
          this.effects.spawnCandyImpact(impactPos, isCrit);
          if (isCrit) {
            this.spawnWorldPopup(impactPos, `CRIT ${Math.round(dmg)}!`, '#fef08a');
          }
          if (!target.dead && !target.reachedEnd) {
            this.damageEnemy(target, dmg, Math.min(1, 0.15 + stats.armorPierce), tower);
            if (stats.slowFactor < 1 && stats.slowDuration > 0) {
              target.applySlow(stats.slowFactor, stats.slowDuration);
            }
          }
        }
      });
    } else if (tower.typeId === 'tinsel') {
      // Chain lightning across up to stats.chainCount enemies (arcs up into the sky for flyers!)
      const hitSet = new Set([target]);
      const chainPoints = [muzzle, target.getHitPoint()];
      let current = target;

      for (let c = 1; c < stats.chainCount; c++) {
        let nextEnemy = null;
        let bestDist = stats.chainRange;
        for (const e of enemies) {
          if (e.dead || e.reachedEnd || hitSet.has(e)) continue;
          const d = e.position.distanceTo(current.position);
          if (d < bestDist) {
            bestDist = d;
            nextEnemy = e;
          }
        }
        if (!nextEnemy) break;
        hitSet.add(nextEnemy);
        chainPoints.push(nextEnemy.getHitPoint());
        current = nextEnemy;
      }

      this.effects.spawnLightningChain(chainPoints, tower.tierIndex);
      const sparkColor =
        tower.tierIndex === 0 ? 0xfacc15 : tower.tierIndex === 1 ? 0x38bdf8 : 0xc084fc;
      for (const e of hitSet) {
        this.effects.spawnBurst(
          e.getHitPoint(),
          sparkColor,
          5 + tower.tierIndex * 3,
          3.2
        );
      }
      let idx = 0;
      for (const e of hitSet) {
        const mult = Math.pow(0.88, idx++);
        this.damageEnemy(e, stats.damage * mult, Math.min(1, 0.25 + stats.armorPierce), tower);
        if (stats.slowFactor < 1 && stats.slowDuration > 0) {
          e.applySlow(stats.slowFactor, stats.slowDuration);
        }
      }
    } else if (tower.typeId === 'snowglobe') {
      // AoE Frost Pulse + Frozen Ground Glaze around the Snowglobe
      this.effects.spawnFrostGlobePulse(tower.position, stats.range, tower.tierIndex);
      for (const enemy of enemies) {
        if (enemy.dead || enemy.reachedEnd) continue;
        const d = Math.hypot(
          enemy.position.x - tower.position.x,
          enemy.position.z - tower.position.z
        );
        if (d <= stats.range) {
          const alreadyChilled = enemy.slowTimer > 0;
          const bonus = alreadyChilled && stats.shatterBonus ? stats.shatterBonus : 1.0;
          this.damageEnemy(enemy, stats.damage * bonus, Math.min(1, 0.2 + stats.armorPierce), tower);
          enemy.applySlow(stats.slowFactor, stats.slowDuration);
        }
      }
    } else if (tower.typeId === 'cocoa') {
      this.effects.spawnCannonFiringFX(muzzle, forwardDir, 'cocoa', tower.tierIndex);
      this.effects.spawnProjectile({
        startPos: muzzle,
        target,
        tower,
        speed: 17,
        arcHeight: target.isFlying ? 0.5 : 1.8,
        style: 'cocoa',
        onImpact: (impactPos) => {
          this.sound.playImpact('cocoa');
          this.effects.spawnCocoaImpact(impactPos, stats.splashRadius, tower.tierIndex);
          let melted = false;
          for (const enemy of enemies) {
            if (enemy.dead || enemy.reachedEnd) continue;
            const d = Math.hypot(
              enemy.position.x - impactPos.x,
              enemy.position.z - impactPos.z
            );
            if (d > stats.splashRadius) continue;
            const falloff = enemy === target ? 1.0 : 1 - (d / stats.splashRadius) * 0.35;
            const frozenMult = enemy.frozen ? stats.frozenMult : 1;
            if (enemy.frozen) {
              melted = melted || enemy.meltTimer <= 0;
              enemy.applyMelt(stats.meltDuration);
            }
            enemy.applyBurn(stats.burnDps * frozenMult, stats.burnDuration);
            if (stats.slowFactor < 1 && stats.slowDuration > 0) {
              enemy.applySlow(stats.slowFactor, stats.slowDuration);
            }
            this.damageEnemy(enemy, stats.damage * falloff * frozenMult, stats.armorPierce, tower);
          }
          if (melted && !this.attractActive && Math.random() < 0.5) {
            this.spawnWorldPopup(impactPos, 'MELTING! ☕', '#fdba74');
          }
        }
      });
    } else if (tower.typeId === 'nutcracker') {
      this.effects.spawnCannonFiringFX(muzzle, forwardDir, 'nutcracker', tower.tierIndex);
      this.effects.spawnProjectile({
        startPos: muzzle,
        target,
        tower,
        speed: 22,
        arcHeight: 1.5,
        style: 'nutcracker',
        onImpact: (impactPos) => {
          this.sound.playImpact('nutcracker');
          this.effects.spawnNutcrackerImpact(impactPos, stats.splashRadius, tower.tierIndex);
          for (const enemy of enemies) {
            if (enemy.dead || enemy.reachedEnd) continue;
            const d = Math.hypot(
              enemy.position.x - impactPos.x,
              enemy.position.z - impactPos.z
            );
            if (d <= stats.splashRadius) {
              const falloff = enemy === target ? 1.0 : 0.65;
              this.damageEnemy(enemy, stats.damage * falloff, stats.armorPierce, tower);
              if (stats.burnDps > 0) {
                enemy.applyBurn(stats.burnDps, stats.burnDuration);
              }
              if (stats.slowFactor < 1 && stats.slowDuration > 0) {
                enemy.applySlow(stats.slowFactor, stats.slowDuration);
              }
            }
          }
        }
      });
    }
  }

  damageEnemy(enemy, rawDmg, armorPierce, tower) {
    const wasDead = enemy.dead;
    enemy.takeDamage(rawDmg, armorPierce, tower);
    if (!wasDead && enemy.dead) {
      this.onEnemyKilled(enemy);
    }
  }

  onEnemyKilled(enemy) {
    if (this.attractActive) {
      this.effects.spawnBurst(
        enemy.position.clone().add(new THREE.Vector3(0, 0.8, 0)),
        enemy.isBoss ? 0xfbbf24 : 0xef4444,
        10,
        3.8
      );
      return;
    }

    const goldBonusMult = enemy.lastHitTower?.stats?.goldBonusMult || 0;
    const totalReward = Number.isFinite(enemy.reward)
      ? Math.round(enemy.reward * (1 + goldBonusMult))
      : 0;
    if (totalReward > 0) {
      this.gold += totalReward;
    }
    this.score += enemy.scoreValue;
    this.sound.playKill();

    if (enemy.shouldSplit && enemy.splitType && enemy.splitCount > 0) {
      this.sound.playSplit();
      // Coal Golem fractures in a fiery burst into nimble Mini Coal Golems!
      this.effects.spawnBurst(
        enemy.position.clone().add(new THREE.Vector3(0, 0.9, 0)),
        0xff6b00,
        22,
        5.5
      );
      this.effects.spawnDebrisBurst(
        enemy.position.clone().add(new THREE.Vector3(0, 0.8, 0)),
        0x3b4252,
        10,
        4.5,
        false
      );
      this.effects.spawnShockwave(enemy.position, 1.8, 0xff7b00);
      this.spawnWorldPopup(enemy.position, 'SPLIT! 🔥', '#fb923c');

      for (let i = 0; i < enemy.splitCount; i++) {
        const angle = (i / enemy.splitCount) * Math.PI * 2 + Math.random() * 0.8;
        const spawnPos = enemy.position.clone().add(
          new THREE.Vector3(Math.cos(angle) * 0.65, 0, Math.sin(angle) * 0.65)
        );
        const mini = new Enemy(enemy.splitType, enemy.waveMultiplier);
        mini.setPathState(spawnPos, enemy.waypointIndex, enemy.pathProgress, enemy.path);
        this.enemies.push(mini);
      }
    } else {
      this.effects.spawnBurst(
        enemy.position.clone().add(new THREE.Vector3(0, 0.8, 0)),
        enemy.isBoss ? 0xfbbf24 : 0xef4444,
        enemy.isBoss ? 32 : 12,
        enemy.isBoss ? 6.5 : 4.0
      );
      this.spawnWorldPopup(
        enemy.position,
        goldBonusMult > 0 ? `+${totalReward} 🍬✨` : `+${totalReward} 🍬`,
        goldBonusMult > 0 ? '#f472b6' : '#fef08a'
      );
    }

    // Defer HUD DOM updates to a ~6.5Hz throttle so rapid AoE kills never thrash browser layout
    this.hudDirty = true;
  }

  spawnWorldPopup(worldPos, text, color) {
    const v = worldPos.clone();
    v.y += 1.8;
    v.project(this.camera);
    if (v.z > 1) return;
    const x = (v.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-v.y * 0.5 + 0.5) * window.innerHeight;
    this.ui.spawnFloatingText(x, y, text, color);
  }

  checkWaveCompletion() {
    if (!this.waveManager.active) return;
    if (!this.waveManager.isSpawningDone()) return;
    if (this.enemies.length > 0) return;

    // Wave cleared!
    this.waveManager.active = false;
    this.sound.setWaveActive(false);
    const waveBonus = 30 + this.waveManager.waveNumber * 12;
    // Interest is paid on savings before the wave bonus lands (wave is already inactive, so use its own cap)
    const interestCfg = GAME_CONFIG.interest;
    const interest = Math.min(
      interestCfg.capBase + interestCfg.capPerWave * this.waveManager.waveNumber,
      Math.floor(this.gold * interestCfg.rate)
    );
    this.gold += waveBonus + interest;
    if (interest > 0) {
      this.sound.playInterest();
      this.ui.popInterest(interest);
    }
    this.score += 100 * this.waveManager.waveNumber;
    this.saveBestRecord();

    if (
      this.waveManager.waveNumber === GAME_CONFIG.maxStandardWaves &&
      !this.victoryShown
    ) {
      this.victoryShown = true;
      this.ui.showVictory({
        score: this.score,
        health: this.health,
        towersBuilt: this.towers.length
      });
    } else {
      this.ui.showBanner(
        `WAVE ${this.waveManager.waveNumber} CLEARED!`,
        `Workshop Bonus: +${waveBonus}` + (interest > 0 ? ` · 🏦 Bank Interest: +${interest}` : ' Candy Gold')
      );
      const everyN = GAME_CONFIG.powerups?.everyNRounds ?? 3;
      if (this.waveManager.waveNumber > 0 && this.waveManager.waveNumber % everyN === 0) {
        this.triggerPowerupDraft(this.waveManager.waveNumber);
      }
    }

    this.ui.updateWaveIntel(this.waveManager.getNextWavePreview());
    this.refreshHUD();
  }

  enterEndlessMode() {
    this.waveManager.endlessMode = true;
    this.ui.updateWaveIntel(this.waveManager.getNextWavePreview());
    this.refreshHUD();
    this.ui.showBanner(
      'ENDLESS WINTER SIEGE',
      'How many waves can Santa\'s Workshop survive?'
    );
  }

  async triggerGameOver() {
    this.gameOver = true;
    this.sleighTargeting = false;
    this.hideRangeRing();
    this.sound.updateEngine(0);
    this.sound.setWaveActive(false);
    this.waveManager.active = false;
    this.saveBestRecord();
    const bestWave = Number(localStorage.getItem('sw_best_wave') || this.waveManager.waveNumber);
    const wave = this.waveManager.waveNumber;
    const score = this.score;

    // Refresh Top 10 before deciding if player qualifies for Arcade Initials
    const entries = await this.leaderboard.fetchTop10();
    const qualifies = this.leaderboard.qualifiesForTop10(wave, score);

    this.ui.showGameOver({
      wave,
      score,
      bestWave,
      qualifies,
      entries,
      leaderboardError: this.leaderboard.error
    });
  }

  async openLeaderboardModal() {
    this.ui.openLeaderboardModal(this.leaderboard.entries, 'Loading scores...');
    const entries = await this.leaderboard.fetchTop10();
    this.ui.renderLeaderboard(entries, this.leaderboard.error);
  }

  async submitHighScore(initials) {
    const result = await this.leaderboard.submitScore({
      initials,
      wave: this.waveManager.waveNumber,
      score: this.score,
      mapName: ACTIVE_MAP.name,
      patch: PATCH_INFO.version
    });
    this.ui.renderLeaderboard(result.entries, null, result.id);
    return result;
  }

  saveBestRecord() {
    const prevWave = Number(localStorage.getItem('sw_best_wave') || 0);
    const prevScore = Number(localStorage.getItem('sw_best_score') || 0);
    if (this.waveManager.waveNumber > prevWave) {
      localStorage.setItem('sw_best_wave', String(this.waveManager.waveNumber));
    }
    if (this.score > prevScore) {
      localStorage.setItem('sw_best_score', String(this.score));
    }
  }

  restartGame() {
    this.towers.forEach((t) => t.destroy());
    this.nutcrawler.cancel();
    this.globes.reset();
    this.lake.reset();
    this.effects.clear();

    this.towers = [];
    this.enemies = [];
    this.padOccupied.clear();
    this.padMeshes.forEach((p) => {
      p.userData.ringMat.color.setHex(0x38bdf8);
      p.userData.ringMat.emissiveIntensity = 0.55;
    });

    this.waveManager.reset();
    this.sound.setWaveActive(false);
    this.health = GAME_CONFIG.startingHealth;
    this.gold = GAME_CONFIG.startingGold;
    this.score = 0;
    this.gameOver = false;
    this.victoryShown = false;
    this.paused = false;
    this.gameSpeed = 1;
    this.sleighLevel = 0;
    this.sleighCooldown = 0;
    this.sleighTargeting = false;
    this.nutLevel = 0;
    this.nutCooldown = 0;
    this.selectedBuildId = null;
    this.pendingAccessories = [];
    this.equippingAccessoryId = null;
    this.powerupModalOpen = false;
    this.ui.hidePowerupDraft();
    this.clearInspection();

    this.ui.setSpeedButton(1);
    this.ui.setPauseButton(false);
    this.ui.updateWaveIntel(this.waveManager.getNextWavePreview());
    this.refreshHUD();
  }

  toggleSpeed() {
    this.gameSpeed = this.gameSpeed === 1 ? 2 : this.gameSpeed === 2 ? 3 : 1;
    this.ui.setSpeedButton(this.gameSpeed);
  }

  togglePause() {
    this.paused = !this.paused;
    this.ui.setPauseButton(this.paused);
  }

  resetCamera() {
    this.camera.position.copy(this.defaultCamPos);
    this.controls.target.copy(this.defaultCamTarget);
    this.controls.update();
  }

  toggleSfx() {
    this.sound.init();
    this.sound.toggleSfx();
    this.refreshAudioButtons();
  }

  toggleMusic() {
    this.sound.init();
    this.sound.toggleMusic();
    this.refreshAudioButtons();
  }

  refreshAudioButtons() {
    this.ui.setAudioButtons({ music: !this.sound.musicMuted, sfx: !this.sound.muted });
  }

  applyQualityMode(isLow, persist = true) {
    this.lowQuality = !!isLow;
    this.perfDegraded = this.lowQuality;
    if (persist) {
      localStorage.setItem('sw_quality', this.lowQuality ? 'low' : 'high');
    }
    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, this.lowQuality ? 0.65 : 1.25)
    );
    this.renderer.shadowMap.enabled = !this.lowQuality;
    this.renderer.shadowMap.autoUpdate = !this.lowQuality;
    if (!this.lowQuality) {
      this.renderer.shadowMap.needsUpdate = true;
    }
    this.world.setLowQuality(this.lowQuality);
    if (setFastModels(this.lowQuality)) this.towers.forEach((t) => t.refreshDetail());
    this.effects.setLowQuality(this.lowQuality);
    this.ui.setQualityButton(this.lowQuality);
  }

  toggleQualityMode() {
    this.applyQualityMode(!this.lowQuality, true);
  }

  refreshHUD() {
    this.ui.updateHUD({
      health: this.health,
      maxHealth: GAME_CONFIG.startingHealth,
      gold: this.gold,
      wave: this.waveManager.waveNumber,
      endlessMode: this.waveManager.endlessMode,
      score: this.score,
      waveActive: this.waveManager.active,
      selectedBuildId: this.selectedBuildId,
      sleighCooldown: this.sleighCooldown,
      sleighTargeting: this.sleighTargeting,
      sleighLevel: this.sleighLevel,
      interest: this.getBankInterest(),
      nut: this.getNutHudState(),
      globe: this.getGlobeHudState(),
      pendingAccessories: this.pendingAccessories,
      equippingAccessoryId: this.equippingAccessoryId
    });
    if (this.inspectedTower) {
      this.ui.showInspector(this.inspectedTower, this.gold, this.pendingAccessories);
    }
  }

  getNutHudState() {
    return {
      level: this.nutLevel,
      cooldown: this.nutCooldown,
      active: this.nutcrawler.active,
      unlocked: this.nutUnlocked,
      inCombat: this.inCombat
    };
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const frameDt = this.clock.getDelta();
    if (!this.perfDegraded && this.started && !this.paused && !document.hidden) {
      if (frameDt > 0.038) { // < ~26 FPS
        this.perfLowFrames++;
        if (this.perfLowFrames >= 15) {
          this.applyQualityMode(true, false);
        }
      } else if (this.perfLowFrames > 0) {
        this.perfLowFrames = Math.max(0, this.perfLowFrames - 2);
      }
    }
    const rawDt = Math.min(frameDt, 0.05);
    // Remove previous frame's camera shake before OrbitControls updates, then re-apply decaying shake
    if (this.shakeOffset.lengthSq() > 0) {
      this.camera.position.sub(this.shakeOffset);
      this.shakeOffset.set(0, 0, 0);
    }
    this.controls.update();
    if (this.shakeIntensity > 0.005) {
      this.shakeOffset.set(
        (Math.random() - 0.5) * 2 * this.shakeIntensity,
        (Math.random() - 0.5) * 1.4 * this.shakeIntensity,
        (Math.random() - 0.5) * 2 * this.shakeIntensity
      );
      this.camera.position.add(this.shakeOffset);
      this.shakeIntensity = Math.max(0, this.shakeIntensity - rawDt * 2.2);
    } else {
      this.shakeIntensity = 0;
    }

    const simDt = this.started && !this.paused && !this.gameOver ? rawDt * this.gameSpeed : 0;
    this.elapsedTime += rawDt;

    // Ambient winter world always animates softly (snow, aurora, smoke)
    this.world.update(rawDt, this.elapsedTime);

    // Run live attract-mode battle on the title screen before Play is clicked
    if (!this.started && this.attractActive && !this.paused) {
      this.updateAttractMode(rawDt);
    }

    if (simDt > 0) {
      // Tick Sleigh Strike cooldown & Overclock decay only while a wave is actively in progress (pauses between waves)
      const inCombat = this.inCombat;
      if (this.nutCooldown > 0 && inCombat && !this.nutcrawler.active) {
        const prevSec = Math.ceil(this.nutCooldown);
        this.nutCooldown = Math.max(0, this.nutCooldown - simDt);
        if (Math.ceil(this.nutCooldown) !== prevSec) this.ui.updateNutButton(this.getNutHudState());
      }
      if (this.sleighCooldown > 0 && inCombat) {
        const prevSec = Math.ceil(this.sleighCooldown);
        this.sleighCooldown = Math.max(0, this.sleighCooldown - simDt);
        if (Math.ceil(this.sleighCooldown) !== prevSec) {
          this.ui.updateSleighButton(this.sleighCooldown, this.sleighTargeting, this.sleighLevel);
        }
      }

      // Spawn enemies from active wave
      this.waveManager.update(simDt, (enemyType, mults) => {
        const enemy = new Enemy(enemyType, mults);
        this.enemies.push(enemy);
      });

      // Pre-collect speed-aura enemies once per frame (O(N) instead of O(N²) across all enemies)
      const auraEnemies = [];
      for (let i = 0; i < this.enemies.length; i++) {
        const e = this.enemies[i];
        if (!e.dead && e.config.auraSpeedBoost) auraEnemies.push(e);
      }

      // Update enemies
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const enemy = this.enemies[i];
        const wasDead = enemy.dead;
        enemy.update(simDt, this.elapsedTime, auraEnemies);

        if (!wasDead && enemy.dead) {
          this.onEnemyKilled(enemy);
          this.enemies.splice(i, 1);
          continue;
        }
        if (enemy.dead) {
          this.enemies.splice(i, 1);
          continue;
        }

        if (enemy.reachedEnd) {
          this.health = Math.max(0, this.health - enemy.workshopDamage);
          this.sound.playWorkshopHit();
          this.spawnWorldPopup(
            enemy.position,
            `-${enemy.workshopDamage} 🏠`,
            '#f87171'
          );
          this.enemies.splice(i, 1);
          this.refreshHUD();

          if (this.health <= 0) {
            this.triggerGameOver();
            break;
          }
        }
      }

      this.nutcrawler.update(simDt, this.elapsedTime, this.enemies);
      this.globes.update(simDt, this.enemies, this.elapsedTime);
      this.lake.update(simDt, this.enemies);

      // Update towers (pass inCombat so Overclock decays gradually during waves and pauses between waves)
      for (const tower of this.towers) {
        tower.update(simDt, this.elapsedTime, this.enemies, {
          onTowerFire: (t, target, all) => this.onTowerFire(t, target, all)
        }, inCombat);
      }

      // Smoothly refresh inspected tower's live Overclock decay bar (~4x/sec during combat)
      if (this.inspectedTower && inCombat && this.inspectedTower.overclockLevel >= 0) {
        this.inspectorRefreshAccum += rawDt;
        if (this.inspectorRefreshAccum >= 0.25) {
          this.inspectorRefreshAccum = 0;
          this.ui.showInspector(this.inspectedTower, this.gold, this.pendingAccessories);
        }
      }

      // Update projectiles, lightning, particles
      this.effects.update(simDt);

      // Flush throttled HUD updates (prevents DOM layout thrashing during rapid AoE kills)
      if (this.hudDirty) {
        this.hudFlushAccum += rawDt;
        if (this.hudFlushAccum >= 0.15) {
          this.hudFlushAccum = 0;
          this.hudDirty = false;
          this.refreshHUD();
        }
      }

      // Check wave clear
      this.checkWaveCompletion();
    }

    // Motor noise follows the Nutcrawler (and cuts out while paused)
    this.sound.updateEngine(simDt > 0 ? this.nutcrawler.speedNorm : 0, this.nutcrawler.active && !this.nutcrawler.grounded);

    this.renderer.render(this.scene, this.camera);
  }
}
