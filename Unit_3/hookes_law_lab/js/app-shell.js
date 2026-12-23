// Rubber Band Stretch Lab — draws the part strip, stage, semantic data table, and task card.
(function () {
  const Site = window.Site, A = window.HLApp, { $, esc } = A, HL = window.HL, Lesson = window.Lesson, Scene = window.Scene;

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

  // Semantic 1-band data table + compact 2-band (and Honors series) strip below it
  A.tableHTML = () => {
    const st = A.state, sc = st.setup.scaleMax || 10, tg = HL.targetsFor(sc);
    const t1 = st.table1 || [], t2 = st.table2 || [], ts = st.series || [], pg = A.page();
    const now1 = pg && (pg.kind === 'trial1' || pg.kind === 'plot') ? pg.n - 1 : -1;
    const cls = i => (i === now1 ? ' class="cell-now"' : '');
    const cols = [0, 1, 2, 3, 4];
    const head = `<thead><tr><th scope="col">1-Band Trial</th>${cols.map(i => `<th scope="col"${cls(i)}>${i + 1} (${HL.fmt(tg.one[i])} N)</th>`).join('')}</tr></thead>`;
    const graphing = st.current === 'graph' && !!(st.pg.g_axes && st.pg.g_axes.ok);
    const rows = [
      ['stretch, x (m)', i => (t1[i] ? t1[i].x_m : undefined), 'hl-x-text', 'x'],
      ['force, F_1 (N)', i => (t1[i] ? t1[i].F : undefined), 'hl-F-text', 'y']
    ];
    const body = `<tbody>${rows.map(([label, get, color, axis]) => `<tr class="${graphing ? (axis ? 'row-plot' : 'row-dim') : ''}"><th scope="row" class="${color}">${graphing && axis ? `<span class="axis-chip">${axis}</span>` : ''}${label}</th>${cols.map(i => {
      const v = get(i);
      return `<td${cls(i)}>${v === undefined || v === null ? '' : esc(typeof v === 'number' ? HL.fmt(v) : v)}</td>`;
    }).join('')}</tr>`).join('')}</tbody>`;

    const t2Items = tg.two.map((f, i) => {
      const r = t2[i];
      const hot = pg && pg.kind === 'trial2' && pg.n - 1 === i ? 'strip-now' : '';
      return `<span class="strip-item ${hot}">${HL.fmt(f)} N → ${r ? `${HL.fmt(r.x_m)} m` : '?'}</span>`;
    }).join(' · ');
    const sStrip = A.tier === 'honors' && (ts.length || (pg && (pg.kind === 'seriesL0' || pg.kind === 'seriesTrial')))
      ? `<div class="table-strip"><strong class="hl-k-text">End-to-End:</strong> ${tg.series.map((f, i) => {
        const r = ts[i];
        const hot = pg && pg.kind === 'seriesTrial' && pg.n - 1 === i ? 'strip-now' : '';
        return `<span class="strip-item ${hot}">${HL.fmt(f)} N → ${r ? `${HL.fmt(r.x_m)} m` : '?'}</span>`;
      }).join(' · ')}</div>`
      : '';

    return `<table class="data-table" aria-label="Your 1-band rubber band data table">${head}${body}</table>`
      + `<div class="table-strip"><strong class="hl-F2-text">2-Band Side-by-Side:</strong> ${t2Items}</div>${sStrip}`;
  };

  A.renderTable = () => {
    if (A.mode()) { $('dataTable').hidden = false; $('dataTable').innerHTML = window.subHTML(A.mode().table()); return; }
    const el = $('dataTable'), show = ['measure', 'graph'].includes(A.state.current);
    el.hidden = !show;
    el.innerHTML = show ? window.subHTML(A.tableHTML()) : '';
  };

  function doneHTML() {
    const list = Lesson.PARTS, idx = list.findIndex(p => p.id === A.state.current), next = list[idx + 1];
    return `<div class="done-card"><div class="done-mark" aria-hidden="true">✅</div>
      <h2 class="task-title">${list[idx].name} finished!</h2>
      <p>${Site.graded ? 'Your work for this part is saved.' : 'Your work is saved in this browser.'}</p>
      <div class="task-actions">${A.backBtn()}
        <button type="button" class="btn-secondary" id="btnReview">Go through it again</button>
        ${next ? `<button type="button" class="btn-primary" data-part="${next.id}">${next.name} ▶</button>` : ''}
      </div></div>`;
  }
  const restScene = () => (A.state.current === 'graph' && A.graphScene ? A.graphScene({}) : Scene.pullScene({ L0: A.state.setup.L0 || 7.6, scaleMax: A.state.setup.scaleMax || 10, targetX: 8 }));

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
    if (A.mode()) { $('stage').innerHTML = A.mode().scene(); $('stageCtl').innerHTML = window.subHTML(A.mode().ctl()); A.mode().bindStage(); return; }
    const pg = A.page(), k = A.kind();
    if (A.state.current === 'quiz') { $('stage').innerHTML = A.quizScene(); $('stageCtl').innerHTML = A.quizCtl ? A.quizCtl() : ''; if (A.quizBindStage) A.quizBindStage(); return; }
    $('stage').innerHTML = pg ? k.scene(pg, A.d()) : restScene();
    $('stageCtl').innerHTML = pg && k.ctl ? k.ctl(pg, A.d()) : '';
    if (pg && k.bindStage) k.bindStage(pg, A.d());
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
          if (!A.state.table1 || A.state.table1.length < 5) A.fillSampleData({ markMeasureDone: true });
          const before = A.pages().slice(0, idx).filter(p => p.kind === 'plot').length;
          if (idx > 0) A.d('g_axes').ok = true;
          if (before >= 5) A.fillSampleData({ markMeasureDone: true, plotAll: true });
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
  A.recInput = (key, label, unit, sub = '') => `<div class="rec-field"><div class="rec-field-head"><label for="rec_${key}">${label}</label>${sub ? `<span class="rec-field-sub">${sub}</span>` : ''}</div><div class="rec-field-inp"><input id="rec_${key}" type="text" inputmode="decimal" autocomplete="off" data-rec="${key}" value="${esc(A.rec[key] || '')}"><span>${unit}</span></div></div>`;
  A.bindRec = submit => document.querySelectorAll('#taskCard [data-rec]').forEach(el => {
    el.addEventListener('input', () => { A.rec[el.dataset.rec] = el.value; });
    el.addEventListener('keydown', e => { if (e.key === 'Enter' && submit) submit(); });
  });
})();
