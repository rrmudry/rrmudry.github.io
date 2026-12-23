// Roller Coaster Energy Lab — renders part strip, 3D stage + HUD overlay, 4-station Energy Ledger table, and task card.
(function () {
  const Site = window.Site, A = window.CEApp, { $, esc } = A, CE = window.CE, Lesson = window.Lesson, Scene = window.Scene;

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

  A.tableHTML = () => {
    const st = A.state, led = st.ledger || {}, pg = A.page();
    const curSt = pg && pg.st ? pg.st : '';
    const cols = ['A', 'B', 'C', 'D'];
    const cls = k => (k === curSt ? ' class="cell-now"' : '');
    const head = `<thead><tr><th scope="col">Station</th>${cols.map(k => `<th scope="col"${cls(k)}>${k}</th>`).join('')}</tr></thead>`;
    const rows = [
      ['height, h (m)', k => (led[k] ? CE.fmt(led[k].h, 1) : ''), ''],
      ['PE_g (J)', k => (led[k] ? CE.fmtInt(led[k].pe) : ''), 'pe-txt'],
      ['KE (J)', k => (led[k] ? CE.fmtInt(led[k].ke) : ''), 'ke-txt'],
      ['E_total (J)', k => (led[k] ? CE.fmtInt(led[k].eTotal) : ''), 'et-txt']
    ];
    const body = `<tbody>${rows.map(([lbl, get, color]) => `<tr><th scope="row" class="${color}">${lbl}</th>${cols.map(k => `<td${cls(k)}>${esc(get(k))}</td>`).join('')}</tr>`).join('')}</tbody>`;
    return `<table class="data-table" aria-label="4-Station Coaster Energy Ledger">${head}${body}</table>`;
  };

  A.renderTable = () => {
    if (A.mode()) { $('dataTable').innerHTML = window.subHTML(A.mode().table()); return; }
    const el = $('dataTable'), show = ['look', 'ledger', 'hills', 'mass'].includes(A.state.current);
    el.hidden = !show;
    el.innerHTML = show ? window.subHTML(A.tableHTML()) : '';
  };

  A.updateHud = st => {
    const box = $('stageSvg');
    if (box && A.state.current !== 'quiz') {
      box.innerHTML = Scene.hudOverlay(st || (window.Coaster3D && window.Coaster3D.state()), A.ui.label || '');
    }
  };

  function doneHTML() {
    const list = Lesson.PARTS, idx = list.findIndex(p => p.id === A.state.current), next = list[idx + 1];
    return `<div class="done-card"><div class="done-mark" aria-hidden="true">✅</div>
      <h2 class="task-title">${list[idx].name} complete!</h2>
      <p>${Site.graded ? 'Your progress is saved.' : 'Your work is saved in this browser.'}</p>
      <div class="task-actions">${A.backBtn()}
        <button type="button" class="btn-secondary" id="btnReview">Review this part</button>
        ${next ? `<button type="button" class="btn-primary" data-part="${next.id}">${next.name} ▶</button>` : ''}
      </div></div>`;
  }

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
    const pg = A.page(), k = A.kind(), isQuiz = A.state.current === 'quiz';
    if (window.Coaster3D) window.Coaster3D.setVisible(!isQuiz);
    const camBar = $('camBar');
    if (camBar) camBar.hidden = isQuiz || (window.Coaster3D && window.Coaster3D.mode !== 'gl');

    if (A.mode()) { $('stageCtl').innerHTML = window.subHTML(A.mode().ctl()); A.mode().scene(); A.mode().bindStage(); return; }
    if (isQuiz) {
      $('stageSvg').innerHTML = A.quizScene();
      $('stageCtl').innerHTML = '';
      return;
    }
    if (pg && k.scene) k.scene(pg, A.d());
    $('stageCtl').innerHTML = pg && k.ctl ? window.subHTML(k.ctl(pg, A.d())) : '<span class="ctl-note">3D Coaster Simulator Active · Drag sliders or click stations to explore</span>';
    A.updateHud();
    if (pg && k.bindStage) k.bindStage(pg, A.d());
  };

  A.render = () => {
    A.renderStrip();
    A.renderStage();
    A.renderTable();
    A.renderTask();
    A.updateScoreChip();
  };

  A.on = (id, fn) => { const el = $(id); if (el) el.addEventListener('click', fn); };

  function bindTask() {
    A.on('btnNext', () => A.advance());
    A.on('btnBack', () => A.goBack());
    A.on('btnHint', () => { A.ui.hints++; A.renderTask(); });
    A.on('btnRead', A.readAloud);
    A.on('btnReview', () => { A.part().i = 0; A.enter(); A.save(); A.render(); });
    const jump = $('stepJump');
    if (jump) jump.addEventListener('change', e => A.goTo(Number(e.target.value)));
    document.querySelectorAll('#taskCard [data-part]').forEach(b => b.addEventListener('click', () => A.openPart(b.dataset.part)));

    const input = $('answer');
    if (input && !input.readOnly) {
      input.addEventListener('input', () => { A.ui.draft = input.value; if (A.quizDraft) A.quizDraft(); });
      input.addEventListener('keydown', e => { if (e.key === 'Enter') { const b = $('btnCheck') || $('btnQuizNext'); if (b && !b.disabled) b.click(); } });
      if (!input.disabled) input.focus({ preventScroll: true });
    }
  }

  A.rec = {};
  A.recInput = (key, label, unit, sub = '', cls = '') => `<div class="rec-field${cls ? ' ' + cls : ''}"><div class="rec-field-head"><label for="rec_${key}">${label}</label>${sub ? `<span class="rec-field-sub">${sub}</span>` : ''}</div><div class="rec-field-inp"><input id="rec_${key}" type="text" inputmode="decimal" autocomplete="off" data-rec="${key}" value="${esc(A.rec[key] || '')}"><span>${unit}</span></div></div>`;
  A.bindRec = submit => document.querySelectorAll('#taskCard [data-rec]').forEach(el => {
    el.addEventListener('input', () => { A.rec[el.dataset.rec] = el.value; });
    el.addEventListener('keydown', e => { if (e.key === 'Enter' && submit) submit(); });
  });
})();
