// Coaster Forge 3D — UI controller, animation loop, preset/share handling & challenge badges.
(function () {
  const Track = window.CoasterTrack;
  const Sim = window.CoasterSim;
  const Audio = window.CoasterAudio;
  const F3D = window.CoasterForge3D;
  const $ = id => document.getElementById(id);

  const STATE_KEY = 'coaster_forge_v1';
  const state = {
    pieces: Track.PRESETS[0].pieces.slice(),
    track: null,
    run: null,
    raf: 0,
    lastTs: 0,
    cars: 3,
    riders: true,
    trackColor: '#0284c7',
    sky: 'day',
    friction: 0.01,
    cam: 'orbit',
    unlocked: {}
  };

  try {
    const saved = JSON.parse(localStorage.getItem(STATE_KEY) || '{}');
    if (saved && saved.unlocked) state.unlocked = saved.unlocked;
    if (Array.isArray(saved.pieces) && saved.pieces.length) state.pieces = saved.pieces;
  } catch (e) {}

  if (location.hash && location.hash.includes('track=')) {
    const imported = Track.decodeTrack(location.hash);
    if (imported) state.pieces = imported;
  }

  function persist() {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify({ pieces: state.pieces, unlocked: state.unlocked }));
    } catch (e) {}
  }

  let toastTimer = 0;
  function showToast(msg) {
    const el = $('pieceToast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 3200);
  }

  function rebuildTrack() {
    stopRide(false);
    state.track = Track.compileTrack(state.pieces);
    F3D.setTrack(state.track, {
      trackColor: state.trackColor,
      cars: state.cars,
      riders: state.riders,
      sky: state.sky
    });
    renderSequence();
    resetHudToStation();
    persist();
  }

  function resetHudToStation() {
    const previewRun = Sim.createRun(state.track, { cars: state.cars, riders: state.riders, friction: state.friction });
    previewRun.v = 0;
    previewRun.ke = 0;
    previewRun.eTotal = previewRun.pe;
    previewRun.phase = 'idle';
    updateHud(previewRun);
  }

  function renderPieceButtons() {
    const order = ['lift', 'drop', 'hill', 'loop', 'turnL', 'turnR', 'boost', 'brake', 'flat'];
    $('pieceGrid').innerHTML = order.map(id => {
      const p = Track.PIECES[id];
      return `<button type="button" class="piece-btn" data-add="${id}" title="${p.desc}">
        <span class="piece-icon">${p.icon}</span>
        <span class="piece-name">${p.name}</span>
        <span class="piece-badge">${p.badge}</span>
      </button>`;
    }).join('');
    document.querySelectorAll('#pieceGrid [data-add]').forEach(btn => {
      btn.addEventListener('click', () => addPiece(btn.dataset.add));
    });
  }

  function renderPresets() {
    $('selPreset').innerHTML = '<option value="">✨ Load Preset Coaster…</option>'
      + Track.PRESETS.map(pr => `<option value="${pr.id}">${pr.name} — ${pr.tag}</option>`).join('');
    $('selPreset').addEventListener('change', e => {
      const pr = Track.PRESETS.find(x => x.id === e.target.value);
      if (!pr) return;
      state.pieces = pr.pieces.slice();
      Audio.clickPop(580);
      rebuildTrack();
      e.target.value = '';
    });
  }

  function renderSequence() {
    $('trackMeta').textContent = `${state.pieces.length} piece${state.pieces.length === 1 ? '' : 's'} · ${Math.round(state.track.totalLength)} m`;
    const chips = ['<span class="seq-chip seq-station">🏁 Station</span>'].concat(
      state.pieces.map((t, idx) => {
        const p = Track.PIECES[t] || Track.PIECES.flat;
        return `<button type="button" class="seq-chip" data-rm="${idx}" title="Click to remove ${p.name}">${p.icon} ${p.name} ✕</button>`;
      })
    );
    $('seqStrip').innerHTML = chips.join('');
    document.querySelectorAll('#seqStrip [data-rm]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.rm);
        state.pieces.splice(idx, 1);
        Audio.clickPop(340);
        rebuildTrack();
      });
    });
  }

  function renderChallenges() {
    const doneCount = Sim.CHALLENGES.filter(c => state.unlocked[c.id]).length;
    $('chalCount').textContent = `${doneCount} / ${Sim.CHALLENGES.length} ★`;
    $('chalList').innerHTML = Sim.CHALLENGES.map(c => {
      const done = !!state.unlocked[c.id];
      return `<div class="chal-pill ${done ? 'done' : ''}">
        <div class="chal-top"><span>${c.icon} ${c.name}</span><span>${done ? '★' : '☆'}</span></div>
        <span class="chal-desc">${c.desc}</span>
      </div>`;
    }).join('');
  }

  function addPiece(type) {
    const chk = Track.canAddPiece(state.pieces, type);
    if (!chk.ok) {
      Audio.clickPop(240);
      return showToast(chk.msg);
    }
    state.pieces.push(type);
    Audio.clickPop(520);
    rebuildTrack();
  }

  function updateHud(run) {
    const r = run || state.run;
    if (!r) return;
    const badge = $('hudBadge');
    badge.className = 'hud-badge' + (r.phase === 'stalled' ? ' warn' : r.phase === 'finished' ? ' good' : '');
    badge.textContent = r.phase === 'running'
      ? (r.zone === 'boost' ? '⚡ LSM Boost!' : r.zone === 'lift' ? '⛓️ Chain Lift' : r.zone === 'brake' ? '🛑 Brakes' : '🎢 Coasting')
      : r.phase === 'stalled' ? '⚠️ Stalled' : r.phase === 'finished' ? '🏁 Complete!' : 'Station Ready';

    $('hudSpeed').textContent = `${r.v.toFixed(1)} m/s`;
    $('hudMph').textContent = `${Math.round(Math.abs(r.v) * 2.237)} mph`;
    $('hudHeight').textContent = `${r.h.toFixed(1)} m`;
    $('hudMaxH').textContent = `Peak ${r.maxH.toFixed(1)} m`;
    const gEl = $('hudG');
    gEl.textContent = `${r.gForce.toFixed(1)} G`;
    gEl.style.color = r.gForce > 5.8 ? 'var(--bad)' : r.gForce < 0.35 ? 'var(--ke)' : 'inherit';
    $('hudAir').textContent = `Airtime ${r.airtime.toFixed(1)} s`;

    const eRef = Math.max(r.eTotal, r.mass * Sim.G * (state.track ? state.track.bounds.maxY : 20), 1);
    const pct = val => `${Math.max(0, Math.min(100, Math.round((val / eRef) * 100)))}%`;
    $('barPE').style.height = pct(r.pe);
    $('barKE').style.height = pct(r.ke);
    $('barTh').style.height = pct(r.eThermal);
    $('barEt').style.height = pct(r.eTotal);
    $('valPE').textContent = Math.round(r.pe / 1000);
    $('valKE').textContent = Math.round(r.ke / 1000);
    $('valTh').textContent = Math.round(r.eThermal / 1000);
    $('valEt').textContent = Math.round(r.eTotal / 1000);
  }

  function startRide(camOverride) {
    Audio.ensure();
    if (camOverride) selectCam(camOverride);
    state.run = Sim.createRun(state.track, { cars: state.cars, riders: state.riders, friction: state.friction });
    F3D.setRun(state.run);
    $('btnLaunch').textContent = '⏹ Stop & Edit';
    $('btnLaunch').classList.add('stop');
    if ($('scoreDialog').open) $('scoreDialog').close();
    state.lastTs = performance.now();
    if (!state.raf) state.raf = requestAnimationFrame(tick);
  }

  function stopRide(parkIdle = true) {
    if (state.raf) { cancelAnimationFrame(state.raf); state.raf = 0; }
    state.run = null;
    Audio.silence();
    $('btnLaunch').textContent = '🚀 Test Ride!';
    $('btnLaunch').classList.remove('stop');
    if (parkIdle) {
      F3D.setRun(null);
      resetHudToStation();
    }
  }

  function finishRide(run) {
    const score = Sim.scoreRide(run, state.track);
    Object.entries(score.unlocked).forEach(([k, ok]) => { if (ok) state.unlocked[k] = true; });
    persist();
    renderChallenges();
    if (score.finished) Audio.fanfare();
    else Audio.stallSlide();

    $('btnLaunch').textContent = '🚀 Ride Again!';
    $('btnLaunch').classList.remove('stop');

    $('dlgScore').textContent = String(score.thrill);
    $('dlgVerdict').textContent = score.verdict;
    $('dlgReason').textContent = run.reason;
    $('dlgStats').innerHTML = [
      ['Peak Speed', `${run.maxV.toFixed(1)} m/s (${Math.round(run.maxV * 2.237)} mph)`],
      ['Max Height', `${run.maxH.toFixed(1)} m`],
      ['G-Force Range', `${run.minG.toFixed(1)} to ${run.maxG.toFixed(1)} G`],
      ['Weightless Airtime', `${run.airtime.toFixed(2)} s · Loops: ${run.inversions}`]
    ].map(([k, v]) => `<div class="stat-box"><span>${k}</span><strong>${v}</strong></div>`).join('');

    $('dlgChals').innerHTML = Sim.CHALLENGES.map(c => {
      const ok = !!score.unlocked[c.id];
      return `<div class="chal-pill ${ok ? 'done' : ''}"><strong>${c.icon} ${c.name} ${ok ? '★ UNLOCKED' : ''}</strong></div>`;
    }).join('');
    $('scoreDialog').showModal();
  }

  function tick(now) {
    state.raf = 0;
    const dt = Math.min(0.05, Math.max(0.001, (now - state.lastTs) / 1000));
    state.lastTs = now;
    if (state.run && state.run.phase === 'running') {
      Sim.stepRun(state.run, state.track, dt);
      Audio.updateRide(state.run, dt);
      F3D.setRun(state.run);
      updateHud(state.run);
      if (state.run.phase !== 'running') {
        finishRide(state.run);
        return;
      }
      state.raf = requestAnimationFrame(tick);
    }
  }

  function selectCam(mode) {
    state.cam = mode;
    F3D.setCam(mode);
    document.querySelectorAll('#camBar [data-cam]').forEach(b => b.classList.toggle('on', b.dataset.cam === mode));
    $('orbitHint').hidden = mode !== 'orbit';
  }

  function bindControls() {
    $('btnUndo').addEventListener('click', () => {
      if (!state.pieces.length) return;
      state.pieces.pop();
      Audio.clickPop(340);
      rebuildTrack();
    });
    $('btnClear').addEventListener('click', () => {
      state.pieces = ['flat'];
      Audio.clickPop(280);
      rebuildTrack();
    });
    $('btnLaunch').addEventListener('click', () => {
      if (state.run && state.run.phase === 'running') stopRide(true);
      else startRide();
    });
    $('btnRidePov').addEventListener('click', () => startRide('pov'));

    document.querySelectorAll('#carBtns [data-cars]').forEach(b => b.addEventListener('click', () => {
      state.cars = Number(b.dataset.cars);
      document.querySelectorAll('#carBtns [data-cars]').forEach(x => x.classList.toggle('on', x === b));
      updateMassChip();
      F3D.setConfig({ cars: state.cars });
      if (!state.run) resetHudToStation();
    }));

    $('btnRiders').addEventListener('click', () => {
      state.riders = !state.riders;
      $('btnRiders').classList.toggle('on', state.riders);
      $('btnRiders').setAttribute('aria-pressed', String(state.riders));
      $('btnRiders').textContent = state.riders ? '🙋 Riders ON' : '🪑 Empty';
      updateMassChip();
      F3D.setConfig({ riders: state.riders });
      if (!state.run) resetHudToStation();
    });

    document.querySelectorAll('#swatchRow [data-col]').forEach(b => b.addEventListener('click', () => {
      state.trackColor = b.dataset.col;
      document.querySelectorAll('#swatchRow [data-col]').forEach(x => x.classList.toggle('on', x === b));
      F3D.setConfig({ trackColor: state.trackColor });
    }));

    document.querySelectorAll('#skyBtns [data-sky]').forEach(b => b.addEventListener('click', () => {
      state.sky = b.dataset.sky;
      document.querySelectorAll('#skyBtns [data-sky]').forEach(x => x.classList.toggle('on', x === b));
      F3D.setConfig({ sky: state.sky });
    }));

    $('rngFric').addEventListener('input', e => {
      state.friction = Number(e.target.value);
      $('fricVal').textContent = state.friction === 0 ? 'Frictionless' : state.friction <= 0.01 ? 'Standard' : 'Rough Rails';
    });

    document.querySelectorAll('#camBar [data-cam]').forEach(b => b.addEventListener('click', () => selectCam(b.dataset.cam)));

    $('btnMute').addEventListener('click', () => {
      Audio.setMuted(!Audio.muted);
      $('btnMute').textContent = Audio.muted ? '🔇 Muted' : '🔊 Sound';
    });

    const root = document.documentElement;
    const syncTools = () => {
      $('btn-theme-toggle').textContent = root.classList.contains('theme-dark') ? '☀️ Light' : '🌙 Dark';
      $('btn-projector-mode').classList.toggle('btn-on', root.classList.contains('projector'));
    };
    $('btn-theme-toggle').addEventListener('click', () => {
      root.classList.toggle('theme-dark');
      try { localStorage.setItem('cf_theme', root.classList.contains('theme-dark') ? 'dark' : 'light'); } catch (e) {}
      syncTools();
    });
    $('btn-projector-mode').addEventListener('click', () => {
      const on = !root.classList.contains('projector');
      root.classList.toggle('projector', on);
      try { localStorage.setItem('cf_proj', on ? 'on' : 'off'); } catch (e) {}
      syncTools();
      F3D.draw();
    });
    syncTools();

    // Modals & Share code
    document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => $(b.dataset.close).close()));
    $('btnShare').addEventListener('click', () => {
      $('txtTrackCode').value = Track.encodeTrack(state.pieces);
      $('shareMsg').hidden = true;
      $('shareDialog').showModal();
    });
    $('btnCopyCode').addEventListener('click', () => {
      navigator.clipboard && navigator.clipboard.writeText(Track.encodeTrack(state.pieces));
      $('shareMsg').textContent = '✓ Track code copied to clipboard!';
      $('shareMsg').hidden = false;
    });
    $('btnCopyUrl').addEventListener('click', () => {
      const url = `${location.origin}${location.pathname}#track=${Track.encodeTrack(state.pieces)}`;
      navigator.clipboard && navigator.clipboard.writeText(url);
      $('shareMsg').textContent = '✓ Direct share link copied!';
      $('shareMsg').hidden = false;
    });
    $('btnLoadCode').addEventListener('click', () => {
      const parsed = Track.decodeTrack($('txtTrackCode').value);
      if (!parsed) {
        $('shareMsg').textContent = '⚠️ Invalid Track Code — check that it starts with CF1_';
        $('shareMsg').hidden = false;
        return;
      }
      state.pieces = parsed;
      rebuildTrack();
      $('shareDialog').close();
    });

    // Gentle idle Ferris-wheel rotation while browsing park
    setInterval(() => { if (!state.raf) F3D.draw(); }, 50);
  }

  function updateMassChip() {
    const m = state.cars * (state.riders ? 500 : 250);
    $('massChip').textContent = `${m.toLocaleString('en-US')} kg`;
  }

  // Boot
  renderPieceButtons();
  renderPresets();
  renderChallenges();
  updateMassChip();
  F3D.init($('view3d'));
  bindControls();
  rebuildTrack();
})();
