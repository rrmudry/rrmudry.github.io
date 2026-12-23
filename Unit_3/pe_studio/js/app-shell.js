// Gravitational Potential Energy Studio — draws the page: the part strip, the picture, controls, student data table, and task card.

(function () {
  const Site = window.Site, A = window.PEApp, { $, esc } = A, PE = window.PE, Lesson = window.Lesson, Scene = window.Scene;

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
    if (!Site.graded) return;
    const el = $('scoreChip');
    if (el && A.state) el.textContent = `${(A.state.bestPoints || 0).toFixed(1)} / 10`;
    if (A.certStatus) $('btnCert').hidden = !(A.certStatus().ready && (!A.profile.guest || A.profile.preview));
  };

  // Semantic data table with <thead> / <tbody>; filled in only from the student's measurements
  const ROWS = [
    ['height, h (m)', r => r.h, 'pe-h-text', 'x'],
    ['mass, m (kg)', r => r.m, 'pe-m-text', null],
    ['potential energy, PE_g (J)', r => r.PE, 'pe-pe-text', 'y']
  ];
  A.tableHTML = () => {
    const n = PE.TRIALS[A.tier], table = A.state.table, pg = A.page();
    const now = pg && (pg.kind === 'trial' || pg.kind === 'plot') ? pg.n - 1 : -1;
    const cls = i => (i === now ? ' class="cell-now"' : '');
    const cols = Array.from({ length: n }, (_, i) => i);
    const head = `<thead><tr><th scope="col">Trial</th>${cols.map(i => `<th scope="col"${cls(i)}>${i + 1}</th>`).join('')}</tr></thead>`;
    const graphing = A.state.current === 'graph' && !!(A.state.pg.g_axes && A.state.pg.g_axes.ok);
    const body = `<tbody>${ROWS.map(([label, get, color, axis]) => `<tr class="${graphing ? (axis ? 'row-plot' : 'row-dim') : ''}"><th scope="row" class="${color}">${graphing && axis ? `<span class="axis-chip">${axis}</span>` : ''}${label}</th>${cols.map(i => {
      const v = table[i] ? get(table[i]) : undefined;
      return `<td${cls(i)}>${v === undefined || v === null ? '' : esc(typeof v === 'number' ? PE.fmt(v) : v)}</td>`;
    }).join('')}</tr>`).join('')}</tbody>`;
    return `<table class="data-table" aria-label="Your data table">${head}${body}</table>`;
  };

  A.renderTable = () => {
    if (A.mode()) { $('dataTable').hidden = false; $('dataTable').innerHTML = window.subHTML(A.mode().table()); return; }
    const el = $('dataTable'), show = ['measure', 'graph'].includes(A.state.current);
    el.hidden = !show;
    el.innerHTML = show ? window.subHTML(A.tableHTML()) + (A.state.filled ? '<p class="ctl-note">You skipped some trials, so the lab filled them in.</p>' : '') : '';
  };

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
  const restScene = () => (A.state.current === 'graph' && A.graphScene ? A.graphScene({}) : A.labScene({ h: 0, m: 0, PE: 0 }));

  A.renderTask = () => {
    if (A.state.current === 'quiz') { A.quizTask(); A.syncCalc(); return; }
    if (A.mode()) { $('taskCard').innerHTML = window.subHTML(A.mode().task()); bindTask(); A.mode().bindTask(); return; }
    const pg = A.page(), k = A.kind();
    $('taskCard').innerHTML = window.subHTML(pg ? A.header() + k.task(pg, A.d()) : doneHTML());
    bindTask();
    if (pg && k.bindTask) k.bindTask(pg, A.d());
    A.syncCalc();
  };

  A.renderStage = () => {
    if (A.stopAnim) A.stopAnim();
    if (A.mode()) { $('stage').innerHTML = A.mode().scene(); $('stageCtl').innerHTML = window.subHTML(A.mode().ctl()); A.mode().bindStage(); return; }
    const pg = A.page(), k = A.kind();
    if (A.state.current === 'quiz') { $('stage').innerHTML = A.quizScene(); $('stageCtl').innerHTML = A.quizCtl ? A.quizCtl() : ''; if (A.quizBindStage) A.quizBindStage(); return; }
    $('stage').innerHTML = pg ? k.scene(pg, A.d()) : restScene();
    $('stageCtl').innerHTML = pg && k.ctl ? k.ctl(pg, A.d()) : '';
    if (pg && k.bindStage) k.bindStage(pg, A.d());
    if (pg && k.live) k.live(pg, A.d());
  };

  A.render = () => {
    A.renderStrip();
    A.renderStage();
    A.renderTable();
    A.renderTask();
    A.updateScoreChip();
  };

  A.scenePoint = e => {
    const svg = $('stage').querySelector('svg');
    if (!svg || !svg.createSVGPoint) return null;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const m = svg.getScreenCTM();
    return m ? pt.matrixTransform(m.inverse()) : null;
  };
  A.onStageClick = fn => { const svg = $('stage').querySelector('svg'); if (svg) svg.addEventListener('click', e => { const p = A.scenePoint(e); if (p) fn(p, e); }); };
  A.on = (id, fn) => { const el = $(id); if (el) el.addEventListener('click', fn); };

  function bindTask() {
    A.on('btnNext', () => A.advance());
    A.on('btnBack', () => A.goBack());
    A.on('btnHint', () => { A.ui.hints++; A.renderTask(); });
    A.on('btnRead', A.readAloud);
    A.on('btnReview', () => { A.part().i = 0; A.enter(); A.save(); A.render(); });
    const jump = $('stepJump');
    if (jump) {
      jump.addEventListener('change', e => {
        const idx = Number(e.target.value);
        if (A.state.current === 'graph') {
          const nTrials = PE.TRIALS[A.tier], before = A.pages().slice(0, idx).filter(p => p.kind === 'plot').length;
          if (!A.state.table || A.state.table.length < nTrials) A.fillSampleData();
          if (idx > 0) A.d('g_axes').ok = true;
          if (before >= nTrials) A.fillSampleData({ plotAll: true });
          else {
            for (let n = 1; n <= before; n++) A.d(`pl${n}`).ok = true;
            A.state.graph.n = Math.max(A.state.graph.n || 0, before);
          }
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

  A.rec = {};
  A.recInput = (key, label, unit) => `<label>${label} <input type="text" inputmode="decimal" autocomplete="off" data-rec="${key}" value="${esc(A.rec[key] || '')}" aria-label="${esc(label.replace(/<[^>]+>/g, ''))}"> ${unit}</label>`;
  A.bindRec = submit => document.querySelectorAll('#taskCard [data-rec]').forEach(el => {
    el.addEventListener('input', () => { A.rec[el.dataset.rec] = el.value; });
    el.addEventListener('keydown', e => { if (e.key === 'Enter' && submit) submit(); });
  });
})();
