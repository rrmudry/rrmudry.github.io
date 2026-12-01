// Terminal Velocity Lab — Main UI Controller, Checked Data Collection, Differentiated Analysis & Mastery Check

(function () {
  const P = (typeof window !== 'undefined' && window.TVPhys) || (typeof require === 'function' ? require('./physics.js') : null);
  const S = (typeof window !== 'undefined' && window.TVScene) || null;
  const G = (typeof window !== 'undefined' && window.TVGraphs) || null;
  const $ = id => document.getElementById(id);
  const esc = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const fmt = (v, d = 1) => P.fmt(v, d);
  const fast = typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]fast\b/.test(location.search);
  const wait = s => Date.now() + s * (fast ? 60 : 1000);
  const left = t => Math.max(0, Math.ceil(((t || 0) - Date.now()) / 1000));

  let st = null, cloud = null, profile = null, viewTier = null;
  let sim = null, desmos = null, animId = null, lastFrame = 0;
  let chartModalOpen = null;
  const ui = {
    speed: 2,
    motionMode: 'vt',
    dataMode: 'v_m',
    ghosts: [],
    rec: {},
    recMsg: '',
    recUntil: 0,
    misses: 0,
    drafts: {},
    lastCalc: null,
    readDraft: '',
    thinkMode: 'analysis', // 'analysis' | 'mastery'
    thinkChart: null,
    selectedPts: []
  };

  const tier = () => viewTier || (profile && profile.tier) || 'cp';
  const isTeacher = () => !!(profile && (profile.teacher || profile.teacherPreview));

  // ---------- Saved State & Scoring ----------
  function newState(t = 'cp') {
    return {
      v: 3,
      rig: P.newRig(t),
      setup: { mode: 'mass', mass: 80, posture: 'belly' },
      rows: [],
      ask: {},
      pred: null,
      design: null,
      mastery: null,
      tries: {},
      mistakes: {},
      time: {},
      bestPoints: 0,
      savedAt: 0
    };
  }

  function validState(s) {
    return !!(s && s.v === 3 && s.rig && Array.isArray(s.rows) && s.setup);
  }

  function counts(s) {
    const rows = s.rows || [];
    return {
      mass: rows.filter(r => r.mode === 'mass').length,
      posture: rows.filter(r => r.mode === 'posture').length
    };
  }

  // Steps for Think about your data by tier
  function analysisSteps(t) {
    const base = ['eq', 'mass_rel', 'chute', 'predict'];
    if (t === 'honors') base.push('design');
    return base;
  }

  function stepDone(s, id) {
    if (id === 'predict') return !!(s.pred && s.pred.ok);
    if (id === 'design') return !!(s.design && s.design.ok);
    return !!(s.ask && s.ask[id] && s.ask[id].ok);
  }

  function earned(s, t) {
    const c = counts(s);
    const dataPts = Math.min(P.NEED_MASS, c.mass) * 0.5 + Math.min(P.NEED_POSTURE, c.posture) * 0.5; // 3.5 max
    const steps = analysisSteps(t);
    const weights = { eq: 0.5, mass_rel: 0.5, chute: 0.5, predict: 1.0, design: 0.5 };
    const totalW = steps.reduce((a, id) => a + (weights[id] || 0.5), 0);
    const gotW = steps.filter(id => stepDone(s, id)).reduce((a, id) => a + (weights[id] || 0.5), 0);
    const thinkPts = 2.5 * (gotW / totalW); // 2.5 max
    const mastDone = (s.mastery && Array.isArray(s.mastery.done) ? s.mastery.done.length : 0);
    const mastPts = Math.min(4, mastDone); // 4.0 max
    return Math.round((dataPts + thinkPts + mastPts) * 10) / 10;
  }

  function scoreState(s, t = tier()) {
    s.bestPoints = Math.max(s.bestPoints || 0, earned(s, t));
    const c = counts(s), tries = Object.values(s.tries || {});
    const done = [];
    if (c.mass >= P.NEED_MASS) done.push('mass');
    if (c.posture >= P.NEED_POSTURE) done.push('posture');
    if (analysisSteps(t).every(id => stepDone(s, id))) done.push('analysis');
    if (s.mastery && s.mastery.done && s.mastery.done.length >= 4) done.push('mastery');
    return {
      points: s.bestPoints,
      percentage: Math.round(s.bestPoints * 10),
      done,
      progress: {
        mass: Math.round(100 * Math.min(1, c.mass / P.NEED_MASS)),
        posture: Math.round(100 * Math.min(1, c.posture / P.NEED_POSTURE))
      },
      rows: s.rows.length,
      questions: tries.length,
      firstTry: tries.length ? Math.round((100 * tries.filter(x => x.first).length) / tries.length) : null,
      minutes: Math.round(Object.values(s.time || {}).reduce((a, b) => a + b, 0) / 60),
      mistakes: s.mistakes || {}
    };
  }

  function buildPayload(s, studentId, prof, user) {
    const sc = scoreState(s, (prof && prof.tier) || 'cp');
    const val = v => (v !== undefined && v !== null ? v : null);
    return {
      student_id: studentId,
      student_name: (prof && prof.name) || studentId,
      email: (user && user.email) || `${studentId}@orangeusd.org`,
      score: sc.points,
      maxScore: 10,
      maxPoints: 10,
      percentage: sc.percentage,
      parts_done: sc.done,
      parts_progress: sc.progress,
      trials: sc.rows,
      first_try: val(sc.firstTry),
      questions: sc.questions,
      minutes: sc.minutes,
      mistakes: sc.mistakes,
      cdA_base: s.rig ? s.rig.cdABase : null,
      certificate_code: s.cert ? s.cert.code : null,
      certificate_earned_at: s.cert ? s.cert.at : null,
      calc_unavailable: !!s.calcUnavailable,
      track: (prof && prof.tier) || 'cp',
      class_period: val(prof && prof.period),
      isCompleted: sc.points >= 10,
      timestamp: (typeof firebase !== 'undefined' && firebase.firestore) ? firebase.firestore.FieldValue.serverTimestamp() : null,
      labState: JSON.parse(JSON.stringify(s))
    };
  }

  const save = (immediate = false) => {
    if (!st) return;
    scoreState(st);
    if (cloud) cloud.queueSave(immediate);
    paintScore();
  };
  const recordTry = (key, ok) => {
    const t = st.tries[key] || (st.tries[key] = { n: 0, first: !!ok });
    t.n++;
  };
  const mistake = id => { st.mistakes[id] = (st.mistakes[id] || 0) + 1; };

  // Active time tracking
  let lastTick = Date.now(), lastInput = Date.now();
  if (typeof document !== 'undefined') {
    ['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => { lastInput = Date.now(); }, true));
    setInterval(() => {
      const now = Date.now(), gap = Math.min(30, (now - lastTick) / 1000);
      lastTick = now;
      if (!st || document.hidden || now - lastInput > 120000) return;
      st.time.lab = Math.round(((st.time.lab || 0) + gap) * 10) / 10;
    }, 5000);
  }

  // ---------- Active setup helpers ----------
  const activeMass = () => (st.setup.mode === 'mass' ? st.setup.mass : st.rig.baseMass);
  const activePosture = () => (st.setup.mode === 'mass' ? 'belly' : st.setup.posture);
  const alreadyRecorded = () => {
    const m = activeMass(), pos = activePosture(), mode = st.setup.mode;
    return st.rows.some(r => r.mode === mode && (mode === 'mass' ? r.m === m : r.posture === pos));
  };

  function resetSim() {
    if (sim && sim.history && sim.history.length > 5) {
      ui.ghosts.push(sim.history.slice());
      if (ui.ghosts.length > 3) ui.ghosts.shift();
    }
    sim = P.newSim(activeMass(), st.rig, activePosture());
    ui.rec = {};
    ui.recMsg = '';
    paintSetup();
    paintSim();
    paintRec();
    paintCharts();
    paintTrue();
  }

  function startDrop() {
    if (!sim) resetSim();
    if (sim.latched) resetSim();
    sim.running = true;
    sim.paused = false;
    paintSetup();
    paintSim();
    paintRec();
  }

  function togglePause() {
    if (!sim || !sim.running && !sim.paused) return;
    sim.paused = !sim.paused;
    sim.running = !sim.paused;
    paintSetup();
    paintSim();
  }

  function pullChuteMidAir() {
    if (!sim || !sim.running || sim.latched || sim.posture === 'chute') return;
    P.pullChute(sim, st.rig);
    paintSetup();
    paintSim();
  }

  // ---------- Frame Loop ----------
  function frame(now) {
    const rawDt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;
    if (st && sim && sim.running && !sim.paused && !sim.latched) {
      const wasLatched = sim.latched;
      P.stepSim(sim, rawDt * ui.speed);
      paintSim();
      paintCharts(true);
      if (!wasLatched && sim.latched) {
        paintSetup();
        paintRec();
        paintAsk();
      }
    }
    animId = requestAnimationFrame(frame);
  }

  // ---------- 1 Setup ----------
  function paintSetup() {
    const s = st.setup;
    document.querySelectorAll('.mode-pick .mach').forEach(b => {
      b.classList.toggle('on', b.dataset.mode === s.mode);
      b.disabled = !!(sim && sim.running);
    });
    $('ctlMass').hidden = s.mode !== 'mass';
    $('ctlPosture').hidden = s.mode !== 'posture';
    $('massSlider').value = s.mass;
    $('massSlider').disabled = !!(sim && sim.running);
    $('massVal').textContent = `${s.mass} kg`;
    $('postureLockNote').innerHTML = `Mass locked: <b>${st.rig.baseMass} kg</b>`;
    document.querySelectorAll('.pos-btn').forEach(b => {
      b.classList.toggle('on', b.dataset.pos === s.posture);
      b.disabled = !!(sim && sim.running);
    });

    const isRun = !!(sim && sim.running), isPause = !!(sim && sim.paused), isLatch = !!(sim && sim.latched);
    $('btnDrop').disabled = isRun;
    $('btnDrop').textContent = isLatch ? '🪂 Drop Again' : isPause ? '▶ Resume' : '🪂 Drop!';
    $('btnPause').disabled = !isRun && !isPause;
    $('btnPause').textContent = isPause ? '▶' : '⏸';
    $('btnChute').disabled = !(isRun && sim.posture !== 'chute' && !sim.chutePulled);
  }

  function changeSetup(patch) {
    if (sim && sim.running) return;
    Object.assign(st.setup, patch);
    resetSim();
    save();
  }

  function bindSetup() {
    document.querySelectorAll('.mode-pick .mach').forEach(b => b.addEventListener('click', () => changeSetup({ mode: b.dataset.mode })));
    $('massSlider').addEventListener('input', e => changeSetup({ mass: Number(e.target.value) }));
    document.querySelectorAll('.pos-btn').forEach(b => b.addEventListener('click', () => changeSetup({ posture: b.dataset.pos })));
    $('btnDrop').addEventListener('click', () => { if (sim && sim.paused) togglePause(); else startDrop(); });
    $('btnPause').addEventListener('click', togglePause);
    $('btnChute').addEventListener('click', pullChuteMidAir);
    $('btnReset').addEventListener('click', resetSim);
    document.querySelectorAll('.spd-btn').forEach(b => b.addEventListener('click', () => {
      ui.speed = Number(b.dataset.spd);
      document.querySelectorAll('.spd-btn').forEach(x => x.classList.toggle('on', Number(x.dataset.spd) === ui.speed));
    }));
  }

  // ---------- 2 Simulation ----------
  function paintSim() {
    if (!sim) return;
    S.render($('stage'), { sim, rig: st.rig, showDigital: tier() === 'conceptual' });
    const el = $('status');
    let msg = 'Choose settings and press Drop!', cls = '';
    if (sim.latched) {
      msg = '🔒 Terminal velocity reached! Read the dials.'; cls = 'ok';
    } else if (sim.paused) {
      msg = '⏸ Paused'; cls = 'warn';
    } else if (sim.running) {
      msg = sim.chutePulled ? '🪂 Chute open — slowing down…' : '⬇ Falling… watching forces balance';
      cls = sim.chutePulled ? 'warn' : '';
    }
    el.textContent = msg;
    el.className = `status ${cls}`;
  }

  // ---------- 3 My Data ----------
  function tablesHTML(o = {}) {
    const hi = o.hi || [], cols = o.cols || [], big = !!o.big;
    const isH = tier() === 'honors';
    const c = k => (cols.includes(k) ? 'col-on' : '');
    const mIdx = st.rows.map((r, i) => i).filter(i => st.rows[i].mode === 'mass');
    const pIdx = st.rows.map((r, i) => i).filter(i => st.rows[i].mode === 'posture');

    const mBody = mIdx.map((i, idx) => {
      const r = st.rows[i];
      return `<tr class="${hi.includes(i) ? 'row-on' : ''}"><td class="tag-cell">M${idx + 1}</td><td>${r.m}</td><td class="${c('Fg')}">${Math.round(r.Fg)}</td><td class="${c('vt')}">${fmt(r.vt, 1)}</td>${isH ? `<td class="${c('v2')}">${Math.round(r.vt * r.vt)}</td>` : ''}<td class="${c('Fd')}">${Math.round(r.Fdrag)}</td></tr>`;
    });
    if (!big) {
      for (let k = mIdx.length; k < P.NEED_MASS; k++) {
        mBody.push(`<tr class="empty"><td class="tag-cell">M${k + 1}</td><td></td><td></td><td></td>${isH ? '<td></td>' : ''}<td></td></tr>`);
      }
    }

    const pBody = pIdx.map((i, idx) => {
      const r = st.rows[i], pos = P.POSTURES[r.posture] || { short: r.posture };
      return `<tr class="${hi.includes(i) ? 'row-on' : ''}"><td class="tag-cell">P${idx + 1}</td><td>${pos.short}</td><td>${r.cdA.toFixed(2)}</td><td class="${c('vt')}">${fmt(r.vt, 1)}</td><td class="${c('Fd')}">${Math.round(r.Fdrag)}</td></tr>`;
    });
    if (!big) {
      for (let k = pIdx.length; k < P.NEED_POSTURE; k++) {
        pBody.push(`<tr class="empty"><td class="tag-cell">P${k + 1}</td><td></td><td></td><td></td><td></td></tr>`);
      }
    }

    return `
      <div class="tbl-block">
        <div class="tbl-title">⚖️ Mass Trials (Belly Arch)</div>
        <table class="tbl ${big ? 'big-tbl' : ''}">
          <thead><tr><th></th><th>m (kg)</th><th class="c-fg ${c('Fg')}">F<sub>g</sub> (N)</th><th class="c-vt ${c('vt')}">v<sub>t</sub> (m/s)</th>${isH ? `<th class="${c('v2')}">v<sub>t</sub>²</th>` : ''}<th class="c-fd ${c('Fd')}">F<sub>drag</sub> (N)</th></tr></thead>
          <tbody>${mBody.join('')}</tbody>
        </table>
      </div>
      <div class="tbl-block">
        <div class="tbl-title">🪂 Posture Trials (${st.rig.baseMass} kg)</div>
        <table class="tbl ${big ? 'big-tbl' : ''}">
          <thead><tr><th></th><th>Posture</th><th>C<sub>d</sub>·A</th><th class="c-vt ${c('vt')}">v<sub>t</sub> (m/s)</th><th class="c-fd ${c('Fd')}">F<sub>drag</sub> (N)</th></tr></thead>
          <tbody>${pBody.join('')}</tbody>
        </table>
      </div>`;
  }

  function paintRows() {
    const c = counts(st);
    $('progress').innerHTML = `<span class="${c.mass >= P.NEED_MASS ? 'done' : ''}">⚖️ ${Math.min(c.mass, P.NEED_MASS)}/${P.NEED_MASS}</span><span class="${c.posture >= P.NEED_POSTURE ? 'done' : ''}">🪂 ${Math.min(c.posture, P.NEED_POSTURE)}/${P.NEED_POSTURE}</span>`;
    $('tables').innerHTML = tablesHTML();
  }

  function paintRec() {
    const box = $('recBox');
    const callout = (cls, ico, big, small) => `<div class="callout ${cls}"><span class="ico">${ico}</span><div>${big}${small ? `<small>${small}</small>` : ''}</div></div>`;
    const c = counts(st), mode = st.setup.mode;
    const maxForMode = mode === 'mass' ? P.MAX_MASS : P.MAX_POSTURE;

    if (sim && sim.chutePulled && mode === 'mass') {
      box.innerHTML = callout('callout-done', '🪂', 'Chute pulled during Mass trial!', 'Mass trials use Belly Arch. Press Reset ↺ and drop without pulling the chute.');
      syncCalc(); return;
    }
    if (c[mode] >= maxForMode && !alreadyRecorded()) {
      const other = mode === 'mass' ? 'Posture' : 'Mass';
      box.innerHTML = callout('callout-full', '✅', `Your ${mode} table is full.`, `Switch to ${other} in 1 Setup or start Think about your data.`);
      syncCalc(); return;
    }
    if (alreadyRecorded()) {
      box.innerHTML = callout('callout-done', '🔁', 'This setup is already in your table.', mode === 'mass' ? 'Move the mass slider to a new value.' : 'Pick a different posture button.');
      syncCalc(); return;
    }
    if (!sim || !sim.latched) {
      const tip = mode === 'mass' ? P.massGuidance(st.rows, tier()) : P.postureGuidance(st.rows);
      box.innerHTML = callout('callout-info', '🪂', sim && sim.running ? 'Wait for terminal velocity to latch…' : 'Press Drop! and wait for latch.', tip);
      syncCalc(); return;
    }

    const until = ui.recUntil || 0, l = left(until);
    const inp = (k, lbl, unit, cls, fromCalc) => `<label class="rec-in ${cls}"><span>${lbl}</span><input type="text" inputmode="decimal" autocomplete="off" data-rec="${k}" value="${esc(ui.rec[k] || '')}" ${fromCalc ? 'readonly tabindex="-1" class="calc-fill" placeholder="🧮"' : ''}><span>${unit}</span></label>`;
    box.innerHTML = `
      <div class="rec-row">
        ${inp('Fg', 'F<sub>g</sub>', 'N', 'c-fg', !!desmos)}
        ${inp('vt', 'v<sub>t</sub>', 'm/s', 'c-vt', false)}
        ${inp('Fd', 'F<sub>drag</sub>', 'N', 'c-fd', false)}
        <button type="button" class="btn btn-green" id="btnAdd" ${l ? 'disabled' : ''}>${l ? `Wait ${l}` : 'Add ✓'}</button>
      </div>
      <p class="formula">F<sub>g</sub> = m × 10 m/s²${desmos ? ' (use 🧮 Calculator → 📥)' : ''} · Read v<sub>t</sub> &amp; F<sub>drag</sub> from the loupes.</p>
      ${ui.recMsg ? `<p class="miss">${ui.recMsg}</p>` : ''}`;

    box.querySelectorAll('[data-rec]').forEach(el => {
      el.addEventListener('input', () => { ui.rec[el.dataset.rec] = el.value; });
      el.addEventListener('keydown', e => { if (e.key === 'Enter') addRow(); });
    });
    $('btnAdd').addEventListener('click', addRow);
    syncCalc();
    if (l) setTimeout(paintRec, Math.min(1000, Math.max(50, until - Date.now())));
  }

  function addRow() {
    if (!sim || !sim.latched || alreadyRecorded() || left(ui.recUntil)) return;
    if (sim.chutePulled && st.setup.mode === 'mass') return;
    const m = sim.mass, pos = sim.posture, trueFg = P.calcFg(m), trueVt = sim.vtTarget;
    const fgRaw = ui.rec.Fg || '', vtRaw = ui.rec.vt || '', fdRaw = ui.rec.Fd || '';
    if (!fgRaw || !vtRaw || !fdRaw) { ui.recMsg = 'Fill in F<sub>g</sub>, v<sub>t</sub>, and F<sub>drag</sub>.'; return paintRec(); }

    const cFg = P.checkFgTyped(fgRaw, trueFg, m);
    const cVt = P.checkVt(vtRaw, trueVt, m, trueFg);
    const cFd = P.checkDrag(fdRaw, trueFg, trueVt, m);
    const key = `row_${st.rows.length + 1}`;
    if (!cFg.ok || !cVt.ok || !cFd.ok) {
      recordTry(key, false);
      const bad = !cFg.ok ? cFg : !cVt.ok ? cVt : cFd;
      mistake(bad.mistake);
      ui.recMsg = bad.msg;
      ui.misses = (ui.misses || 0) + 1;
      ui.recUntil = wait(Math.min(10, 2 + 2 * ui.misses));
      save(); return paintRec();
    }

    recordTry(key, true);
    st.rows.push({
      mode: st.setup.mode,
      m,
      posture: pos,
      cdA: P.getCdA(st.rig, pos),
      Fg: P.round(P.parseNum(fgRaw), 1),
      vt: P.round(P.parseNum(vtRaw), 1),
      Fdrag: P.round(P.parseNum(fdRaw), 1)
    });
    if (desmos && desmos.setBlank) desmos.setBlank();
    ui.rec = {}; ui.recMsg = ''; ui.misses = 0; ui.recUntil = 0;
    save(true); paintRows(); paintRec(); paintCharts(); paintAsk();
  }

  // ---------- 4 What It Shows ----------
  function paintCharts(motionOnly = false) {
    if ($('motionChart')) {
      $('motionChart').innerHTML = G.renderMotionGraph({
        mode: ui.motionMode,
        history: sim ? sim.history : [],
        ghosts: ui.ghosts,
        chutePullTime: sim ? sim.chutePullTime : null,
        latched: !!(sim && sim.latched),
        vtTarget: sim ? sim.vtTarget : 0
      });
    }
    if (!motionOnly && $('dataChart')) {
      $('dataChart').innerHTML = G.renderDataGraph({
        mode: ui.dataMode,
        rows: st.rows,
        rig: st.rig
      });
    }
    if (chartModalOpen) paintChartModal();
  }

  function openChartModal(kind, opts) {
    chartModalOpen = { kind, opts: Object.assign({}, opts, { big: true }) };
    paintChartModal();
    $('chartModal').hidden = false;
    $('chartClose').focus();
  }
  function paintChartModal() {
    if (!chartModalOpen) return;
    $('chartModalBody').innerHTML = chartModalOpen.kind === 'motion'
      ? G.renderMotionGraph(Object.assign({
          mode: ui.motionMode, history: sim ? sim.history : [], ghosts: ui.ghosts,
          chutePullTime: sim ? sim.chutePullTime : null, latched: !!(sim && sim.latched), vtTarget: sim ? sim.vtTarget : 0
        }, chartModalOpen.opts))
      : G.renderDataGraph(Object.assign({ mode: ui.dataMode, rows: st.rows, rig: st.rig }, chartModalOpen.opts));
  }
  function closeChartModal() { chartModalOpen = null; $('chartModal').hidden = true; }

  // ---------- Think about your data + Mastery Check ----------
  const nextAnalysisStep = () => {
    if (!P.tablesReady(st.rows, tier())) return null;
    for (const id of analysisSteps(tier())) {
      if (stepDone(st, id)) continue;
      if (id === 'predict' && st.pred && st.pred.val !== undefined && st.pred.val !== null) return 'test';
      return id;
    }
    return 'done';
  };

  function openThink(mode = 'analysis') {
    ui.thinkMode = mode;
    $('think').hidden = false;
    paintThink();
  }
  function closeThink() {
    $('think').hidden = true;
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    paintAsk();
    syncCalc();
  }

  const numBox = (id, sym, unit, cls) => `<label class="rec-in ${cls} big-in"><span>${sym}</span><input type="text" inputmode="decimal" autocomplete="off" class="calc-target" id="${id}" value="${esc(ui.drafts[id] || '')}"><span>${unit}</span></label>`;
  function bindNumBoxes(box, onEnter) {
    box.querySelectorAll('.calc-target').forEach(el => {
      el.addEventListener('focus', () => { ui.lastCalc = el.id; });
      el.addEventListener('input', () => { ui.drafts[el.id] = el.value; });
      el.addEventListener('keydown', e => { if (e.key === 'Enter' && onEnter) onEnter(); });
    });
  }
  const draftNum = id => P.parseNum(ui.drafts[id] || '');
  const clearDrafts = () => { ui.drafts = {}; ui.lastCalc = null; };

  function speakCurrent() {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const qBox = $('thinkBody').querySelector('.think-q');
    if (!qBox) return;
    const u = new SpeechSynthesisUtterance(qBox.innerText.replace(/\s+/g, ' ').trim());
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  }

  function paintThink() {
    const box = $('thinkBody'), t = tier();
    if (ui.thinkMode === 'mastery') return paintMastery();

    const stp = nextAnalysisStep();
    if (!stp || stp === 'done' || stp === 'test') { closeThink(); return; }
    $('thinkTitle').textContent = 'Think about your data';
    const list = analysisSteps(t);
    $('thinkStep').textContent = `Step ${list.indexOf(stp) + 1} of ${list.length}`;
    const showBack = !isLockedWait(stp);
    $('btnThinkBack').hidden = !showBack;

    // 1. Equilibrium check from Posture rows
    if (stp === 'eq') {
      const a = st.ask.eq || (st.ask.eq = {});
      const pIdx = st.rows.map((r, i) => i).filter(i => st.rows[i].mode === 'posture');
      const hi = pIdx.slice(0, 2);
      const o = { mode: 'v_a', rows: st.rows, rig: st.rig, big: true, hi };
      ui.thinkChart = { kind: 'data', opts: o };
      const l = left(a.until);
      const opts = a.order || P.shuffle(['equal', 'fg_big', 'fd_big']);
      const labels = {
        equal: 'F<sub>drag</sub> equals F<sub>g</sub>, so F<sub>net</sub> = 0 N and a = 0 m/s²',
        fg_big: 'F<sub>g</sub> is still larger than F<sub>drag</sub>, so speed keeps increasing',
        fd_big: 'F<sub>drag</sub> is larger than F<sub>g</sub>, so the skydiver floats upward'
      };
      box.innerHTML = `<div class="think-left"><div class="think-chart">${G.renderDataGraph(o)}</div></div>
        <div class="think-q">
          <div class="q-text">
            <p>Look at your <b>Posture Trials</b> at terminal velocity (${st.rig.baseMass} kg).</p>
            <p>Notice that F<sub>drag</sub> was the <b>same</b> (~${st.rig.baseMass * P.G} N) for Pencil, Belly, and Open Chute—even though v<sub>t</sub> changed!</p>
          </div>
          <p class="q-ask">Why do all postures reach the exact same drag force at terminal velocity?</p>
          ${a.streak ? `<span class="streak-pill">Streak: ${a.streak} / 2</span>` : ''}
          <div class="q-opts">${opts.map(k => `<button type="button" class="opt" data-a="${k}" ${l ? 'disabled' : ''}>${labels[k]}</button>`).join('')}</div>
          ${l ? `<p class="miss">Not quite. Look at the F<sub>drag</sub> column in your Posture table (${l}s).</p>` : ''}
          ${t === 'conceptual' ? `<div class="hint-box">💡 Hint: At terminal velocity, speed stops changing because upward air drag exactly balances downward gravity.</div>` : ''}
          <div class="big-tables">${tablesHTML({ hi, cols: ['Fd', 'vt'], big: true })}</div>
        </div>`;
      box.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => {
        if (left(a.until)) return;
        const ok = b.dataset.a === 'equal';
        recordTry('q_eq', ok);
        if (ok) {
          a.streak = (a.streak || 0) + 1;
          if (!a.missed || a.streak >= 2) { a.ok = true; save(true); paintThink(); paintAsk(); return; }
          a.order = P.shuffle(['equal', 'fg_big', 'fd_big']);
        } else {
          mistake(`q_eq_${b.dataset.a}`);
          a.missed = true; a.streak = 0; a.until = wait(5); a.order = P.shuffle(['equal', 'fg_big', 'fd_big']);
        }
        save(true); paintThink();
      }));
      if (l) setTimeout(paintThink, Math.min(1000, Math.max(50, a.until - Date.now())));
      syncCalc(); return;
    }

    // 2. Mass relationship (3 tiers!)
    if (stp === 'mass_rel') {
      const a = st.ask.mass_rel || (st.ask.mass_rel = {});
      const mIndices = st.rows.map((r, i) => i).filter(i => st.rows[i].mode === 'mass');
      const l = left(a.until);

      if (t === 'conceptual') {
        const pair = P.has4xMassPair(st.rows) || [0, mIndices.length - 1];
        const i1 = mIndices[pair[0]], i2 = mIndices[pair[1]];
        const rLo = st.rows[i1].m < st.rows[i2].m ? st.rows[i1] : st.rows[i2];
        const rHi = st.rows[i1].m < st.rows[i2].m ? st.rows[i2] : st.rows[i1];
        const o = { mode: 'v_m', rows: st.rows, rig: st.rig, big: true, hi: [i1, i2], curve: true };
        ui.thinkChart = { kind: 'data', opts: o };
        const opts = a.order || P.shuffle(['2x', '4x', 'same']);
        const labels = { '2x': 'About 2× as fast (doubled)', '4x': 'About 4× as fast', same: 'Stayed the same' };
        box.innerHTML = `<div class="think-left"><div class="think-chart">${G.renderDataGraph(o)}</div></div>
          <div class="think-q">
            <div class="q-text"><p>Compare your <b>${rLo.m} kg</b> drop (v<sub>t</sub> = ${fmt(rLo.vt)} m/s) with your <b>${rHi.m} kg</b> drop (v<sub>t</sub> = ${fmt(rHi.vt)} m/s).</p><p>The mass became <b>4× heavier</b>.</p></div>
            <p class="q-ask">What happened to the terminal speed v<sub>t</sub>?</p>
            ${a.streak ? `<span class="streak-pill">Streak: ${a.streak} / 2</span>` : ''}
            <div class="q-opts">${opts.map(k => `<button type="button" class="opt" data-a="${k}" ${l ? 'disabled' : ''}>${labels[k]}</button>`).join('')}</div>
            ${l ? `<p class="miss">Check ${fmt(rHi.vt)} ÷ ${fmt(rLo.vt)} (${l}s).</p>` : ''}
            <div class="hint-box">💡 Hint: Compare the two highlighted v<sub>t</sub> values in your table. Is ${fmt(rHi.vt)} close to 2× ${fmt(rLo.vt)} or 4× ${fmt(rLo.vt)}?</div>
            <div class="big-tables">${tablesHTML({ hi: [i1, i2], cols: ['vt'], big: true })}</div>
          </div>`;
        box.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => {
          if (left(a.until)) return;
          const ok = b.dataset.a === '2x';
          recordTry('q_mass_rel', ok);
          if (ok) {
            a.streak = (a.streak || 0) + 1;
            if (!a.missed || a.streak >= 2) { a.ok = true; save(true); paintThink(); paintAsk(); return; }
            a.order = P.shuffle(['2x', '4x', 'same']);
          } else {
            mistake(`q_mass_${b.dataset.a}`);
            a.missed = true; a.streak = 0; a.until = wait(5); a.order = P.shuffle(['2x', '4x', 'same']);
          }
          save(true); paintThink();
        }));
        if (l) setTimeout(paintThink, Math.min(1000, Math.max(50, a.until - Date.now())));
        syncCalc(); return;
      }

      if (t === 'cp') {
        const hiIdx = mIndices[mIndices.length - 1];
        const r = st.rows[hiIdx];
        const o = { mode: 'v_m', rows: st.rows, rig: st.rig, big: true, hi: [hiIdx], curve: true };
        ui.thinkChart = { kind: 'data', opts: o };
        box.innerHTML = `<div class="think-left"><div class="think-chart">${G.renderDataGraph(o)}</div></div>
          <div class="think-q">
            <div class="q-text"><p>Since F<sub>drag</sub> = k × v² balances F<sub>g</sub> at terminal velocity, we can find your skydiver's drag constant <b>k = F<sub>g</sub> ÷ v<sub>t</sub>²</b>.</p>
            <p>Use your highlighted row: <b>${r.m} kg</b> (F<sub>g</sub> = ${Math.round(r.Fg)} N, v<sub>t</sub> = ${fmt(r.vt)} m/s).</p></div>
            <p class="q-ask">Compute <b>k = F<sub>g</sub> ÷ v<sub>t</sub>²</b> in the calculator.</p>
            <div class="rec-row">${numBox('kIn', 'k', 'N/(m/s)²', 'c-vt')}<button type="button" class="btn btn-green" id="btnCheckK" ${l ? 'disabled' : ''}>${l ? `Wait ${l}` : 'Check'}</button></div>
            ${a.msg ? `<p class="miss">${a.msg}</p>` : ''}
            <div class="big-tables">${tablesHTML({ hi: [hiIdx], cols: ['Fg', 'vt'], big: true })}</div>
          </div>`;
        bindNumBoxes(box, () => $('btnCheckK').click());
        $('btnCheckK').addEventListener('click', () => {
          if (left(a.until)) return;
          const v = draftNum('kIn');
          if (v === null) { a.msg = 'Use the calculator to compute F<sub>g</sub> ÷ v<sub>t</sub>² first.'; return paintThink(); }
          const trueK = P.getK(st.rig, 'belly');
          const ok = Math.abs(v - trueK) <= Math.max(0.02, 0.06 * trueK);
          recordTry('q_mass_k', ok);
          if (ok) { a.ok = true; a.kVal = P.round(v, 3); a.msg = ''; clearDrafts(); save(true); paintThink(); paintAsk(); return; }
          mistake('q_mass_k');
          a.msg = `Check your formula: divide ${Math.round(r.Fg)} by ${fmt(r.vt)}².`;
          a.until = wait(4); save(); paintThink();
        });
        if (l) setTimeout(paintThink, Math.min(1000, Math.max(50, a.until - Date.now())));
        syncCalc(); return;
      }

      // Honors: straighten curve (choose v_t^2), pick 2 far points, slope -> k = 10 / slope
      if (!a.straight) {
        const o = { mode: 'v_m', rows: st.rows, rig: st.rig, big: true, curve: true };
        ui.thinkChart = { kind: 'data', opts: o };
        const opts = a.order || P.shuffle(['vt2', 'sqrt_m', 'inv_v']);
        const labels = { vt2: 'Graph v<sub>t</sub>² on the vertical axis vs. m', sqrt_m: 'Graph v<sub>t</sub> vs. m²', inv_v: 'Graph 1 ÷ v<sub>t</sub> vs. m' };
        box.innerHTML = `<div class="think-left"><div class="think-chart">${G.renderDataGraph(o)}</div></div>
          <div class="think-q">
            <div class="q-text"><p>Your <b>v<sub>t</sub> vs. m</b> graph curves because F<sub>drag</sub> = k · v² = m · g, so <b>v<sub>t</sub>² = (g ÷ k) · m</b>.</p></div>
            <p class="q-ask">Which graph straightens the curve into a line through the origin?</p>
            <div class="q-opts">${opts.map(k => `<button type="button" class="opt" data-a="${k}" ${l ? 'disabled' : ''}>${labels[k]}</button>`).join('')}</div>
            ${l ? `<p class="miss">Look at the equation v<sub>t</sub>² = (g ÷ k) · m (${l}s).</p>` : ''}
          </div>`;
        box.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => {
          if (left(a.until)) return;
          const ok = b.dataset.a === 'vt2';
          recordTry('q_straight', ok);
          if (ok) { a.straight = true; ui.dataMode = 'v2_m'; save(true); paintThink(); paintCharts(); }
          else { mistake('q_straight'); a.until = wait(4); a.order = P.shuffle(['vt2', 'sqrt_m', 'inv_v']); save(); paintThink(); }
        }));
        if (l) setTimeout(paintThink, Math.min(1000, Math.max(50, a.until - Date.now())));
        syncCalc(); return;
      }

      const o = { mode: 'v2_m', rows: st.rows, rig: st.rig, big: true, curve: true, pickSlope: true, selectedPts: ui.selectedPts };
      ui.thinkChart = { kind: 'data', opts: o };
      const pText = ui.selectedPts.length === 2
        ? (() => {
            const r1 = st.rows[ui.selectedPts[0]], r2 = st.rows[ui.selectedPts[1]];
            return `Picked: (${r1.m} kg, ${Math.round(r1.vt * r1.vt)}) and (${r2.m} kg, ${Math.round(r2.vt * r2.vt)})`;
          })()
        : `Click <b>2 far-apart points</b> on the v<sub>t</sub>² vs m graph (${ui.selectedPts.length}/2 picked).`;

      box.innerHTML = `<div class="think-left"><div class="think-chart" id="slopeChartWrap">${G.renderDataGraph(o)}</div></div>
        <div class="think-q">
          <div class="q-text"><p>Since v<sub>t</sub>² = (g ÷ k) · m, the slope of your line equals <b>g ÷ k</b>.</p><p>${pText}</p></div>
          <p class="q-ask">Calculate the slope, then find <b>k = 10 ÷ slope</b>.</p>
          <div class="rec-row">${numBox('slopeIn', 'slope', 'm²/(s²·kg)', 'c-a')}${numBox('kIn', 'k', 'N/(m/s)²', 'c-vt')}</div>
          <button type="button" class="btn btn-green" id="btnHonorsK" ${l || ui.selectedPts.length < 2 ? 'disabled' : ''}>${l ? `Wait ${l}` : 'Check Slope & k'}</button>
          ${a.msg ? `<p class="miss">${a.msg}</p>` : ''}
          <div class="big-tables">${tablesHTML({ hi: ui.selectedPts, cols: ['v2'], big: true })}</div>
        </div>`;
      $('slopeChartWrap').querySelectorAll('[data-pt]').forEach(pt => pt.addEventListener('click', e => {
        e.stopPropagation();
        const idx = Number(pt.dataset.pt);
        if (ui.selectedPts.includes(idx)) ui.selectedPts = ui.selectedPts.filter(x => x !== idx);
        else { if (ui.selectedPts.length >= 2) ui.selectedPts.shift(); ui.selectedPts.push(idx); }
        paintThink();
      }));
      bindNumBoxes(box, () => $('btnHonorsK').click());
      $('btnHonorsK').addEventListener('click', () => {
        if (left(a.until) || ui.selectedPts.length < 2) return;
        const r1 = st.rows[ui.selectedPts[0]], r2 = st.rows[ui.selectedPts[1]];
        if (Math.abs(r1.m - r2.m) < 60) { a.msg = 'Pick two points at least 60 kg apart for an accurate slope!'; return paintThink(); }
        const sl = draftNum('slopeIn'), kv = draftNum('kIn');
        if (sl === null || kv === null) { a.msg = 'Fill in both slope and k using the calculator.'; return paintThink(); }
        const trueSl = ((r2.vt * r2.vt) - (r1.vt * r1.vt)) / (r2.m - r1.m);
        const trueK = P.G / trueSl;
        const slOk = Math.abs(sl - trueSl) <= Math.max(0.8, 0.06 * trueSl);
        const kOk = Math.abs(kv - trueK) <= Math.max(0.02, 0.08 * trueK);
        recordTry('q_honors_k', slOk && kOk);
        if (slOk && kOk) { a.ok = true; a.kVal = P.round(kv, 3); a.msg = ''; clearDrafts(); save(true); paintThink(); paintAsk(); return; }
        mistake(!slOk ? 'q_slope' : 'q_honors_k');
        a.msg = !slOk ? 'Check slope = Δ(v<sub>t</sub>²) ÷ Δm using your two picked points.' : 'Check k = 10 ÷ slope.';
        a.until = wait(4); save(); paintThink();
      });
      if (l) setTimeout(paintThink, Math.min(1000, Math.max(50, a.until - Date.now())));
      syncCalc(); return;
    }

    // 3. Parachute & Drag Area
    if (stp === 'chute') {
      const a = st.ask.chute || (st.ask.chute = {});
      const l = left(a.until);
      const pIdx = st.rows.map((r, i) => i).filter(i => st.rows[i].mode === 'posture');
      const o = { mode: 'v_a', rows: st.rows, rig: st.rig, big: true, hi: pIdx };
      ui.thinkChart = { kind: 'data', opts: o };
      const opts = a.order || P.shuffle(['up', 'down', 'zero']);
      const labels = {
        up: 'Upward — F<sub>drag</sub> suddenly becomes bigger than F<sub>g</sub>, slowing the fall',
        down: 'Downward — gravity increases to pull the chute down',
        zero: 'Zero — speed instantly drops to 0 m/s'
      };
      box.innerHTML = `<div class="think-left"><div class="think-chart">${G.renderDataGraph(o)}</div></div>
        <div class="think-q">
          <div class="q-text"><p>Opening the chute jumps drag area by <b>16×</b>, dropping terminal speed to ¼×.</p></div>
          <p class="q-ask">In the instant the parachute opens mid-air, which way does the net force F<sub>net</sub> point?</p>
          ${a.streak ? `<span class="streak-pill">Streak: ${a.streak} / 2</span>` : ''}
          <div class="q-opts">${opts.map(k => `<button type="button" class="opt" data-a="${k}" ${l ? 'disabled' : ''}>${labels[k]}</button>`).join('')}</div>
          ${l ? `<p class="miss">Think: the jumper is moving down, and the chute slows them down (${l}s).</p>` : ''}
          ${t === 'conceptual' ? `<div class="hint-box">💡 Hint: To slow down a downward fall, the net force must push UP against gravity.</div>` : ''}
          <div class="big-tables">${tablesHTML({ hi: pIdx, cols: ['vt'], big: true })}</div>
        </div>`;
      box.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => {
        if (left(a.until)) return;
        const ok = b.dataset.a === 'up';
        recordTry('q_chute', ok);
        if (ok) {
          a.streak = (a.streak || 0) + 1;
          if (!a.missed || a.streak >= 2) { a.ok = true; save(true); paintThink(); paintAsk(); return; }
          a.order = P.shuffle(['up', 'down', 'zero']);
        } else {
          mistake(`q_chute_${b.dataset.a}`);
          a.missed = true; a.streak = 0; a.until = wait(5); a.order = P.shuffle(['up', 'down', 'zero']);
        }
        save(true); paintThink();
      }));
      if (l) setTimeout(paintThink, Math.min(1000, Math.max(50, a.until - Date.now())));
      syncCalc(); return;
    }

    // 4. Predict an untested mass
    if (stp === 'predict') {
      if (!st.pred) {
        const usedM = new Set(st.rows.filter(r => r.mode === 'mass').map(r => r.m));
        const cands = [50, 70, 90, 100, 110, 130, 140, 150].filter(m => !usedM.has(m));
        st.pred = { m: P.pick(cands) || 100 };
        save();
      }
      const mPred = st.pred.m;
      const o = { mode: 'v_m', rows: st.rows, rig: st.rig, big: true, curve: true, readX: mPred };
      ui.thinkChart = { kind: 'data', opts: o };
      const kKnown = (st.ask.mass_rel && st.ask.mass_rel.kVal) || P.getK(st.rig, 'belly');
      box.innerHTML = `<div class="think-left"><div class="think-chart">${G.renderDataGraph(o)}</div></div>
        <div class="think-q">
          <div class="q-text">
            ${st.pred.lastMsg ? `<p class="miss">${st.pred.lastMsg} Try this new mass.</p>` : ''}
            <p>You never tested <b class="c-vt">${mPred} kg</b> with Belly Arch.</p>
            <p>${t === 'conceptual' ? 'Read the purple curve on your graph at the dashed line.' : `Use your drag constant k ≈ ${P.round(kKnown, 3)} and v<sub>t</sub> = √((m × 10) ÷ k) in the calculator.`}</p>
          </div>
          <p class="q-ask">Predict the terminal velocity v<sub>t</sub> for ${mPred} kg:</p>
          <div class="rec-row">${numBox('predIn', 'v<sub>t</sub>', 'm/s', 'c-vt')}<button type="button" class="btn btn-blue" id="btnPred">Lock Prediction ▶</button></div>
          <div class="big-tables">${tablesHTML({ cols: ['vt'], big: true })}</div>
        </div>`;
      bindNumBoxes(box, () => $('btnPred').click());
      $('btnPred').addEventListener('click', () => {
        const v = draftNum('predIn');
        if (v === null || v <= 0) return;
        st.pred.val = P.round(v, 1);
        st.pred.lastMsg = '';
        clearDrafts();
        save(true);
        closeThink();
      });
      syncCalc(); return;
    }

    // 5. Honors Design a Safe Canopy
    if (stp === 'design') {
      if (!st.design) {
        st.design = { m: 120, vmax: 8 };
        save();
      }
      const d = st.design, l = left(d.until);
      const trueCdA = (d.m * P.G) / (0.5 * P.RHO * d.vmax * d.vmax);
      const o = { mode: 'v_a', rows: st.rows, rig: st.rig, big: true };
      ui.thinkChart = { kind: 'data', opts: o };
      box.innerHTML = `<div class="think-left"><div class="think-chart">${G.renderDataGraph(o)}</div></div>
        <div class="think-q">
          <div class="q-text">
            <p><b>Design a Safe Canopy:</b> A <b>${d.m} kg</b> supply pod must land no faster than <b>${d.vmax} m/s</b> (ρ = 1.2 kg/m³, g = 10 m/s²).</p>
            <p>At equilibrium: 0.5 × ρ × (C<sub>d</sub>·A) × v² = m × g.</p>
          </div>
          <p class="q-ask">Calculate the minimum drag area C<sub>d</sub>·A needed:</p>
          <div class="rec-row">${numBox('designIn', 'C<sub>d</sub>·A', 'm²', 'c-fd')}<button type="button" class="btn btn-green" id="btnDesign" ${l ? 'disabled' : ''}>${l ? `Wait ${l}` : 'Check Design'}</button></div>
          ${d.msg ? `<p class="miss">${d.msg}</p>` : ''}
          <div class="hint-box">💡 Rearrange: C<sub>d</sub>·A = (m × g) ÷ (0.5 × ρ × v²) = (${d.m} × 10) ÷ (0.6 × ${d.vmax}²).</div>
        </div>`;
      bindNumBoxes(box, () => $('btnDesign').click());
      $('btnDesign').addEventListener('click', () => {
        if (left(d.until)) return;
        const v = draftNum('designIn');
        if (v === null) return;
        const ok = Math.abs(v - trueCdA) <= Math.max(0.8, 0.05 * trueCdA);
        recordTry('q_design', ok);
        if (ok) { d.ok = true; d.val = P.round(v, 1); d.msg = ''; clearDrafts(); save(true); closeThink(); checkFinished(); return; }
        mistake('q_design');
        d.msg = `Check your formula: (${d.m} × 10) ÷ (0.5 × 1.2 × ${d.vmax}²).`;
        d.until = wait(4); save(); paintThink();
      });
      if (l) setTimeout(paintThink, Math.min(1000, Math.max(50, d.until - Date.now())));
      syncCalc(); return;
    }
  }

  function isLockedWait(stp) {
    const a = st.ask && st.ask[stp];
    return !!(a && left(a.until) > 0);
  }

  // ---------- Mastery Check ----------
  function ensureMastery() {
    if (!st.mastery || !Array.isArray(st.mastery.items) || !st.mastery.items.length) {
      st.mastery = { items: P.buildMastery(tier()), idx: 0, done: [], missed: [], review: false };
      save();
    }
    return st.mastery;
  }

  function paintMastery() {
    const box = $('thinkBody'), ms = ensureMastery();
    $('thinkTitle').textContent = 'Mastery Check';
    $('btnThinkBack').hidden = false;

    if (ms.review) {
      $('thinkStep').textContent = 'Review';
      box.innerHTML = `<div class="think-left"><div class="callout callout-done"><span class="ico">📖</span><div>Quick Review Before Retake<small>Review what you missed, then try fresh questions.</small></div></div></div>
        <div class="think-q">
          ${ms.missed.map(m => `<div class="hint-box"><b>${m.title}:</b> ${m.hint}</div>`).join('')}
          <button type="button" class="btn btn-blue" id="btnRetake">Start Fresh Retake ▶</button>
        </div>`;
      $('btnRetake').addEventListener('click', () => {
        st.mastery = { items: P.buildMastery(tier()), idx: 0, done: [], missed: [], review: false };
        clearDrafts(); save(true); paintMastery();
      });
      syncCalc(); return;
    }

    if (ms.idx >= ms.items.length) {
      if (ms.missed.length && ms.done.length < 4) {
        ms.review = true; save(); return paintMastery();
      }
      closeThink(); checkFinished(); return;
    }

    const item = ms.items[ms.idx], l = left(ms.until);
    $('thinkStep').textContent = `Question ${ms.idx + 1} of ${ms.items.length}`;
    ui.thinkChart = null;

    const diagram = `<div class="think-left"><div class="think-chart" style="cursor:default">${G.renderMasteryDiagram(item)}</div></div>`;
    let inputUI = '';
    if (item.kind === 'calc') {
      inputUI = `<div class="rec-row">${numBox('mAns', item.sym, item.unit, 'c-vt')}<button type="button" class="btn btn-green" id="btnMCheck" ${l ? 'disabled' : ''}>${l ? `Wait ${l}` : 'Submit'}</button></div>`;
    } else {
      const order = item.order || (item.order = P.shuffle(item.opts.map(o => o.k)));
      inputUI = `<div class="q-opts">${order.map(k => {
        const op = item.opts.find(x => x.k === k);
        return `<button type="button" class="opt" data-ma="${k}" ${l ? 'disabled' : ''}>${op.label}</button>`;
      }).join('')}</div>`;
    }

    box.innerHTML = `${diagram}<div class="think-q">
      <div class="q-text"><p><b>${item.title}</b></p><p>${item.prompt}</p></div>
      ${inputUI}
      ${ms.feedback ? `<p class="${ms.fbOk ? 'hint-box' : 'miss'}">${ms.feedback}</p>` : ''}
      ${ms.fbOk && item.stack ? `<div class="stack-box">${item.stack}</div>` : ''}
      ${ms.fbOk ? `<button type="button" class="btn btn-blue" id="btnMNext">Next Question ▶</button>` : ''}
    </div>`;

    if (item.kind === 'calc') {
      bindNumBoxes(box, () => $('btnMCheck').click());
      const btn = $('btnMCheck');
      if (btn) btn.addEventListener('click', () => {
        if (left(ms.until) || ms.fbOk) return;
        const v = draftNum('mAns');
        if (v === null) { ms.feedback = 'Use the calculator first.'; return paintMastery(); }
        const ok = Math.abs(v - item.ans) <= item.tol;
        recordTry(`mast_${item.id}`, ok);
        if (ok) {
          if (!ms.done.includes(item.id)) ms.done.push(item.id);
          ms.fbOk = true; ms.feedback = '✅ Correct!';
          clearDrafts(); save(true); paintMastery(); paintAsk();
        } else {
          mistake(`mast_${item.id}`);
          ms.missed.push({ title: item.title, hint: item.hint });
          ms.fbOk = false; ms.feedback = `Not quite. ${item.hint}`;
          ms.until = wait(4); save(); paintMastery();
        }
      });
    } else {
      box.querySelectorAll('[data-ma]').forEach(b => b.addEventListener('click', () => {
        if (left(ms.until) || ms.fbOk) return;
        const ok = b.dataset.ma === item.right;
        recordTry(`mast_${item.id}`, ok);
        if (ok) {
          if (!ms.done.includes(item.id)) ms.done.push(item.id);
          ms.fbOk = true; ms.feedback = '✅ Correct!';
          save(true); paintMastery(); paintAsk();
        } else {
          mistake(`mast_${item.id}`);
          ms.missed.push({ title: item.title, hint: item.hint });
          ms.fbOk = false; ms.feedback = `Not quite. ${item.hint}`;
          ms.until = wait(4); save(); paintMastery();
        }
      }));
    }

    const nxt = $('btnMNext');
    if (nxt) nxt.addEventListener('click', () => {
      ms.idx++; ms.fbOk = false; ms.feedback = '';
      save(true); paintMastery();
    });
    if (l) setTimeout(paintMastery, Math.min(1000, Math.max(50, ms.until - Date.now())));
    syncCalc();
  }

  // ---------- Ask Box in My Data (Analyze -> Predict Test -> Mastery -> Done) ----------
  function paintAsk() {
    const box = $('askBox');
    const stp = nextAnalysisStep();
    const callout = (cls, ico, big, small, btn) => `<div class="callout ${cls}"><span class="ico">${ico}</span><div>${big}${small ? `<small>${small}</small>` : ''}${btn || ''}</div></div>`;

    if (!stp) { box.innerHTML = ''; syncCalc(); return; }

    if (stp === 'test') {
      const m = st.pred.m, onIt = st.setup.mode === 'mass' && st.setup.mass === m;
      if (!onIt) {
        box.innerHTML = callout('callout-go', '🎯', `Test your prediction: ${fmt(st.pred.val)} m/s for ${m} kg.`, `Set Mass to ${m} kg in 1 Setup and drop.`, '<button type="button" class="btn btn-blue go-btn" id="btnGoTest">Set Up Test ▶</button>');
        $('btnGoTest').addEventListener('click', () => changeSetup({ mode: 'mass', mass: m }));
      } else if (!sim || !sim.latched) {
        box.innerHTML = callout('callout-go', '🎯', `Ready to test ${m} kg!`, 'Press Drop! and wait for terminal velocity.');
      } else {
        const l = left(st.pred.until);
        box.innerHTML = `<div class="callout callout-go"><span class="ico">🎯</span><div>Read the Airspeed Dial for ${m} kg:<div class="rec-row" style="margin-top:0.35rem"><label class="rec-in c-vt"><span>v<sub>t</sub></span><input type="text" inputmode="decimal" id="readTestIn" value="${esc(ui.readDraft)}"><span>m/s</span></label><button type="button" class="btn btn-green" id="btnReadTest" ${l ? 'disabled' : ''}>${l ? `Wait ${l}` : 'Verify'}</button></div>${st.pred.msg ? `<p class="miss">${st.pred.msg}</p>` : ''}</div></div>`;
        $('readTestIn').addEventListener('input', e => { ui.readDraft = e.target.value; });
        $('btnReadTest').addEventListener('click', () => {
          if (left(st.pred.until)) return;
          const x = P.parseNum(ui.readDraft);
          const c = P.checkVt(String(x), sim.vtTarget, m, P.calcFg(m));
          if (!c.ok) { mistake(c.mistake); st.pred.msg = c.msg; st.pred.until = wait(4); save(); return paintAsk(); }
          st.pred.read = P.round(x, 1); ui.readDraft = ''; st.pred.msg = '';
          const ok = Math.abs(st.pred.val - sim.vtTarget) <= Math.max(2.5, 0.06 * sim.vtTarget);
          recordTry('pred_test', ok);
          if (ok) {
            st.pred.ok = true; save(true); paintAsk(); checkFinished();
            if (nextAnalysisStep() !== 'done') openThink('analysis');
          } else {
            mistake('pred_miss');
            const usedM = new Set(st.rows.filter(r => r.mode === 'mass').map(r => r.m));
            const cands = [50, 70, 90, 100, 110, 130, 140, 150].filter(mm => mm !== m && !usedM.has(mm));
            st.pred = { m: P.pick(cands) || m, lastMsg: `The dial read ${fmt(st.pred.read)} m/s, not ${fmt(st.pred.val)} m/s.` };
            save(true); paintAsk(); openThink('analysis');
          }
        });
      }
      syncCalc(); return;
    }

    if (stp !== 'done') {
      const rem = analysisSteps(tier()).filter(id => !stepDone(st, id)).length;
      box.innerHTML = callout('callout-go', '🤔', `Tables ready! ${rem} analysis step${rem > 1 ? 's' : ''} left.`, 'Uses your own skydiving data.', '<button type="button" class="btn btn-blue go-btn" id="btnOpenThink">Analyze Data ▶</button>');
      $('btnOpenThink').addEventListener('click', () => openThink('analysis'));
      syncCalc(); return;
    }

    const mastDone = st.mastery && st.mastery.done ? st.mastery.done.length : 0;
    if (mastDone < 4) {
      box.innerHTML = callout('callout-go', '✅', 'Analysis complete! Start Mastery Check.', `${mastDone}/4 questions completed.`, '<button type="button" class="btn btn-green go-btn" id="btnOpenMast">Mastery Check ▶</button>');
      $('btnOpenMast').addEventListener('click', () => openThink('mastery'));
      syncCalc(); return;
    }

    box.innerHTML = `<div class="callout callout-full"><span class="ico">🎉</span><div>Lab Complete! (${fmt(st.bestPoints)} / 10)<small>Predicted ${fmt(st.pred.val)} m/s for ${st.pred.m} kg; dial read ${fmt(st.pred.read)} m/s.</small>${certButton()}</div></div>`;
    bindCertButtons(box);
    syncCalc();
  }

  // ---------- Calculator Integration ----------
  function setupCalc() {
    if (!window.Desmos) {
      st.calcUnavailable = true;
      $('calcHost').innerHTML = '<p class="hint" style="padding:0.5rem">Calculator offline. Type values directly.</p>';
      return;
    }
    try {
      desmos = window.Desmos.ScientificCalculator($('calcHost'), {
        degreeMode: true,
        invertedColors: document.documentElement.classList.contains('theme-dark')
      });
    } catch (e) { desmos = null; st.calcUnavailable = true; }
    $('btnUseCalc').addEventListener('click', useCalc);
    window.addEventListener('resize', () => { if (desmos && desmos.resize) desmos.resize(); });
  }

  function calcTarget() {
    if (!$('think').hidden && $('thinkBody').querySelector('.calc-target')) return 'think';
    if ($('btnAdd')) return 'Fg';
    return null;
  }

  function syncCalc() {
    const t = calcTarget(), b = $('btnUseCalc');
    if (!b) return;
    b.disabled = !desmos || !t;
    b.textContent = t === 'Fg' ? '📥 Use as Fg' : t === 'think' ? '📥 Use answer' : '📥 Use answer';
  }

  function sayCalc(msg) { $('calcMsg').hidden = !msg; $('calcMsg').textContent = msg || ''; }

  function useCalc() {
    const t = calcTarget();
    if (!desmos || !t) return;
    const work = P.readCalculator(desmos.getState());
    if (work.empty) return sayCalc('Type your calculation first.');
    if (work.unreadable) return sayCalc('Check your expression in the calculator.');
    if (t === 'Fg') {
      const m = sim ? sim.mass : activeMass();
      const prob = P.workProblem(work, { routes: [[m, P.G]], from: `${m} kg and g = 10` });
      if (prob) return sayCalc(prob);
      ui.rec.Fg = String(P.round(work.value, 1));
      sayCalc('');
      paintRec();
      return;
    }
    const prob = P.workProblem(work, {});
    if (prob) return sayCalc(prob);
    const boxes = [...$('thinkBody').querySelectorAll('.calc-target')];
    const target = boxes.find(b => b.id === ui.lastCalc) || boxes.find(b => !b.value) || boxes[0];
    if (target) {
      ui.drafts[target.id] = String(P.round(work.value, 3));
      ui.lastCalc = null;
      sayCalc('');
      if (ui.thinkMode === 'mastery') paintMastery(); else paintThink();
    }
  }

  // ---------- Certificate & Finished Modal ----------
  const finished = () => scoreState(st).done.length === 4;
  const certKind = () => (profile && (profile.preview || profile.teacher) ? 'sample' : profile && profile.guest ? 'guest' : 'real');

  function ensureCert() {
    if (!finished() || st.bestPoints < 7.5 || certKind() === 'guest') return null;
    const id = certKind() === 'sample' ? 'SAMPLE' : (cloud && cloud.studentId) || 'STUDENT';
    const code = window.Certificate.code(id, st.bestPoints);
    if (!st.cert || st.cert.code !== code) st.cert = { code, at: (st.cert && st.cert.at) || Date.now() };
    return st.cert;
  }

  async function downloadCert(btn) {
    const c = ensureCert();
    if (!c) return;
    const lbl = btn.textContent;
    btn.disabled = true; btn.textContent = 'Making certificate…';
    try {
      await window.Certificate.download({
        name: certKind() === 'sample' ? 'Sample Student' : profile.name,
        sample: certKind() === 'sample',
        best: st.bestPoints,
        honors: tier() === 'honors',
        period: profile.teacher ? 'Teacher' : (profile.period !== null && profile.period !== undefined ? `Period ${profile.period}` : ''),
        earned: c.at,
        code: c.code
      });
      btn.textContent = lbl;
    } catch (e) { btn.textContent = 'Download failed. Try again'; }
    btn.disabled = false;
    save(true);
  }

  const certButton = () => {
    if (st.bestPoints < 7.5) return '<p class="small muted">Earn at least 7.5 / 10 to unlock your certificate.</p>';
    return certKind() === 'guest'
      ? '<p class="small muted">🎓 Sign in with your @orangeusd.org account to download your certificate.</p>'
      : '<button type="button" class="btn btn-green done-cert" data-cert>📄 Download Certificate (PDF)</button>';
  };
  function bindCertButtons(root) { root.querySelectorAll('[data-cert]').forEach(b => b.addEventListener('click', () => downloadCert(b))); }

  function checkFinished() {
    const done = finished();
    $('btnCertChip').hidden = !done || st.bestPoints < 7.5 || certKind() === 'guest';
    if (done) ensureCert();
    if (done && !st.celebrated) {
      st.celebrated = true; save(true);
      $('doneScore').textContent = `${fmt(st.bestPoints)} / 10`;
      const c = counts(st);
      $('doneList').innerHTML = [
        `<li>✅ ${c.mass} Mass trials &amp; ${c.posture} Posture trials recorded</li>`,
        '<li>✅ Balanced F<sub>drag</sub> = F<sub>g</sub> in Free-Body Diagrams</li>',
        `<li>✅ Predicted ${fmt(st.pred.val)} m/s for ${st.pred.m} kg and verified it live</li>`,
        '<li>✅ Passed the Mastery Check</li>'
      ].join('');
      $('doneCert').innerHTML = certButton();
      bindCertButtons($('doneCert'));
      $('doneModal').hidden = false;
    }
  }

  function paintScore() { const el = $('scoreChip'); if (el && st) el.textContent = `${fmt(st.bestPoints || 0)} / 10`; }

  // ---------- Teacher Tools ----------
  function paintTrue() {
    const h = document.querySelector('.sim h2');
    let el = $('trueRead');
    if (!isTeacher() || !$('tShow').checked || !sim) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('span'); el.id = 'trueRead'; el.className = 'true-read'; h.insertBefore(el, $('status')); }
    el.textContent = `Fg=${Math.round(sim.Fg)}N · vt=${sim.vtTarget.toFixed(1)}m/s`;
  }

  function setupTeacher() {
    if (!isTeacher()) return;
    $('teachWrap').hidden = false;
    $('btnTeach').addEventListener('click', () => { $('teachPanel').hidden = !$('teachPanel').hidden; });
    document.addEventListener('pointerdown', e => { if (!$('teachWrap').contains(e.target)) $('teachPanel').hidden = true; });
    $('tShow').addEventListener('change', paintTrue);
    $('tView').addEventListener('change', e => { viewTier = e.target.value || null; $('tabV2M').hidden = tier() !== 'honors'; paintRows(); paintSim(); paintAsk(); });
    ['tFill', 'tQuestions', 'tReset'].forEach(id => $(id).addEventListener('click', () => { $('teachPanel').hidden = true; }));
    $('tFill').addEventListener('click', () => {
      st.rows = P.sampleRows(st.rig, tier());
      save(true); paintRows(); paintRec(); paintCharts(); paintAsk();
    });
    $('tQuestions').addEventListener('click', () => {
      if (!P.tablesReady(st.rows, tier())) $('tFill').click();
      openThink('analysis');
    });
    $('tReset').addEventListener('click', () => {
      if (!window.confirm('Start over? This clears your own copy only.')) return;
      const keep = st.rig; Object.keys(st).forEach(k => delete st[k]); Object.assign(st, newState(tier()), { rig: keep });
      ui.ghosts = []; clearDrafts(); resetSim(); paintRows(); paintCharts(); paintAsk(); save(true);
    });
  }

  // ---------- Header & Modals ----------
  function bindTools() {
    const root = document.documentElement, store = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
    const show = () => {
      $('btn-theme-toggle').textContent = root.classList.contains('theme-dark') ? '☀️' : '🌙';
      $('btnBig').classList.toggle('on', root.classList.contains('big'));
      if (window.tvFit) window.tvFit();
    };
    $('btn-theme-toggle').addEventListener('click', () => {
      root.classList.toggle('theme-dark');
      store('tvlab_theme', root.classList.contains('theme-dark') ? 'dark' : 'light');
      show(); paintSim(); paintCharts();
      if (desmos && desmos.updateSettings) desmos.updateSettings({ invertedColors: root.classList.contains('theme-dark') });
    });
    $('btnBig').addEventListener('click', () => {
      root.classList.toggle('big');
      store('tvlab_big', root.classList.contains('big') ? 'on' : 'off');
      show();
    });
    const isFull = () => !!document.fullscreenElement || (window.innerHeight >= screen.height - 2);
    const goFull = () => { if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); };
    let fsDismissed = false;
    const fsPaint = () => { $('fsBanner').hidden = fsDismissed || isFull(); $('btnFull').textContent = document.fullscreenElement ? '⛶ Exit' : '⛶ Full screen'; };
    $('btnFull').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else goFull(); });
    $('btnFsBanner').addEventListener('click', goFull);
    $('btnFsClose').addEventListener('click', () => { fsDismissed = true; fsPaint(); });
    document.addEventListener('fullscreenchange', fsPaint);
    window.addEventListener('resize', fsPaint);
    fsPaint();
    show();

    // Chart tabs & modals
    document.querySelectorAll('[data-mchart]').forEach(b => b.addEventListener('click', () => {
      ui.motionMode = b.dataset.mchart;
      document.querySelectorAll('[data-mchart]').forEach(x => x.classList.toggle('on', x === b));
      paintCharts(true);
    }));
    document.querySelectorAll('[data-dchart]').forEach(b => b.addEventListener('click', () => {
      ui.dataMode = b.dataset.dchart;
      document.querySelectorAll('[data-dchart]').forEach(x => x.classList.toggle('on', x === b));
      paintCharts();
    }));
    $('motionChart').addEventListener('click', () => openChartModal('motion', {}));
    $('dataChart').addEventListener('click', () => openChartModal('data', { curve: st.rows.length >= 3 }));
    $('thinkBody').addEventListener('click', e => {
      if (e.target.closest('.think-chart') && ui.thinkChart && !e.target.closest('[data-pt]')) {
        openChartModal(ui.thinkChart.kind, ui.thinkChart.opts);
      }
    });
    $('chartClose').addEventListener('click', closeChartModal);
    $('chartModal').addEventListener('click', e => { if (e.target.id === 'chartModal') closeChartModal(); });
    $('stage').addEventListener('click', () => { if (!document.querySelector('.sim').classList.contains('sim-full')) { document.querySelector('.sim').classList.add('sim-full'); $('simBackdrop').hidden = false; $('btnSimClose').hidden = false; } });
    const closeSimFull = () => { document.querySelector('.sim').classList.remove('sim-full'); $('simBackdrop').hidden = true; $('btnSimClose').hidden = true; };
    $('btnSimClose').addEventListener('click', closeSimFull);
    $('simBackdrop').addEventListener('click', closeSimFull);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (chartModalOpen) closeChartModal();
        if (document.querySelector('.sim').classList.contains('sim-full')) closeSimFull();
      }
    });
    $('btnDoneClose').addEventListener('click', () => { $('doneModal').hidden = true; });
    $('btnCertChip').addEventListener('click', e => downloadCert(e.currentTarget));
    $('btnThinkBack').addEventListener('click', closeThink);
    $('btnThinkSpeak').addEventListener('click', speakCurrent);
  }

  function start(s, c, prof) {
    st = s; cloud = c; profile = prof;
    if (!st.rig) st.rig = P.newRig(tier());
    $('tabV2M').hidden = tier() !== 'honors';
    bindSetup();
    bindTools();
    setupCalc();
    setupTeacher();
    resetSim();
    paintRows();
    paintAsk();
    paintCharts();
    paintScore();
    checkFinished();
    lastFrame = performance.now();
    animId = requestAnimationFrame(frame);
  }

  const TVLab = {
    start,
    newState,
    validState,
    scoreState,
    buildPayload,
    debug: () => ({
      st,
      sim: () => sim,
      tier,
      startDrop,
      pullChuteMidAir,
      openThink,
      closeThink,
      paintRows,
      paintRec,
      paintAsk,
      paintCharts,
      save
    })
  };
  if (typeof window !== 'undefined') window.TVLab = TVLab;
  if (typeof module !== 'undefined' && module.exports) module.exports = TVLab;
})();
