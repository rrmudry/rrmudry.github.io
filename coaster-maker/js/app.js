// Coaster Forge 3D — UI controller, 6-Contract Engineering Campaign, Free-Build Sandbox, animation loop & Firestore sync.
(function () {
  const Track = window.CoasterTrack;
  const Sim = window.CoasterSim;
  const Audio = window.CoasterAudio;
  const F3D = window.CoasterForge3D;
  const $ = id => document.getElementById(id);

  let cloud = null;
  let booted = false;

  const state = {
    mode: 'contract', // 'contract' | 'sandbox'
    contractIdx: 0,
    pieces: Sim.CONTRACTS[0].starter.slice(),
    sandboxPieces: Track.PRESETS[0].pieces.slice(),
    contractDrafts: {}, // contractId -> pieces[]
    contractsProgress: {}, // contractId -> { passed, stars, points, bestThrill, code }
    bestThrill: 0,
    track: null,
    run: null,
    lastEval: null,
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

  function activeContract() {
    return state.mode === 'contract' ? Sim.CONTRACTS[state.contractIdx] : null;
  }

  function frictionLabel(f) {
    if (f <= 0) return 'Frictionless';
    if (f <= 0.006) return 'Smooth (0.5×)';
    if (f <= 0.012) return 'Standard';
    if (f <= 0.018) return 'Worn Rails';
    return 'Rough (2.5×)';
  }

  function snapshotProgress() {
    return {
      contracts: state.contractsProgress,
      unlocked: state.unlocked,
      bestThrill: state.bestThrill,
      contractDrafts: state.contractDrafts,
      sandboxPieces: state.sandboxPieces
    };
  }

  function persist() {
    if (state.mode === 'contract') {
      const c = activeContract();
      if (c) state.contractDrafts[c.id] = state.pieces.slice();
    } else {
      state.sandboxPieces = state.pieces.slice();
    }
    if (cloud && typeof cloud.save === 'function') {
      cloud.save(snapshotProgress());
    }
  }

  function updateScorePill() {
    const sum = window.CoasterAuth
      ? window.CoasterAuth.summarizeProgress(snapshotProgress())
      : { totalPoints: 0, totalStars: 0 };
    $('hdrScorePill').textContent = `⭐ ${sum.totalPoints} / 900 pts`;
    $('contractStarsMeta').textContent = `${sum.totalStars} / 18 ★`;
  }

  let toastTimer = 0;
  function showToast(msg) {
    const el = $('pieceToast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 3400);
  }

  function applyModeUI() {
    const isContract = state.mode === 'contract';
    $('btnModeContract').classList.toggle('on', isContract);
    $('btnModeContract').setAttribute('aria-selected', String(isContract));
    $('btnModeSandbox').classList.toggle('on', !isContract);
    $('btnModeSandbox').setAttribute('aria-selected', String(!isContract));
    $('contractPanel').hidden = !isContract;
    $('presetWrap').hidden = isContract;
    $('sandboxChalsSec').hidden = isContract;
    $('frictionRow').hidden = isContract;

    if (isContract) {
      const c = activeContract();
      state.friction = c.friction;
      state.pieces = (state.contractDrafts[c.id] && state.contractDrafts[c.id].length)
        ? state.contractDrafts[c.id].slice()
        : c.starter.slice();
    } else {
      state.friction = Number($('rngFric').value);
      state.pieces = state.sandboxPieces.length ? state.sandboxPieces.slice() : Track.PRESETS[0].pieces.slice();
    }
    state.lastEval = null;
    renderPieceButtons();
    renderContractStrip();
    rebuildTrack();
  }

  function selectContract(idx) {
    state.contractIdx = Math.max(0, Math.min(Sim.CONTRACTS.length - 1, idx));
    state.mode = 'contract';
    applyModeUI();
  }

  function renderContractStrip() {
    $('contractStrip').innerHTML = Sim.CONTRACTS.map((c, idx) => {
      const rec = state.contractsProgress[c.id] || {};
      const stars = rec.stars || 0;
      const starStr = '★'.repeat(stars) + '☆'.repeat(3 - stars);
      const cls = ['c-pill', idx === state.contractIdx ? 'active' : '', rec.passed ? 'passed' : ''].filter(Boolean).join(' ');
      return `<button type="button" class="${cls}" data-cidx="${idx}" title="${c.num}. ${c.name}">
        <span class="c-num">${c.icon} #${c.num}</span>
        <span class="c-stars">${starStr}</span>
      </button>`;
    }).join('');

    document.querySelectorAll('#contractStrip [data-cidx]').forEach(btn => {
      btn.addEventListener('click', () => {
        Audio.clickPop(520);
        selectContract(Number(btn.dataset.cidx));
      });
    });
    renderContractCard();
    updateScorePill();
  }

  function renderContractCard() {
    const c = activeContract();
    if (!c) return;
    $('ccTitle').textContent = `${c.num}. ${c.name}`;
    $('ccConcept').textContent = `Physics Focus: ${c.concept}`;
    $('ccBrief').textContent = c.brief;

    const cost = state.track ? state.track.totalCost : Track.calcCost(state.pieces);
    const overBudget = cost > c.budget;
    const bEl = $('ccBudget');
    bEl.textContent = `💰 $${cost}k / $${c.budget}k`;
    bEl.className = 'cc-badge ' + (overBudget ? 'cc-over' : 'cc-ok');
    $('ccFriction').textContent = `🔒 Friction: ${frictionLabel(c.friction)}`;

    const ev = state.lastEval;
    $('ccSpecs').innerHTML = c.specs.map(sp => {
      let icon = '○';
      let cls = '';
      if (ev) {
        const res = ev.specs.find(x => x.id === sp.id);
        if (res) {
          icon = res.ok ? '✓' : '✕';
          cls = res.ok ? 'sp-ok' : 'sp-bad';
        }
      } else if (sp.id === 'budget') {
        icon = overBudget ? '✕' : '✓';
        cls = overBudget ? 'sp-bad' : 'sp-ok';
      }
      return `<li class="${cls}"><span class="sp-ic">${icon}</span><span>${sp.label}</span></li>`;
    }).join('');

    const rec = state.contractsProgress[c.id] || {};
    const s2Ok = ev ? ev.star2.ok : (rec.stars >= 2);
    const s3Ok = ev ? ev.star3.ok : (rec.stars >= 3);
    $('ccBonuses').innerHTML = `
      <span class="bonus-chip ${s2Ok ? 'b-ok' : ''}">${s2Ok ? '★' : '☆'} ${c.star2.label}</span>
      <span class="bonus-chip ${s3Ok ? 'b-ok' : ''}">${s3Ok ? '★' : '☆'} ${c.star3.label}</span>
    `;
  }

  function rebuildTrack() {
    stopRide(false);
    state.lastEval = null;
    state.track = Track.compileTrack(state.pieces);
    F3D.setTrack(state.track, {
      trackColor: state.trackColor,
      cars: state.cars,
      riders: state.riders,
      sky: state.sky
    });
    renderSequence();
    if (state.mode === 'contract') renderContractCard();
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
    const c = activeContract();
    const banned = (c && c.banned) || [];
    $('pieceGrid').innerHTML = Track.PIECE_ORDER.map(id => {
      const p = Track.PIECES[id];
      const isBanned = banned.includes(id);
      return `<button type="button" class="piece-btn ${isBanned ? 'banned' : ''}" data-add="${id}" ${isBanned ? 'disabled' : ''} title="${isBanned ? 'Locked out for this contract' : p.desc}">
        <span class="piece-icon">${isBanned ? '🚫' : p.icon}</span>
        <span class="piece-name">${p.name}</span>
        <span class="piece-badge">${isBanned ? 'Locked' : p.badge}</span>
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
    const cost = state.track ? state.track.totalCost : Track.calcCost(state.pieces);
    $('trackMeta').textContent = `${state.pieces.length} pc · ${Math.round(state.track.totalLength)} m · $${cost}k`;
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
    const c = activeContract();
    const chk = Track.canAddPiece(state.pieces, type, { banned: c ? c.banned : [] });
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
    badge.className = 'hud-badge' + ((r.phase === 'stalled' || r.phase === 'derailed') ? ' warn' : r.phase === 'finished' ? ' good' : '');
    badge.textContent = r.phase === 'running'
      ? (r.zone === 'boost' ? '⚡ LSM Boost!' : r.zone === 'lift' ? '⛓️ Chain Lift' : r.zone === 'trim' ? '🟧 Trim Brake' : r.zone === 'brake' ? '🛑 Brakes' : '🎢 Coasting')
      : r.phase === 'derailed' ? '🚨 Derailed!'
      : r.phase === 'stalled' ? '⚠️ Stalled'
      : r.phase === 'finished' ? '🏁 Complete!' : 'Station Ready';

    $('hudSpeed').textContent = `${r.v.toFixed(1)} m/s`;
    $('hudMph').textContent = `${Math.round(Math.abs(r.v) * 2.237)} mph`;
    $('hudHeight').textContent = `${r.h.toFixed(1)} m`;
    $('hudMaxH').textContent = `Peak ${r.maxH.toFixed(1)} m`;
    const gEl = $('hudG');
    gEl.textContent = `${r.gForce.toFixed(1)} G`;
    gEl.style.color = (r.gForce > 5.8 || r.gForce < -1.5) ? 'var(--bad)' : r.gForce < 0.35 ? 'var(--ke)' : 'inherit';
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
    if (score.finished && score.safeG && score.thrill > state.bestThrill) {
      state.bestThrill = score.thrill;
    }
    Object.entries(score.unlocked).forEach(([k, ok]) => { if (ok) state.unlocked[k] = true; });

    $('btnLaunch').textContent = '🚀 Ride Again!';
    $('btnLaunch').classList.remove('stop');

    const c = activeContract();
    if (c) {
      const ev = Sim.evaluateContract(c, run, state.track);
      state.lastEval = ev;
      const prev = state.contractsProgress[c.id] || { passed: false, stars: 0, points: 0, bestThrill: 0 };
      if (ev.passed) {
        const bestStars = Math.max(prev.stars || 0, ev.stars);
        const bestPts = Math.max(prev.points || 0, ev.points);
        state.contractsProgress[c.id] = {
          passed: true,
          stars: bestStars,
          points: bestPts,
          bestThrill: Math.max(prev.bestThrill || 0, score.thrill),
          code: Track.encodeTrack(state.pieces)
        };
        Audio.fanfare();
      } else {
        Audio.stallSlide();
      }
      renderContractStrip();
      persist();
      if (ev.passed && cloud && typeof cloud.saveNow === 'function') {
        cloud.saveNow(snapshotProgress());
      }

      $('scoreTitle').textContent = ev.passed ? `✅ Contract #${c.num} Passed!` : `🔧 Contract #${c.num}: Needs Revision`;
      $('dlgRingLbl').textContent = ev.passed ? 'POINTS' : 'THRILL';
      $('dlgScore').textContent = ev.passed ? `+${ev.points}` : String(score.thrill);
      $('dlgRing').className = 'thrill-ring ' + (ev.passed ? 'ring-pass' : 'ring-fail');
      $('dlgVerdict').textContent = ev.passed ? `${c.name} Certified!` : score.verdict;
      $('dlgStars').hidden = false;
      $('dlgStars').textContent = '★'.repeat(ev.stars) + '☆'.repeat(3 - ev.stars);
      $('dlgReason').textContent = run.reason;

      $('dlgStats').innerHTML = [
        ['Peak Speed', `${run.maxV.toFixed(1)} m/s (${Math.round(run.maxV * 2.237)} mph)`],
        ['Budget Used', `$${state.track.totalCost}k / $${c.budget}k`],
        ['G-Force Range', `${run.minG.toFixed(1)} to ${run.maxG.toFixed(1)} G`],
        ['Airtime · Loops', `${run.airtime.toFixed(2)} s · ${run.inversions} loop${run.inversions === 1 ? '' : 's'}`]
      ].map(([k, v]) => `<div class="stat-box"><span>${k}</span><strong>${v}</strong></div>`).join('');

      const specRows = ev.specs.map(sp => `
        <div class="dlg-spec ${sp.ok ? 'sp-ok' : 'sp-bad'}">
          <strong>${sp.ok ? '✓' : '✕'} ${sp.label}</strong>
          ${sp.ok ? '' : `<span class="dlg-hint">💡 ${sp.hint}</span>`}
        </div>
      `).join('');
      const bonusRows = `
        <div class="dlg-spec ${ev.star2.ok ? 'sp-ok' : ''}"><strong>${ev.star2.ok ? '★' : '☆'} ${ev.star2.label} (+25 pts)</strong></div>
        <div class="dlg-spec ${ev.star3.ok ? 'sp-ok' : ''}"><strong>${ev.star3.ok ? '★' : '☆'} ${ev.star3.label} (+25 pts)</strong></div>
      `;
      $('dlgChals').innerHTML = specRows + bonusRows;
      $('btnNextContract').hidden = !(ev.passed && state.contractIdx < Sim.CONTRACTS.length - 1);
    } else {
      renderChallenges();
      persist();
      if (score.finished && score.safeG) Audio.fanfare();
      else Audio.stallSlide();

      $('scoreTitle').textContent = '🏁 Ride Scorecard';
      $('dlgRingLbl').textContent = 'THRILL SCORE';
      $('dlgScore').textContent = String(score.thrill);
      $('dlgRing').className = 'thrill-ring';
      $('dlgVerdict').textContent = score.verdict;
      $('dlgStars').hidden = true;
      $('dlgReason').textContent = run.reason;
      $('dlgStats').innerHTML = [
        ['Peak Speed', `${run.maxV.toFixed(1)} m/s (${Math.round(run.maxV * 2.237)} mph)`],
        ['Max Height', `${run.maxH.toFixed(1)} m`],
        ['G-Force Range', `${run.minG.toFixed(1)} to ${run.maxG.toFixed(1)} G`],
        ['Weightless Airtime', `${run.airtime.toFixed(2)} s · Loops: ${run.inversions}`]
      ].map(([k, v]) => `<div class="stat-box"><span>${k}</span><strong>${v}</strong></div>`).join('');
      $('dlgChals').innerHTML = Sim.CHALLENGES.map(ch => {
        const ok = !!score.unlocked[ch.id];
        return `<div class="chal-pill ${ok ? 'done' : ''}"><strong>${ch.icon} ${ch.name} ${ok ? '★ UNLOCKED' : ''}</strong></div>`;
      }).join('');
      $('btnNextContract').hidden = true;
    }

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

  async function openLeaderboard() {
    $('lbBody').innerHTML = '<p class="lb-empty">Loading class rankings…</p>';
    $('leaderDialog').showModal();
    if (!cloud || typeof cloud.fetchLeaderboard !== 'function') {
      $('lbBody').innerHTML = '<p class="lb-empty">Sign in with your school account to view the Class Leaderboard.</p>';
      return;
    }
    const rows = await cloud.fetchLeaderboard();
    if (!rows.length) {
      $('lbBody').innerHTML = '<p class="lb-empty">No certified coasters yet — pass Contract #1 to claim #1 on the board!</p>';
      return;
    }
    const myId = cloud.prof ? cloud.prof.studentId : '';
    $('lbBody').innerHTML = `
      <table class="lb-table">
        <thead><tr><th>#</th><th>Engineer</th><th>Per</th><th>Stars</th><th>Points</th><th>Thrill</th></tr></thead>
        <tbody>
          ${rows.map((r, i) => `
            <tr class="${r.student_id === myId ? 'lb-me' : ''}">
              <td>${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}</td>
              <td>${escapeHtml(r.display_name || 'Engineer')}</td>
              <td>${escapeHtml(r.period ? 'P' + r.period : '—')}</td>
              <td>${Number(r.stars) || 0} ★</td>
              <td><strong>${Number(r.engineering_points) || 0}</strong></td>
              <td>${Number(r.best_thrill) || 0}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  function bindControls() {
    $('btnModeContract').addEventListener('click', () => {
      if (state.mode === 'contract') return;
      state.mode = 'contract';
      Audio.clickPop(560);
      applyModeUI();
    });
    $('btnModeSandbox').addEventListener('click', () => {
      if (state.mode === 'sandbox') return;
      state.mode = 'sandbox';
      Audio.clickPop(480);
      applyModeUI();
    });
    $('btnResetStarter').addEventListener('click', () => {
      const c = activeContract();
      if (!c) return;
      state.pieces = c.starter.slice();
      Audio.clickPop(340);
      rebuildTrack();
    });
    $('btnNextContract').addEventListener('click', () => {
      $('scoreDialog').close();
      if (state.contractIdx < Sim.CONTRACTS.length - 1) {
        selectContract(state.contractIdx + 1);
      }
    });
    $('btnLeaderboard').addEventListener('click', openLeaderboard);

    $('btnUndo').addEventListener('click', () => {
      if (!state.pieces.length) return;
      state.pieces.pop();
      Audio.clickPop(340);
      rebuildTrack();
    });
    $('btnClear').addEventListener('click', () => {
      state.pieces = [];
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
      $('fricVal').textContent = frictionLabel(state.friction);
    });

    document.querySelectorAll('#camBar [data-cam]').forEach(b => b.addEventListener('click', () => selectCam(b.dataset.cam)));

    $('btnMute').addEventListener('click', () => {
      Audio.setMuted(!Audio.muted);
      $('btnMute').textContent = Audio.muted ? '🔇' : '🔊';
    });

    const root = document.documentElement;
    const syncTools = () => {
      $('btn-theme-toggle').textContent = root.classList.contains('theme-dark') ? '☀️' : '🌙';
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
      state.mode = 'sandbox';
      state.sandboxPieces = parsed;
      applyModeUI();
      $('shareDialog').close();
    });

    // Gentle idle Ferris-wheel rotation while browsing park
    setInterval(() => { if (!state.raf) F3D.draw(); }, 50);
  }

  function updateMassChip() {
    const m = state.cars * (state.riders ? 500 : 250);
    $('massChip').textContent = `${m.toLocaleString('en-US')} kg`;
  }

  function start(savedProgress, cloudApi) {
    cloud = cloudApi;
    if (savedProgress && typeof savedProgress === 'object') {
      if (savedProgress.contracts) state.contractsProgress = savedProgress.contracts;
      if (savedProgress.unlocked) state.unlocked = savedProgress.unlocked;
      if (savedProgress.bestThrill) state.bestThrill = Number(savedProgress.bestThrill) || 0;
      if (savedProgress.contractDrafts) state.contractDrafts = savedProgress.contractDrafts;
      if (Array.isArray(savedProgress.sandboxPieces) && savedProgress.sandboxPieces.length) {
        state.sandboxPieces = savedProgress.sandboxPieces;
      }
    }

    if (location.hash && location.hash.includes('track=')) {
      const imported = Track.decodeTrack(location.hash);
      if (imported) {
        state.mode = 'sandbox';
        state.sandboxPieces = imported;
      }
    }

    if (!booted) {
      booted = true;
      renderPresets();
      renderChallenges();
      updateMassChip();
      F3D.init($('view3d'));
      bindControls();
    }
    applyModeUI();
  }

  window.CoasterApp = { start };
})();
