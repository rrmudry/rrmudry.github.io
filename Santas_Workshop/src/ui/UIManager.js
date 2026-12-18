import { TOWER_TYPES, TOWER_ORDER, ENEMY_TYPES, TOWER_POWERUPS, GAME_CONFIG, ACTIVE_MAP, PATCH_INFO, DAILY_MAPS, ACTIVE_MAP_KEY, TODAY_MAP_KEY } from '../game/Config.js';
import { getOverclockSpectrumHue } from '../entities/Tower.js';
import { validateInitials } from '../game/Leaderboard.js';

export class UIManager {
  constructor(callbacks) {
    this.callbacks = callbacks;

    this.elTopHud = document.getElementById('top-hud');
    this.elBuildDock = document.getElementById('build-dock');
    this.elWaveIntel = document.getElementById('wave-intel');
    this.elWaveIntelList = document.getElementById('wave-intel-list');
    this.elInspector = document.getElementById('inspector-panel');
    this.elFloating = document.getElementById('floating-layer');

    this.elHealth = document.getElementById('hud-health');
    this.elGold = document.getElementById('hud-gold');
    this.elWaveLabel = document.getElementById('hud-wave-label');
    this.elWave = document.getElementById('hud-wave');
    this.elScore = document.getElementById('hud-score');

    this.btnNextWave = document.getElementById('btn-next-wave');
    this.elBtnWaveText = document.getElementById('btn-wave-text');
    this.btnSleigh = document.getElementById('btn-sleigh-strike');
    this.elSleighText = document.getElementById('sleigh-text');
    this.btnSleighUp = document.getElementById('btn-sleigh-upgrade');
    this.elSleighUpText = document.getElementById('sleigh-up-text');
    this.btnGlobe = document.getElementById('btn-snow-globe');
    this.elGlobeText = document.getElementById('globe-text');
    this.btnNut = document.getElementById('btn-nutcrawler');
    this.elNutText = document.getElementById('nut-text');
    this.btnNutUp = document.getElementById('btn-nut-upgrade');
    this.elNutUpText = document.getElementById('nut-up-text');
    this.elInterest = document.getElementById('hud-interest');
    this.elGoldPill = document.querySelector('.stat-gold');
    this.btnPendingPowerup = document.getElementById('btn-pending-powerup');
    this.elPendingPowerupText = document.getElementById('pending-powerup-text');
    this.btnSpeed = document.getElementById('btn-speed');
    this.btnPause = document.getElementById('btn-pause');
    this.btnCamera = document.getElementById('btn-camera');
    this.btnQuality = document.getElementById('btn-quality');
    this.btnMute = document.getElementById('btn-mute');
    this.btnLeaderboardHud = document.getElementById('btn-leaderboard-hud');
    this.btnLeaderboardStart = document.getElementById('btn-leaderboard-start');
    this.elLeaderboardOverlay = document.getElementById('leaderboard-overlay');
    this.elLbStatus = document.getElementById('lb-status');
    this.elLbTableWrap = document.getElementById('lb-table-wrap');
    this.elGoLbWrap = document.getElementById('go-leaderboard-wrap');
    this.elArcadeEntryBox = document.getElementById('arcade-entry-box');
    this.elArcadeEntryError = document.getElementById('arcade-entry-error');
    this.btnSubmitInitials = document.getElementById('btn-submit-initials');
    this.arcadeInputs = [
      document.getElementById('arcade-char-0'),
      document.getElementById('arcade-char-1'),
      document.getElementById('arcade-char-2')
    ];
    this.scoreSubmittedForRun = false;

    this.elBanner = document.getElementById('banner-toast');
    this.elBannerTitle = document.getElementById('banner-title');
    this.elBannerSub = document.getElementById('banner-sub');
    this.bannerTimer = null;

    this.elDockHint = document.getElementById('dock-hint');
    this.elTowerCards = document.getElementById('tower-cards');

    // Inspector elements
    this.elInspStars = document.getElementById('insp-tier-stars');
    this.elInspName = document.getElementById('insp-name');
    this.elInspRole = document.getElementById('insp-role');
    this.elInspDmg = document.getElementById('insp-dmg');
    this.elInspRange = document.getElementById('insp-range');
    this.elInspRate = document.getElementById('insp-rate');
    this.elInspSpecial = document.getElementById('insp-special');
    this.elInspKills = document.getElementById('insp-kills');
    this.elInspUpgradeBox = document.getElementById('insp-upgrade-box');
    this.elInspMaxedBox = document.getElementById('insp-maxed-box');
    this.elInspAccCount = document.getElementById('insp-acc-count');
    this.elInspAccList = document.getElementById('insp-acc-list');
    this.btnEquipInspected = document.getElementById('btn-equip-inspected');
    this.elInspOcMeter = document.getElementById('insp-overclock-meter');
    this.elOcMeterLabel = document.getElementById('oc-meter-label');
    this.elOcMeterStatus = document.getElementById('oc-meter-status');
    this.elOcBarFill = document.getElementById('oc-bar-fill');
    this.elInspNextName = document.getElementById('insp-next-name');
    this.elInspNextDesc = document.getElementById('insp-next-desc');
    this.elInspUpgradeCost = document.getElementById('insp-upgrade-cost');
    this.elInspSellVal = document.getElementById('insp-sell-val');
    this.btnUpgrade = document.getElementById('btn-upgrade');
    this.btnSell = document.getElementById('btn-sell');
    this.btnCloseInsp = document.getElementById('btn-close-insp');

    // Modals
    this.elStartOverlay = document.getElementById('start-overlay');
    this.elPowerupOverlay = document.getElementById('powerup-overlay');
    this.elPowerupBadge = document.getElementById('powerup-draft-badge');
    this.elPowerupGrid = document.getElementById('powerup-choices-grid');
    this.elVictoryOverlay = document.getElementById('victory-overlay');
    this.elGameOverOverlay = document.getElementById('gameover-overlay');
    this.elBestRecord = document.getElementById('best-record');

    this.cardElements = {};
    this.buildTowerCards();
    this.renderStartMeta();
    this.bindEvents();
    this.loadBestRecord();
  }

  renderStartMeta() {
    const mapBadge = document.getElementById('start-map-badge');
    const patchBadge = document.getElementById('start-patch-badge');
    const sub = document.getElementById('start-map-subtitle');
    const patchBox = document.getElementById('patch-notes-box');

    if (mapBadge) mapBadge.textContent = ACTIVE_MAP_KEY === TODAY_MAP_KEY ? "🗺️ TODAY'S MAP" : '🗺️ YOUR MAP PICK';
    this.renderMapPicker();
    if (patchBadge) patchBadge.textContent = `✨ ${PATCH_INFO.version} ${PATCH_INFO.dateLabel.toUpperCase()}`;
    if (sub) sub.textContent = `📍 ${ACTIVE_MAP.name} — ${ACTIVE_MAP.subtitle}`;
    if (patchBox) {
      patchBox.innerHTML = `
        <div class="patch-notes-title">🌙 Tonight's Midnight Update (${PATCH_INFO.version}): ${PATCH_INFO.title}</div>
        <ul class="patch-notes-list">
          ${PATCH_INFO.highlights.map((h) => `<li>${h}</li>`).join('')}
        </ul>
      `;
    }
  }

  /** Leave the start screen and begin a run on the loaded map */
  startFromMenu() {
    document.getElementById('map-gallery-overlay')?.classList.add('hidden');
    this.elStartOverlay.classList.add('hidden');
    this.elTopHud.classList.remove('hidden');
    this.elBuildDock.classList.remove('hidden');
    document.getElementById('call-ins')?.classList.remove('hidden');
    this.elWaveIntel.classList.remove('hidden');
    this.callbacks.onStartGame();
  }

  /** Map choice on the start screen: a gallery of map posters (Frozen Lake featured).
   *  The world is built for one map when the page loads, so picking another reloads onto it (?map=key). */
  renderMapPicker() {
    const overlay = document.getElementById('map-gallery-overlay');
    const grid = document.getElementById('map-gallery-grid');
    if (!overlay || !grid) return;

    // Clicking a map starts the game on it (another map: reload onto it, then start)
    const play = (key) => {
      if (key === ACTIVE_MAP_KEY) {
        this.startFromMenu();
        return;
      }
      grid.querySelectorAll('.map-card').forEach((c) => c.classList.toggle('loading', c.dataset.key === key));
      const url = new URL(window.location.href);
      if (key === TODAY_MAP_KEY) url.searchParams.delete('map');
      else url.searchParams.set('map', key);
      url.searchParams.set('play', '1');
      window.location.replace(url.toString());
    };

    // Gallery cards (featured map first, as the big hero card)
    const hex = (n) => '#' + n.toString(16).padStart(6, '0');
    const entries = Object.entries(DAILY_MAPS).sort(([, a], [, b]) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
    grid.innerHTML = '';
    for (const [key, map] of entries) {
      const card = document.createElement('button');
      card.type = 'button';
      card.dataset.key = key;
      card.className = 'map-card' + (map.isNew ? ' featured' : '') + (key === ACTIVE_MAP_KEY ? ' active' : '');
      card.style.setProperty('--glow1', hex(map.theme.aurora1));
      card.style.setProperty('--glow2', hex(map.theme.aurora2));
      card.style.backgroundImage = `url(./maps/${key}.jpg)`;
      const tags = [
        map.isNew ? '<span class="map-tag tag-new">✨ NEW!</span>' : '',
        key === TODAY_MAP_KEY ? '<span class="map-tag tag-today">⭐ Today</span>' : '',
        key === ACTIVE_MAP_KEY ? '<span class="map-tag tag-playing">▶ Playing</span>' : ''
      ].join('');
      card.innerHTML = `
        <div class="map-card-tags">${tags}</div>
        <div class="map-card-text">
          <div class="map-card-name">${map.name}</div>
          <div class="map-card-sub">${map.subtitle}</div>
          <div class="map-card-pitch">${map.pitch || ''}</div>
          <div class="map-card-cta">${map.isNew ? 'Play it now ▸' : 'Play ▸'}</div>
        </div>`;
      card.addEventListener('click', () => play(key));
      grid.appendChild(card);
    }

    document.getElementById('btn-close-map-gallery')?.addEventListener('click', () => overlay.classList.add('hidden'));
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.classList.add('hidden');
    });
  }

  buildTowerCards() {
    this.elTowerCards.innerHTML = '';
    for (const id of TOWER_ORDER) {
      const cfg = TOWER_TYPES[id];
      const card = document.createElement('button');
      card.className = 'tower-card';
      card.type = 'button';
      card.dataset.towerId = id;
      card.innerHTML = `
        <span class="card-hotkey">${cfg.hotkey}</span>
        <span class="card-icon">${cfg.icon}</span>
        <span class="card-name">${cfg.tiers[0].name}</span>
        <span class="card-role">${cfg.role}</span>
        <span class="card-cost">🍬 ${cfg.baseCost}</span>
      `;
      card.addEventListener('click', () => this.callbacks.onSelectBuildTower(id));
      this.elTowerCards.appendChild(card);
      this.cardElements[id] = card;
    }
  }

  bindEvents() {
    // Every player picks a map first: "Defend the Workshop" opens the map gallery
    document.getElementById('btn-play').addEventListener('click', () => {
      document.getElementById('map-gallery-overlay')?.classList.remove('hidden');
    });
    // Came back from picking a different map: start right away
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.get('play') === '1') {
        url.searchParams.delete('play');
        window.history.replaceState(null, '', url.toString());
        setTimeout(() => this.startFromMenu(), 0);
      }
    } catch {
      // ignore
    }

    document.getElementById('btn-endless').addEventListener('click', () => {
      this.elVictoryOverlay.classList.add('hidden');
      this.callbacks.onContinueEndless();
    });

    document.getElementById('btn-restart-vic').addEventListener('click', () => {
      this.elVictoryOverlay.classList.add('hidden');
      this.callbacks.onRestart();
    });

    document.getElementById('btn-restart').addEventListener('click', () => {
      this.elGameOverOverlay.classList.add('hidden');
      this.callbacks.onRestart();
    });

    this.btnNextWave.addEventListener('click', () => this.callbacks.onStartWave());
    this.btnSleigh?.addEventListener('click', () => this.callbacks.onToggleSleighStrike());
    this.btnGlobe?.addEventListener('click', () => this.callbacks.onToggleSnowGlobe());
    this.btnSleighUp?.addEventListener('click', () => this.callbacks.onUpgradeSleigh?.());
    this.btnNut?.addEventListener('click', () => this.callbacks.onLaunchNutcrawler?.());
    this.btnNutUp?.addEventListener('click', () => this.callbacks.onUpgradeNutcrawler?.());
    this.btnPendingPowerup?.addEventListener('click', () => this.callbacks.onToggleEquipPending?.());
    this.btnEquipInspected?.addEventListener('click', () => this.callbacks.onEquipToInspected?.());

    // Start screen Patch Notes & How to Play popup modals
    const patchOv = document.getElementById('patch-notes-overlay');
    const helpOv = document.getElementById('how-to-play-overlay');
    document.getElementById('btn-patch-notes')?.addEventListener('click', () => patchOv?.classList.remove('hidden'));
    document.getElementById('btn-close-patch-notes')?.addEventListener('click', () => patchOv?.classList.add('hidden'));
    patchOv?.addEventListener('click', (e) => { if (e.target === patchOv) patchOv.classList.add('hidden'); });

    document.getElementById('btn-how-to-play')?.addEventListener('click', () => helpOv?.classList.remove('hidden'));
    document.getElementById('btn-close-how-to-play')?.addEventListener('click', () => helpOv?.classList.add('hidden'));
    helpOv?.addEventListener('click', (e) => { if (e.target === helpOv) helpOv.classList.add('hidden'); });
    this.btnSpeed.addEventListener('click', () => this.callbacks.onToggleSpeed());
    this.btnPause.addEventListener('click', () => this.callbacks.onTogglePause());
    this.btnCamera.addEventListener('click', () => this.callbacks.onResetCamera());
    this.btnQuality?.addEventListener('click', () => this.callbacks.onToggleQuality?.());
    this.btnMute.addEventListener('click', () => this.callbacks.onToggleSfx());
    document.getElementById('btn-sfx-start')?.addEventListener('click', () => this.callbacks.onToggleSfx());
    document.getElementById('btn-music')?.addEventListener('click', () => this.callbacks.onToggleMusic());
    document.getElementById('btn-music-start')?.addEventListener('click', () => this.callbacks.onToggleMusic());
    this.btnLeaderboardStart?.addEventListener('click', () => this.callbacks.onOpenLeaderboard());
    this.btnLeaderboardHud?.addEventListener('click', () => this.callbacks.onOpenLeaderboard());
    document.getElementById('btn-close-leaderboard')?.addEventListener('click', () => {
      this.elLeaderboardOverlay?.classList.add('hidden');
    });

    this.bindArcadeInitials();

    this.btnCloseInsp.addEventListener('click', () => this.callbacks.onCloseInspector());
    this.btnUpgrade.addEventListener('click', () => this.callbacks.onUpgradeTower());
    this.btnSell.addEventListener('click', () => this.callbacks.onSellTower());

    const btnToggleDock = document.getElementById('btn-toggle-dock');
    if (btnToggleDock) {
      btnToggleDock.addEventListener('click', () => {
        const collapsed = this.elBuildDock.classList.toggle('dock-collapsed');
        btnToggleDock.textContent = collapsed ? '▴ Defenses' : '▾';
      });
    }

    document.querySelectorAll('.target-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.callbacks.onChangeTargetMode(btn.dataset.target);
      });
    });
  }

  bindArcadeInitials() {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const stepChar = (idx, dir) => {
      const inp = this.arcadeInputs[idx];
      if (!inp) return;
      const cur = alphabet.indexOf((inp.value || 'A').toUpperCase());
      const next = (cur < 0 ? 0 : cur + dir + 26) % 26;
      inp.value = alphabet[next];
      this.elArcadeEntryError?.classList.add('hidden');
    };

    document.querySelectorAll('.slot-up').forEach((btn) => {
      btn.addEventListener('click', () => stepChar(Number(btn.dataset.slot), 1));
    });
    document.querySelectorAll('.slot-down').forEach((btn) => {
      btn.addEventListener('click', () => stepChar(Number(btn.dataset.slot), -1));
    });

    this.arcadeInputs.forEach((inp, idx) => {
      if (!inp) return;
      inp.addEventListener('focus', () => inp.select());
      inp.addEventListener('input', () => {
        const cleaned = inp.value.toUpperCase().replace(/[^A-Z]/g, '');
        inp.value = cleaned ? cleaned.slice(-1) : 'A';
        this.elArcadeEntryError?.classList.add('hidden');
        if (cleaned && idx < 2) {
          this.arcadeInputs[idx + 1]?.focus();
        }
      });
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          stepChar(idx, 1);
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          stepChar(idx, -1);
        } else if (e.key === 'Backspace' && idx > 0) {
          e.preventDefault();
          this.arcadeInputs[idx - 1]?.focus();
        } else if (e.key === 'Enter') {
          e.preventDefault();
          this.handleSubmitInitials();
        }
      });
    });

    this.btnSubmitInitials?.addEventListener('click', () => this.handleSubmitInitials());
  }

  async handleSubmitInitials() {
    if (this.scoreSubmittedForRun) return;
    const raw = this.arcadeInputs.map((i) => (i?.value || 'A').toUpperCase()).join('');
    const check = validateInitials(raw);
    if (!check.ok) {
      if (this.elArcadeEntryError) {
        this.elArcadeEntryError.textContent = `🚫 ${check.reason}`;
        this.elArcadeEntryError.classList.remove('hidden');
      }
      return;
    }

    if (this.btnSubmitInitials) {
      this.btnSubmitInitials.disabled = true;
      this.btnSubmitInitials.textContent = 'Saving...';
    }
    try {
      await this.callbacks.onSubmitHighScore(check.code);
      this.scoreSubmittedForRun = true;
      this.elArcadeEntryBox?.classList.add('hidden');
    } catch (err) {
      if (this.elArcadeEntryError) {
        this.elArcadeEntryError.textContent = `🚫 ${err?.message || 'Could not save score.'}`;
        this.elArcadeEntryError.classList.remove('hidden');
      }
      if (this.btnSubmitInitials) {
        this.btnSubmitInitials.disabled = false;
        this.btnSubmitInitials.textContent = '💾 Save to Hall of Fame';
      }
    }
  }

  loadBestRecord() {
    const bestWave = Number(localStorage.getItem('sw_best_wave') || 0);
    const bestScore = Number(localStorage.getItem('sw_best_score') || 0);
    if (bestWave > 0) {
      this.elBestRecord.textContent = `🏆 Personal Best: Wave ${bestWave} · ${bestScore.toLocaleString()} pts`;
      this.elBestRecord.classList.remove('hidden');
    }
  }

  updateHUD({ health, maxHealth, gold, wave, endlessMode, score, waveActive, selectedBuildId, sleighCooldown = 0, sleighTargeting = false, sleighLevel = 0, interest = null, nut = null, globe = null, pendingAccessories = [], equippingAccessoryId = null }) {
    this.elHealth.textContent = `${health} / ${maxHealth}`;
    this.elGold.textContent = gold.toLocaleString();
    this.elScore.textContent = score.toLocaleString();
    if (this.elInterest && interest) {
      this.elInterest.textContent = interest.capped ? `🏦 +${interest.amount} MAX` : `🏦 +${interest.amount}`;
      this.elGoldPill.title = `Candy Bank: saved gold earns ${Math.round(GAME_CONFIG.interest.rate * 100)}% interest when the wave is cleared (max +${interest.cap} this wave)`;
    }
    if (globe) this.updateGlobeButton(globe, gold);
    if (nut) {
      this.updateNutButton(nut);
      this.updateNutUpgradeButton(nut, gold);
    }

    if (endlessMode) {
      this.elWaveLabel.textContent = 'ENDLESS';
      this.elWave.textContent = `Wave ${wave}`;
    } else {
      this.elWaveLabel.textContent = 'WAVE';
      this.elWave.textContent = `${wave} / ${GAME_CONFIG.maxStandardWaves}`;
    }

    this.btnNextWave.disabled = waveActive;
    this.elBtnWaveText.textContent = waveActive
      ? `Wave ${wave} In Progress`
      : `Start Wave ${wave + 1}`;

    this.updateSleighButton(sleighCooldown, sleighTargeting, sleighLevel);
    this.updateSleighUpgradeButton(sleighLevel, gold);

    // Pending Power-Up Accessory HUD pill
    if (this.btnPendingPowerup && this.elPendingPowerupText) {
      if (pendingAccessories.length > 0) {
        const activeId = equippingAccessoryId || pendingAccessories[0];
        const pu = TOWER_POWERUPS[activeId];
        this.btnPendingPowerup.classList.remove('hidden');
        this.btnPendingPowerup.classList.toggle('active-toggle', !!equippingAccessoryId);
        const countBadge = pendingAccessories.length > 1 ? ` (${pendingAccessories.length})` : '';
        this.elPendingPowerupText.textContent = equippingAccessoryId
          ? `Click Tower: ${pu.icon}${countBadge}`
          : `Equip ${pu.icon} ${pu.name.split(' ')[0]}${countBadge}`;
      } else {
        this.btnPendingPowerup.classList.add('hidden');
        this.btnPendingPowerup.classList.remove('active-toggle');
      }
    }

    // Update tower card affordability & selection
    for (const id of TOWER_ORDER) {
      const card = this.cardElements[id];
      const cost = TOWER_TYPES[id].baseCost;
      card.classList.toggle('cant-afford', gold < cost);
      card.classList.toggle('selected', selectedBuildId === id);
    }

    if (equippingAccessoryId && TOWER_POWERUPS[equippingAccessoryId]) {
      const pu = TOWER_POWERUPS[equippingAccessoryId];
      this.elDockHint.textContent = `${pu.icon} EQUIPPING ${pu.name.toUpperCase()} (${pu.summary}) — Click any placed tower to bolt it on! (Esc to stash)`;
    } else if (globe?.placing) {
      this.elDockHint.textContent = `🔮 SNOW GLOBE (🍬 ${globe.cost}) — Click the road to drop it. The next enemy to walk into it gets trapped, and counts as 🧊 frozen for Hot Cocoa! (Right-click or Esc to cancel)`;
    } else if (sleighTargeting) {
      this.elDockHint.textContent = '🛷 SLEIGH STRIKE READY — Click anywhere on the battlefield to drop explosive presents! (Right-click or Esc to cancel)';
    } else if (selectedBuildId) {
      const cfg = TOWER_TYPES[selectedBuildId];
      this.elDockHint.textContent = `Placing ${cfg.tiers[0].name} (🍬 ${cfg.baseCost}) — Click a glowing snow pad · Right-click or Esc to cancel`;
    } else {
      this.elDockHint.textContent = 'Select a festive defense (1–6) · ☕ Cocoa melts 🧊 frozen foes · Power-Up Relic every 3rd wave · Click towers to upgrade/boost Overclock';
    }
  }

  updateGlobeButton({ count, max, cost, placing }, gold) {
    if (!this.btnGlobe) return;
    const full = count >= max;
    this.btnGlobe.disabled = !placing && (full || gold < cost);
    this.btnGlobe.classList.toggle('active-toggle', placing);
    this.elGlobeText.textContent = placing ? 'Click Road!' : full ? `Globes ${count}/${max}` : `Globe (G) · ${cost}g`;
    this.btnGlobe.title = `Snow Globe Snare (G), ${cost}g: drop it on the road. It traps ${GAME_CONFIG.snowGlobe.charges} walking enemies, one at a time, for ${GAME_CONFIG.snowGlobe.holdSec}s each. Trapped enemies count as frozen, so Hot Cocoa does extra damage. Up to ${max} on the road (${count} now). Flyers float over it.`;
  }

  updateNutButton({ level, cooldown, active, unlocked, inCombat }) {
    if (!this.btnNut) return;
    const cfg = GAME_CONFIG.nutcrawler;
    const tier = cfg.tiers[Math.min(level, cfg.tiers.length - 1)];
    this.btnNut.disabled = !unlocked || active || cooldown > 0 || !inCombat;
    this.btnNut.classList.toggle('active-toggle', active);
    this.elNutText.textContent = !unlocked
      ? `🔒 Wave ${cfg.unlockWave}`
      : active
      ? 'YEEHAW!'
      : cooldown > 0
      ? `${Math.ceil(cooldown)}s`
      : `Jeep Lv.${tier.level} (E)`;
    this.btnNut.title = unlocked
      ? `The Nutcrawler Lv.${tier.level} (E): ${tier.crew.map((w) => cfg.weapons[w].label).join(', ')}. Launch it during a wave!`
      : `The Nutcrawler elf war-jeep: the garage opens on Wave ${cfg.unlockWave}`;
  }

  updateNutUpgradeButton({ level, unlocked }, gold) {
    if (!this.btnNutUp) return;
    const next = GAME_CONFIG.nutcrawler.tiers[level + 1];
    this.btnNutUp.classList.toggle('hidden', !unlocked);
    this.btnNutUp.classList.toggle('maxed', !next);
    this.btnNutUp.disabled = !next || gold < next.cost;
    this.elNutUpText.textContent = next ? `Lv.${next.level} · ${next.cost}g` : 'MAX';
    this.btnNutUp.title = next
      ? `Upgrade to ${next.name} for ${next.cost}g: ${next.crew.length} gunners, ${next.cooldown}s cooldown`
      : 'The Nutcrawler is fully upgraded!';
  }

  /** Little gold pill bounce + rising label when the Candy Bank pays out */
  popInterest(amount) {
    if (!this.elGoldPill) return;
    const r = this.elGoldPill.getBoundingClientRect();
    this.spawnFloatingText(r.left + r.width / 2, r.bottom + 26, `🏦 +${amount} interest!`, '#86efac');
    this.elGoldPill.classList.remove('interest-pop');
    void this.elGoldPill.offsetWidth; // restart the animation
    this.elGoldPill.classList.add('interest-pop');
  }

  updateSleighButton(cooldown, targeting, level = 0) {
    if (!this.btnSleigh || !this.elSleighText) return;
    const tiers = GAME_CONFIG.sleighStrike.tiers;
    const tier = tiers[Math.min(level, tiers.length - 1)];
    if (cooldown > 0) {
      this.btnSleigh.disabled = true;
      this.btnSleigh.classList.remove('active-toggle');
      this.elSleighText.textContent = `${Math.ceil(cooldown)}s`;
    } else {
      this.btnSleigh.disabled = false;
      this.btnSleigh.classList.toggle('active-toggle', !!targeting);
      this.elSleighText.textContent = targeting ? 'Click Map!' : `Sleigh Lv.${tier.level} (Q)`;
    }
    this.btnSleigh.title = `${tier.name} (Lv.${tier.level}): ${tier.presents} presents · ${tier.baseDamage} base dmg · ${tier.stunDuration}s stun`;
  }

  updateSleighUpgradeButton(level = 0, gold = 0) {
    if (!this.btnSleighUp || !this.elSleighUpText) return;
    const tiers = GAME_CONFIG.sleighStrike.tiers;
    const next = tiers[level + 1];
    if (!next) {
      this.btnSleighUp.disabled = true;
      this.btnSleighUp.classList.add('maxed');
      this.elSleighUpText.textContent = 'Sleigh MAX';
      this.btnSleighUp.title = 'Santa\'s Hyper-Sleigh is maxed out (16 presents, 6 reindeer)!';
      return;
    }
    this.btnSleighUp.classList.remove('maxed');
    this.btnSleighUp.disabled = gold < next.cost;
    this.elSleighUpText.textContent = `Lv.${next.level} · ${next.cost}g`;
    this.btnSleighUp.title = `Upgrade to ${next.name} (Lv.${next.level}) for ${next.cost}g: ${next.presents} presents, ${next.reindeer} reindeer, ${next.baseDamage} base dmg, ${next.stunDuration}s stun, ${next.cooldown}s cooldown`;
  }

  updateWaveIntel(preview) {
    this.elWaveIntelList.innerHTML = '';
    for (const entry of preview.entries) {
      const chip = document.createElement('span');
      chip.className = 'intel-chip' + (entry.type === 'krampus' ? ' boss-chip' : '');
      chip.textContent = `${entry.icon} ${entry.count}× ${entry.name}${ENEMY_TYPES[entry.type].frozen ? ' 🧊' : ''}`;
      if (ENEMY_TYPES[entry.type].frozen) chip.title = 'Frozen foe: weak to Hot Cocoa ☕';
      this.elWaveIntelList.appendChild(chip);
    }
  }

  showInspector(tower, currentGold, pendingAccessories = []) {
    this.elInspector.classList.remove('hidden');
    const tier = tower.tierIndex + 1;
    const ocLevel = tower.overclockLevel || 0;
    const ocBadge = ocLevel > 0.05 ? ` ⚡+${ocLevel.toFixed(1)}` : '';
    this.elInspStars.textContent = '★'.repeat(tier) + '☆'.repeat(3 - tier) + ocBadge;
    this.elInspName.textContent = tower.stats.name;
    this.elInspRole.textContent = ocLevel > 0.05
      ? `${tower.config.role} · Overclock +${ocLevel.toFixed(1)}`
      : `${tower.config.role} · Tier ${tier}`;

    this.elInspDmg.textContent = tower.stats.damage;
    this.elInspRange.textContent = `${tower.stats.range.toFixed(1)}m`;
    this.elInspRate.textContent = `${tower.stats.fireRate.toFixed(2)}/s`;
    this.elInspSpecial.textContent = tower.stats.special;
    this.elInspKills.textContent = tower.kills;
    this.elInspSellVal.textContent = tower.sellValue;

    document.querySelectorAll('.target-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.target === tower.targetMode);
    });

    // Equipped Power-Up Accessories display (up to 3 slots)
    const maxAcc = GAME_CONFIG.powerups?.maxPerTower ?? 3;
    if (this.elInspAccCount) {
      this.elInspAccCount.textContent = `${tower.accessories.length} / ${maxAcc}`;
    }
    if (this.elInspAccList) {
      this.elInspAccList.innerHTML = '';
      for (let i = 0; i < maxAcc; i++) {
        const accId = tower.accessories[i];
        const chip = document.createElement('div');
        if (accId && TOWER_POWERUPS[accId]) {
          const pu = TOWER_POWERUPS[accId];
          chip.className = 'insp-acc-chip filled';
          chip.style.borderColor = pu.accent;
          chip.title = `${pu.name}: ${pu.summary}`;
          chip.innerHTML = `<span>${pu.icon}</span><span>${pu.name.split(' ')[0]}</span>`;
        } else {
          chip.className = 'insp-acc-chip empty';
          chip.textContent = 'Empty Slot';
        }
        this.elInspAccList.appendChild(chip);
      }
    }
    if (this.btnEquipInspected) {
      if (pendingAccessories.length > 0 && tower.canAddAccessory()) {
        const nextPu = TOWER_POWERUPS[pendingAccessories[0]];
        this.btnEquipInspected.textContent = `🎁 Equip ${nextPu.icon} ${nextPu.name} Here`;
        this.btnEquipInspected.classList.remove('hidden');
      } else {
        this.btnEquipInspected.classList.add('hidden');
      }
    }

    // Live Overclock Charge & Gradual Decay Meter (visible for Tier 3 towers)
    const maxOc = GAME_CONFIG.overclock.maxRank;
    if (this.elInspOcMeter) {
      if (tower.tierIndex === tower.config.tiers.length - 1 && ocLevel > 0.01) {
        this.elInspOcMeter.classList.remove('hidden');
        this.elOcMeterLabel.textContent = `⚡ Overclock: ${ocLevel.toFixed(1)} / ${maxOc.toFixed(1)}`;
        const pct = Math.min(100, (ocLevel / maxOc) * 100);
        const hueDeg = Math.round(getOverclockSpectrumHue(ocLevel, maxOc) * 360);
        const hueDeg2 = Math.min(295, hueDeg + 28);
        this.elOcBarFill.style.width = `${pct.toFixed(1)}%`;
        this.elOcBarFill.style.background = `linear-gradient(90deg, hsl(${hueDeg}, 95%, 54%), hsl(${hueDeg2}, 96%, 64%))`;
        this.elOcBarFill.style.boxShadow = `0 0 10px hsla(${hueDeg}, 95%, 58%, 0.75)`;
        if (tower.overclockHoldTimer > 0.1) {
          this.elOcMeterStatus.textContent = `Peak Hold (${Math.ceil(tower.overclockHoldTimer)}s)`;
          this.elOcMeterStatus.className = 'oc-meter-status hold';
        } else {
          this.elOcMeterStatus.textContent = 'Decaying · Re-Boostable';
          this.elOcMeterStatus.className = 'oc-meter-status decaying';
        }
      } else {
        this.elInspOcMeter.classList.add('hidden');
      }
    }

    if (tower.nextTier) {
      this.elInspUpgradeBox.classList.remove('hidden');
      this.elInspMaxedBox.classList.add('hidden');
      this.elInspNextName.textContent = tower.nextTier.name;
      this.elInspNextDesc.textContent = tower.nextTier.desc;
      this.elInspUpgradeCost.textContent = `🍬 ${tower.nextTier.upgradeCost}`;
      this.btnUpgrade.querySelector('span').textContent = '⬆ Upgrade';
      this.btnUpgrade.disabled = currentGold < tower.nextTier.upgradeCost;
    } else if (tower.canOverclock) {
      const targetLevel = Math.min(maxOc, ocLevel + (GAME_CONFIG.overclock.boostAmount || 1.0));
      const cost = tower.overclockCost;
      this.elInspUpgradeBox.classList.remove('hidden');
      this.elInspMaxedBox.classList.add('hidden');
      this.elInspNextName.textContent = ocLevel > 0.05
        ? `Re-Boost Overclock → ${targetLevel.toFixed(1)}`
        : `Overclock Surge → +1.0`;
      this.elInspNextDesc.textContent = '+20% Dmg & +6% Rate per rank · Decays gradually in combat — boost again anytime!';
      this.elInspUpgradeCost.textContent = `🍬 ${cost.toLocaleString()}`;
      this.btnUpgrade.querySelector('span').textContent = ocLevel > 0.05 ? '⚡ Re-Boost' : '⚡ Overclock';
      this.btnUpgrade.disabled = currentGold < cost;
    } else {
      this.elInspUpgradeBox.classList.add('hidden');
      this.elInspMaxedBox.classList.remove('hidden');
      this.elInspMaxedBox.textContent = '⚡ PEAK OVERCLOCK (8.0) — RE-BOOST AS IT COOLS ⚡';
    }
  }

  showPowerupDraft(waveNumber, choices) {
    if (!this.elPowerupOverlay || !this.elPowerupGrid) return;
    if (this.elPowerupBadge) {
      this.elPowerupBadge.textContent = `🎁 WAVE ${waveNumber} MILESTONE REWARD`;
    }
    this.elPowerupGrid.innerHTML = '';
    for (const pu of choices) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'powerup-choice-card';
      card.style.setProperty('--pu-accent', pu.accent);
      card.innerHTML = `
        <span class="pu-badge">${pu.badge}</span>
        <span class="pu-icon">${pu.icon}</span>
        <span class="pu-name">${pu.name}</span>
        <span class="pu-summary">${pu.summary}</span>
        <span class="pu-desc">${pu.desc}</span>
        <span class="pu-cta">Select &amp; Mount →</span>
      `;
      card.addEventListener('click', () => {
        this.hidePowerupDraft();
        this.callbacks.onSelectPowerup?.(pu.id);
      });
      this.elPowerupGrid.appendChild(card);
    }
    this.elPowerupOverlay.classList.remove('hidden');
  }

  hidePowerupDraft() {
    this.elPowerupOverlay?.classList.add('hidden');
  }

  hideInspector() {
    this.elInspector.classList.add('hidden');
  }

  showBanner(title, subtitle, isBoss = false) {
    this.elBannerTitle.textContent = title;
    this.elBannerSub.textContent = subtitle;
    this.elBanner.classList.toggle('boss-banner', isBoss);
    this.elBanner.classList.remove('hidden');

    if (this.bannerTimer) clearTimeout(this.bannerTimer);
    this.bannerTimer = setTimeout(() => {
      this.elBanner.classList.add('hidden');
    }, isBoss ? 4200 : 2800);
  }

  spawnFloatingText(screenX, screenY, text, color = '#fef08a') {
    // Cap simultaneous DOM popups so rapid Wave 17+ AoE bursts never bloat the DOM
    if (this.elFloating.childElementCount >= 22) {
      this.elFloating.firstElementChild?.remove();
    }
    const el = document.createElement('div');
    el.className = 'float-pop';
    el.style.left = `${screenX}px`;
    el.style.top = `${screenY}px`;
    el.style.color = color;
    el.textContent = text;
    this.elFloating.appendChild(el);
    setTimeout(() => el.remove(), 950);
  }

  setSpeedButton(speed) {
    this.btnSpeed.textContent = `${speed}x`;
    this.btnSpeed.classList.toggle('active-toggle', speed > 1);
  }

  setPauseButton(paused) {
    this.btnPause.textContent = paused ? '▶' : '⏸';
    this.btnPause.classList.toggle('active-toggle', paused);
  }

  /** Music and sound-effect buttons (top bar and start screen) */
  setAudioButtons({ music, sfx }) {
    for (const id of ['btn-music', 'btn-music-start']) {
      const b = document.getElementById(id);
      if (!b) continue;
      b.classList.toggle('audio-off', !music);
      b.textContent = id === 'btn-music' ? '🎵' : `🎵 Music: ${music ? 'On' : 'Off'}`;
      b.title = `Music ${music ? 'on' : 'off'} (N)`;
    }
    for (const id of ['btn-mute', 'btn-sfx-start']) {
      const b = document.getElementById(id);
      if (!b) continue;
      b.classList.toggle('audio-off', !sfx);
      b.textContent = id === 'btn-mute' ? (sfx ? '🔊' : '🔇') : `🔊 Sounds: ${sfx ? 'On' : 'Off'}`;
      b.title = `Sound effects ${sfx ? 'on' : 'off'} (M)`;
    }
  }

  setQualityButton(isLow) {
    if (!this.btnQuality) return;
    this.btnQuality.textContent = isLow ? '⚡ Fast' : '✨ High';
    this.btnQuality.title = isLow
      ? 'Fast Chromebook Mode (Shadows off, lighter FX) — Click for High Quality'
      : 'High Quality Mode (Shadows on) — Click for Fast Chromebook Mode';
  }

  showVictory({ score, health, towersBuilt }) {
    document.getElementById('vic-score').textContent = score.toLocaleString();
    document.getElementById('vic-hp').textContent = health;
    document.getElementById('vic-towers').textContent = towersBuilt;
    this.elVictoryOverlay.classList.remove('hidden');
  }

  openLeaderboardModal(entries, statusText = '') {
    this.elLeaderboardOverlay?.classList.remove('hidden');
    if (this.elLbStatus) this.elLbStatus.textContent = statusText;
    this.renderLeaderboard(entries, null);
  }

  buildLeaderboardHTML(entries, errorMsg, highlightId = null) {
    if (errorMsg && (!entries || entries.length === 0)) {
      return `<div class="lb-empty">📡 ${errorMsg}</div>`;
    }
    if (!entries || entries.length === 0) {
      return '<div class="lb-empty">No scores recorded yet — be the first to claim #1!</div>';
    }
    const medals = ['👑', '🥈', '🥉'];
    const rows = entries.map((e, idx) => {
      const rank = idx < 3 ? medals[idx] : `#${idx + 1}`;
      const cls = [
        idx === 0 ? 'lb-row-gold' : '',
        highlightId && e.id === highlightId ? 'lb-row-new' : ''
      ].filter(Boolean).join(' ');
      return `
        <tr class="${cls}">
          <td class="lb-rank">${rank}</td>
          <td class="lb-initials">${e.initials}</td>
          <td class="lb-wave">Wave ${e.wave}</td>
          <td class="lb-score">${e.score.toLocaleString()}</td>
          <td class="lb-map">${e.mapName} <span class="lb-patch">${e.patch}</span></td>
        </tr>
      `;
    }).join('');
    return `
      <table class="arcade-table">
        <thead>
          <tr><th>RANK</th><th>NAME</th><th>WAVE</th><th>SCORE</th><th>MAP</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;
  }

  renderLeaderboard(entries, errorMsg = null, highlightId = null) {
    const html = this.buildLeaderboardHTML(entries, errorMsg, highlightId);
    if (this.elLbStatus) this.elLbStatus.textContent = errorMsg ? '' : '';
    if (this.elLbTableWrap) this.elLbTableWrap.innerHTML = html;
    if (this.elGoLbWrap) this.elGoLbWrap.innerHTML = html;
  }

  showGameOver({ wave, score, bestWave, qualifies = false, entries = [], leaderboardError = null }) {
    document.getElementById('go-wave').textContent = wave;
    document.getElementById('go-score').textContent = score.toLocaleString();
    document.getElementById('go-best').textContent = bestWave;
    this.scoreSubmittedForRun = false;

    this.renderLeaderboard(entries, leaderboardError);

    if (qualifies && this.elArcadeEntryBox) {
      this.elArcadeEntryBox.classList.remove('hidden');
      this.elArcadeEntryError?.classList.add('hidden');
      if (this.btnSubmitInitials) {
        this.btnSubmitInitials.disabled = false;
        this.btnSubmitInitials.textContent = '💾 Save to Hall of Fame';
      }
      this.arcadeInputs.forEach((inp) => {
        if (inp) inp.value = 'A';
      });
      setTimeout(() => this.arcadeInputs[0]?.focus(), 80);
    } else {
      this.elArcadeEntryBox?.classList.add('hidden');
    }

    this.elGameOverOverlay.classList.remove('hidden');
  }
}
