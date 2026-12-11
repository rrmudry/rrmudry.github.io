import { TOWER_TYPES, TOWER_ORDER, GAME_CONFIG } from '../game/Config.js';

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
    this.btnSpeed = document.getElementById('btn-speed');
    this.btnPause = document.getElementById('btn-pause');
    this.btnCamera = document.getElementById('btn-camera');
    this.btnMute = document.getElementById('btn-mute');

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
    this.elInspNextName = document.getElementById('insp-next-name');
    this.elInspNextDesc = document.getElementById('insp-next-desc');
    this.elInspUpgradeCost = document.getElementById('insp-upgrade-cost');
    this.elInspSellVal = document.getElementById('insp-sell-val');
    this.btnUpgrade = document.getElementById('btn-upgrade');
    this.btnSell = document.getElementById('btn-sell');
    this.btnCloseInsp = document.getElementById('btn-close-insp');

    // Modals
    this.elStartOverlay = document.getElementById('start-overlay');
    this.elVictoryOverlay = document.getElementById('victory-overlay');
    this.elGameOverOverlay = document.getElementById('gameover-overlay');
    this.elBestRecord = document.getElementById('best-record');

    this.cardElements = {};
    this.buildTowerCards();
    this.bindEvents();
    this.loadBestRecord();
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
    document.getElementById('btn-play').addEventListener('click', () => {
      this.elStartOverlay.classList.add('hidden');
      this.elTopHud.classList.remove('hidden');
      this.elBuildDock.classList.remove('hidden');
      this.elWaveIntel.classList.remove('hidden');
      this.callbacks.onStartGame();
    });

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
    this.btnSpeed.addEventListener('click', () => this.callbacks.onToggleSpeed());
    this.btnPause.addEventListener('click', () => this.callbacks.onTogglePause());
    this.btnCamera.addEventListener('click', () => this.callbacks.onResetCamera());
    this.btnMute.addEventListener('click', () => this.callbacks.onToggleMute());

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

  loadBestRecord() {
    const bestWave = Number(localStorage.getItem('sw_best_wave') || 0);
    const bestScore = Number(localStorage.getItem('sw_best_score') || 0);
    if (bestWave > 0) {
      this.elBestRecord.textContent = `🏆 Personal Best: Wave ${bestWave} · ${bestScore.toLocaleString()} pts`;
      this.elBestRecord.classList.remove('hidden');
    }
  }

  updateHUD({ health, maxHealth, gold, wave, endlessMode, score, waveActive, selectedBuildId }) {
    this.elHealth.textContent = `${health} / ${maxHealth}`;
    this.elGold.textContent = gold.toLocaleString();
    this.elScore.textContent = score.toLocaleString();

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

    // Update tower card affordability & selection
    for (const id of TOWER_ORDER) {
      const card = this.cardElements[id];
      const cost = TOWER_TYPES[id].baseCost;
      card.classList.toggle('cant-afford', gold < cost);
      card.classList.toggle('selected', selectedBuildId === id);
    }

    if (selectedBuildId) {
      const cfg = TOWER_TYPES[selectedBuildId];
      this.elDockHint.textContent = `Placing ${cfg.tiers[0].name} (🍬 ${cfg.baseCost}) — Click a glowing snow pad · Right-click or Esc to cancel`;
    } else {
      this.elDockHint.textContent = 'Select a festive defense (1–5) then click a glowing snow pad, or click a placed tower to upgrade';
    }
  }

  updateWaveIntel(preview) {
    this.elWaveIntelList.innerHTML = '';
    for (const entry of preview.entries) {
      const chip = document.createElement('span');
      chip.className = 'intel-chip' + (entry.type === 'krampus' ? ' boss-chip' : '');
      chip.textContent = `${entry.icon} ${entry.count}× ${entry.name}`;
      this.elWaveIntelList.appendChild(chip);
    }
  }

  showInspector(tower, currentGold) {
    this.elInspector.classList.remove('hidden');
    const tier = tower.tierIndex + 1;
    this.elInspStars.textContent = '★'.repeat(tier) + '☆'.repeat(3 - tier);
    this.elInspName.textContent = tower.stats.name;
    this.elInspRole.textContent = `${tower.config.role} · Tier ${tier}`;

    this.elInspDmg.textContent = tower.stats.damage;
    this.elInspRange.textContent = `${tower.stats.range.toFixed(1)}m`;
    this.elInspRate.textContent = `${tower.stats.fireRate.toFixed(2)}/s`;
    this.elInspSpecial.textContent = tower.stats.special;
    this.elInspKills.textContent = tower.kills;
    this.elInspSellVal.textContent = tower.sellValue;

    document.querySelectorAll('.target-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.target === tower.targetMode);
    });

    if (tower.nextTier) {
      this.elInspUpgradeBox.classList.remove('hidden');
      this.elInspMaxedBox.classList.add('hidden');
      this.elInspNextName.textContent = tower.nextTier.name;
      this.elInspNextDesc.textContent = tower.nextTier.desc;
      this.elInspUpgradeCost.textContent = `🍬 ${tower.nextTier.upgradeCost}`;
      this.btnUpgrade.disabled = currentGold < tower.nextTier.upgradeCost;
    } else {
      this.elInspUpgradeBox.classList.add('hidden');
      this.elInspMaxedBox.classList.remove('hidden');
    }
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

  setMuteButton(muted) {
    this.btnMute.textContent = muted ? '🔇' : '🔊';
  }

  showVictory({ score, health, towersBuilt }) {
    document.getElementById('vic-score').textContent = score.toLocaleString();
    document.getElementById('vic-hp').textContent = health;
    document.getElementById('vic-towers').textContent = towersBuilt;
    this.elVictoryOverlay.classList.remove('hidden');
  }

  showGameOver({ wave, score, bestWave }) {
    document.getElementById('go-wave').textContent = wave;
    document.getElementById('go-score').textContent = score.toLocaleString();
    document.getElementById('go-best').textContent = bestWave;
    this.elGameOverOverlay.classList.remove('hidden');
  }
}
