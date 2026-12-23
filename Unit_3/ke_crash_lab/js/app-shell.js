// Kinetic Energy Crash Lab — draws the page: the part strip, the picture (3D view + SVG layer), the controls under it,
// the student's own data table, and the task card. The data table is always on screen and is never filled in for the student.

(function () {
  const Site = window.Site, A = window.FLApp, { $, esc } = A, FL = window.FL, Lesson = window.Lesson, Scene = window.Scene;

  // ---------- Part strip + score ----------
  A.renderStrip = () => {
    const st = A.state;
    $('partStrip').hidden = !!A.mode();
    if (A.mode()) return;
    $('partStrip').innerHTML = Lesson.PARTS.map(p => {
      const open = A.isUnlocked(p.id), on = st.current === p.id;
      const pct = p.id === 'quiz' ? (st.quiz.best || 0) : Math.round(Lesson.partProgress(st, p.id, A.tier) * 100);
      const finished = p.id === 'quiz' ? st.quiz.attempts.length > 0 : st.parts[p.id].done;
      return `<button type="button" class="part-tab ${on ? 'part-on' : ''} ${finished ? 'part-done' : ''}" data-part="${p.id}" ${open ? '' : 'disabled'} ${on ? 'aria-current="step"' : ''}>
        <span class="part-name">${open ? p.icon : '🔒'} ${p.name}${finished && p.id !== 'quiz' ? ' ✓' : ''}</span>
        <span class="part-bar"><span style="width:${pct}%"></span></span></button>`;
    }).join('');
    document.querySelectorAll('#partStrip [data-part]').forEach(b => b.addEventListener('click', () => A.openPart(b.dataset.part)));
  };
  A.updateScoreChip = () => {
    const el = $('scoreChip');
    if (el && A.state) el.textContent = `${(A.state.bestPoints || 0).toFixed(1)} / 10`;
    if (!Site.graded) return;
    if (A.certStatus) $('btnCert').hidden = !(A.certStatus().ready && (!A.profile.guest || A.profile.preview));
    const btnGame = $('btnGameReward');
    if (btnGame) btnGame.hidden = !(A.certStatus && (A.certStatus().ready || (A.state && A.state.quiz && A.state.quiz.attempts && A.state.quiz.attempts.length > 0)));
  };

  // ---------- The data table: one column per trial ----------
  // Mass Test and Speed Test each have their own table; the First Crash has a two-column one. Never filled in for the student.
  const vehCell = r => `${FL.VEH[r.veh].icon}${r.crates ? ` +${r.crates}📦` : ''}`;
  const ROWS = {
    mass: [['vehicle', vehCell, ''], ['mass, m (kg)', r => r.m, 'kc-m-text'], ['energy, KE (J)', r => r.KE, 'kc-ke-text']],
    speed: [['speed, v (m/s)', r => r.v, 'kc-v-text'], ['energy, KE (J)', r => r.KE, 'kc-ke-text']],
    speedH: [['speed, v (m/s)', r => r.v, 'kc-v-text'], ['v² (m²/s²)', r => r.v2, 'kc-v-text'], ['energy, KE (J)', r => r.KE, 'kc-ke-text']]
  };
  const testNow = () => (A.state.current === 'mass' ? 'mass' : A.state.current === 'look' ? 'look' : 'speed');
  A.tableHTML = () => {
    if (A.mode()) return A.mode().table();
    const test = testNow(), rig = A.state.rig;
    if (test === 'look') {
      const D = A.state.duel || {}, cars = FL.DUEL;
      const head = `<tr><th>First crash</th>${cars.map(c => `<th>${c.icon} ${c.name}</th>`).join('')}</tr>`;
      const row = (label, get, cls) => `<tr><th class="${cls}">${label}</th>${cars.map(c => `<td>${get(c)}</td>`).join('')}</tr>`;
      return `<table class="data-table" aria-label="Your data table">${head}${row('mass, m (kg)', c => FL.fmt(c.m), 'kc-m-text')}${row('speed, v (m/s)', c => FL.fmt(c.v), 'kc-v-text')}${row('energy, KE (J)', c => (D[c.id] === undefined ? '' : FL.fmt(D[c.id])), 'kc-ke-text')}</table>`;
    }
    const n = FL.TRIALS[test][A.tier], table = A.tableOf(test), pg = A.page();
    const now = pg && (pg.kind === 'trial' || pg.kind === 'plot') && pg.test === test ? pg.n - 1 : -1;
    const cls = i => (i === now ? ' class="cell-now"' : '');
    const cols = Array.from({ length: n }, (_, i) => i);
    const fixed = test === 'mass' ? `all at ${FL.fmt(rig.v0)} m/s` : `${FL.VEH[rig.veh].icon} ${FL.fmt(FL.rigMass(rig))} kg`;
    const head = `<tr><th>Trial <span class="th-note">(${fixed})</span></th>${cols.map(i => `<th${cls(i)}>${i + 1}</th>`).join('')}</tr>`;
    const rows = test === 'mass' ? ROWS.mass : A.tier === 'honors' ? ROWS.speedH : ROWS.speed;
    const body = rows.map(([label, get, color]) => `<tr><th class="${color}">${label}</th>${cols.map(i => {
      const v = table[i] ? get(table[i]) : undefined;
      return `<td${cls(i)}>${v === undefined || v === null ? '' : typeof v === 'number' ? FL.fmt(v) : v}</td>`;
    }).join('')}</tr>`).join('');
    return `<table class="data-table" aria-label="Your data table">${head}${body}</table>`;
  };
  A.renderTable = () => { $('dataTable').innerHTML = window.subHTML(A.tableHTML()); };

  // ---------- A finished part ----------
  function doneHTML() {
    const list = Lesson.PARTS, idx = list.findIndex(p => p.id === A.state.current), next = list[idx + 1];
    return `<div class="done-card"><div class="done-mark" aria-hidden="true">✅</div>
      <h2 class="task-title">${list[idx].name} finished!</h2>
      <p>${Site.graded ? 'Your credit for this part is saved.' : 'Your work is saved in this browser.'}</p>
      <div class="task-actions">${A.backBtn()}
        <button type="button" class="btn-secondary" id="btnReview">Go through it again</button>
        ${next ? `<button type="button" class="btn-primary" data-part="${next.id}">${next.name} ▶</button>` : ''}
      </div></div>`;
  }
  const restScene = () => A.restScene();

  // ---------- Drawing ----------
  A.renderTask = () => {
    if (A.state.current === 'quiz') { A.quizTask(); A.syncCalc(); return; }
    if (A.mode()) { $('taskCard').innerHTML = window.subHTML(A.mode().task()); bindTask(); A.mode().bindTask(); return; }
    const pg = A.page(), k = A.kind();
    $('taskCard').innerHTML = window.subHTML(pg ? A.header() + k.task(pg, A.d()) : doneHTML());
    bindTask();
    if (pg && k.bindTask) k.bindTask(pg, A.d());
    A.syncCalc();
  };
  // Draws only the picture and the controls under it. A page kind with world() shows the 3D test track under a
  // see-through SVG layer (the instruments); any other page draws an SVG picture that covers the 3D view.
  A.renderStage = () => {
    if (A.stopAnim) A.stopAnim();
    const pg = A.page(), k = A.kind();
    let cfg = null, svg = '';
    if (A.mode()) {
      const M = A.mode();
      $('stageCtl').innerHTML = M.ctl(); $('stageSvg').innerHTML = M.scene();
      A.show3d(M.world()); M.bindStage();
      return;
    }
    if (A.state.current === 'quiz') { svg = A.quizScene(); $('stageCtl').innerHTML = ''; } else {
      cfg = pg ? (k.world ? k.world(pg, A.d()) : null) : A.restWorld();
      svg = pg ? k.scene(pg, A.d()) : restScene();
      $('stageCtl').innerHTML = pg && k.ctl ? k.ctl(pg, A.d()) : '';
    }
    $('stageSvg').innerHTML = svg;
    A.show3d(cfg);
    if (A.state.current === 'quiz') { if (A.quizBindStage) A.quizBindStage(); return; }
    if (pg && k.bindStage) k.bindStage(pg, A.d());
    if (pg && k.live) k.live(pg, A.d());
  };
  // Show or hide the 3D view, and keep it clear of the instrument panel
  A.show3d = cfg => {
    const W = window.World;
    $('camBar').hidden = !cfg;
    if (!cfg) { W.show(false); return; }
    W.setup(cfg);
    W.show(true);
    A.fit3d();
  };
  A.fit3d = () => {
    const stage = $('stage'), panel = $('panelRect'), box = stage.getBoundingClientRect();
    const w = panel ? panel.getBoundingClientRect().left - box.left : box.width;
    $('view3d').style.width = `${Math.max(10, w)}px`;
    const bar = $('camBar');
    bar.style.left = `${Math.max(4, w - bar.offsetWidth - 8)}px`;
    window.World.setArea({ w: Math.max(10, w), h: box.height });
  };
  window.addEventListener('resize', () => { if (window.World && window.World.S.visible) A.fit3d(); });
  A.render = () => {
    A.renderStrip();
    A.renderStage();
    A.renderTable();
    A.renderTask();
    A.updateScoreChip();
  };

  // A click on the picture, in the picture's own 760 × 520 coordinates
  A.scenePoint = e => {
    const svg = $('stageSvg').querySelector('svg');
    if (!svg || !svg.createSVGPoint) return null;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const m = svg.getScreenCTM();
    return m ? pt.matrixTransform(m.inverse()) : null;
  };
  A.onStageClick = fn => { const svg = $('stageSvg').querySelector('svg'); if (svg) svg.addEventListener('click', e => { const p = A.scenePoint(e); if (p) fn(p, e); }); };
  A.on = (id, fn) => { const el = $(id); if (el) el.addEventListener('click', fn); };

  function bindTask() {
    A.on('btnNext', () => A.advance());
    A.on('btnBack', () => A.goBack());
    A.on('btnHint', () => { A.ui.hints++; A.renderTask(); });
    A.on('btnRead', A.readAloud);
    A.on('btnReview', () => { A.part().i = 0; A.enter(); A.save(); A.render(); });
    const jump = $('stepJump');
    if (jump) {
      // Teacher preview: jumping past the trials fills in honest sample data first
      jump.addEventListener('change', e => {
        const idx = Number(e.target.value), cur = A.state.current, pg = A.pages()[idx];
        if (cur === 'mass' || cur === 'speed') {
          const n = FL.TRIALS[cur][A.tier], firstPlot = A.pages().findIndex(p => p.kind === 'plot');
          if (idx >= n) A.fillSampleData(cur, { plotAll: idx > firstPlot, deep: pg && pg.kind !== 'plot' && pg.kind !== 'axes' });
          if (pg && pg.kind === 'plot') { for (let i = 1; i < pg.n; i++) A.d(`${cur[0]}p${i}`).ok = true; A.graphOf(cur).n = pg.n - 1; delete A.d(pg.id).ok; }
        }
        A.goTo(idx);
      });
    }
    document.querySelectorAll('#taskCard [data-part]').forEach(b => b.addEventListener('click', () => A.openPart(b.dataset.part)));
    const input = $('answer');
    if (input && !input.readOnly) {
      input.addEventListener('input', () => { A.ui.draft = input.value; if (A.quizDraft) A.quizDraft(); });
      input.addEventListener('keydown', e => { if (e.key === 'Enter') { const b = $('btnCheck') || $('btnQuizNext'); if (b && !b.disabled) b.click(); } });
      if (!input.disabled) input.focus({ preventScroll: true });
    }
  }
  A.bindCommon = bindTask;

  // Small inputs used to record a measurement. Their values survive a redraw of the task card.
  A.rec = {};
  A.recInput = (key, label, unit) => `<label>${label} <input type="text" inputmode="decimal" autocomplete="off" data-rec="${key}" value="${esc(A.rec[key] || '')}" aria-label="${esc(label)}"> ${unit}</label>`;
  A.bindRec = submit => document.querySelectorAll('#taskCard [data-rec]').forEach(el => {
    el.addEventListener('input', () => { A.rec[el.dataset.rec] = el.value; });
    el.addEventListener('keydown', e => { if (e.key === 'Enter' && submit) submit(); });
  });
})();
