// Potential Energy Practice — Mastery Check (5 fresh situations, interactive graphs + equations) and PDF Certificate.
(function () {
  const Site = window.Site, A = window.PEPApp, { $ } = A, PEP = window.PEP, Scene = window.Scene, SG = window.SceneGraphs, Lesson = window.Lesson;
  const Q = () => A.state.quiz;
  const cur = () => Q().cur;
  const item = () => cur().items[cur().i];
  const ans = () => cur().answers[cur().i] || (cur().answers[cur().i] = {});

  A.certStatus = () => {
    const missing = Lesson.PARTS.filter(p => p.weight > 0 && !A.state.parts[p.id].done);
    const best = Q().best || 0;
    return { ready: !missing.length && Q().attempts.length > 0 && best >= A.CERT_PERCENT, missing, best };
  };

  A.updateCert = () => {
    const p = A.profile;
    if (!p || (p.guest && !p.preview) || !A.certStatus().ready) return;
    const id = p.preview ? 'SAMPLE' : (A.cloud && A.cloud.studentId) || 'TEACHER';
    const code = window.Certificate.code(id, Q().best);
    if (A.state.cert && A.state.cert.code === code) return;
    A.state.cert = { code, at: (A.state.cert && A.state.cert.at) || Date.now() };
  };

  const certHTML = () => {
    if (!Site.graded) return '';
    const c = A.certStatus();
    if (A.profile.guest && !A.profile.preview) return '<div class="cert-box cert-wait">🎓 <strong>Certificates are for signed-in students.</strong> Sign in with your school account to earn yours.</div>';
    if (c.ready) return '<div class="cert-box cert-ready"><strong>🎓 You earned your certificate!</strong><button type="button" class="btn-primary" data-cert>📄 Download certificate (PDF)</button></div>';
    const need = c.missing.length ? `finish ${c.missing.map(p => p.name).join(', ')} and ` : '';
    return `<div class="cert-box cert-wait">🎓 <strong>Earn your certificate:</strong> ${need}score ${A.CERT_PERCENT}% or higher on the Mastery Check. Your best so far is <span class="nowrap">${c.best}%</span>.</div>`;
  };

  A.downloadCertificate = async btn => {
    A.updateCert();
    if (!A.state.cert) return;
    const label = btn.textContent, p = A.profile;
    btn.disabled = true; btn.textContent = 'Making your certificate…';
    try {
      await window.Certificate.download({
        name: p.preview ? 'Sample Student' : p.name, sample: !!p.preview, best: Q().best, honors: A.tier === 'honors',
        period: p.teacher ? 'Teacher' : (p.period !== null && p.period !== undefined) ? `Period ${p.period}` : '',
        earned: A.state.cert.at, code: A.state.cert.code
      });
      btn.textContent = label;
    } catch (e) { console.error('Certificate failed:', e); btn.textContent = 'It did not download. Try again'; }
    btn.disabled = false;
    A.save(true);
  };

  A.quizScene = () => {
    if (!cur()) return Scene.predictStretch(1, true);
    const it = item(), q = PEP.quizSpec(it), sc = it.sc, a = ans();
    if (q.mode === 'line_read' || q.mode === 'line_slope') {
      const pts = [0, 1, 2, 3, 4, 5].map(x => ({ x, y: sc.slope * x }));
      const clickedPts = q.mode === 'line_read'
        ? (a.clickedX !== undefined ? [{ x: a.clickedX, y: a.clickedY }] : [])
        : ([a.p1, a.p2].filter(p => p !== undefined).map(idx => pts[idx]).filter(Boolean));
      return SG.lineGraphSVG({
        title: 'PE_g vs. Height h (g = 10 m/s²)', xTitle: 'Height h (m)', yTitle: 'PE_g (J)',
        xMax: 5, xStep: 1, yMax: sc.slope * 5, yStep: sc.slope, points: pts,
        clickedPts, mode: q.mode === 'line_read' ? 'read' : 'slope'
      });
    }
    if (q.mode === 'bar_drag') {
      const curVal = a.val !== undefined ? a.val : sc.e1;
      return SG.barDragSVG({
        title: 'Elastic Energy Scaling (0.1 m → 0.2 m)', yMax: sc.yMax, yStep: sc.yStep,
        valA: sc.e1, labelA: '0.1 m', labelB: '0.2 m', userVal: curVal, targetVal: sc.e2, solved: false, cls: 'gr-bar-s'
      });
    }
    if (q.mode === 'fx_area') {
      const pts = [0, 0.1, 0.2, 0.3, 0.4, 0.5].map(x => ({ x, y: Math.round(sc.k * x * 100) / 100 }));
      const clickedPts = a.clickedX !== undefined ? [{ x: a.clickedX, y: a.clickedY }] : [];
      return SG.lineGraphSVG({
        title: 'Spring Force vs. Stretch (F vs. x)', xTitle: 'Stretch x (m)', yTitle: 'Force F (N)',
        xMax: sc.xMax, xStep: sc.xStep, yMax: sc.fMax, yStep: sc.fStep,
        points: pts, clickedPts, mode: 'fx_area', lineCls: 'fl-fit-s', dotCls: 'gr-dot-s'
      });
    }
    if (q.mode === 'linear_slope') {
      const pts = sc.pts.map(p => ({ x: p.x2, y: p.pe }));
      const clickedPts = [a.p1, a.p2].filter(p => p !== undefined).map(idx => pts[idx]).filter(Boolean);
      return SG.lineGraphSVG({
        title: 'Linearized Elastic Energy (PE_s vs. x²)', xTitle: 'x² (m²)', yTitle: 'PE_s (J)',
        xMax: sc.x2Max, xStep: 0.05, yMax: sc.yMax, yStep: sc.yStep, points: pts,
        clickedPts, mode: 'slope', lineCls: 'fl-fit-s', dotCls: 'gr-dot-s'
      });
    }
    if (q.mode === 'pick_dot') {
      return SG.scatterSVG({
        title: 'Rubber Band Force vs. Stretch', xTitle: 'Stretch x (m)', yTitle: 'Force F (N)',
        xMax: sc.xMax, xStep: sc.xStep, yMax: sc.fMax, yStep: sc.fStep,
        pickedLabel: a.choice,
        dots: [
          { x: sc.x, y: sc.f1, label: 'A', clickable: true, line: true, cls: 'gr-dot-g' },
          { x: sc.x, y: sc.f2, label: 'B', clickable: true, line: true, cls: 'gr-dot-s' }
        ]
      });
    }
    return Scene.forScenario(sc, {});
  };

  A.bindQuizStage = () => {
    if (!cur()) return;
    const it = item(), q = PEP.quizSpec(it), sc = it.sc, a = ans();
    if (q.mode === 'bar_drag') {
      const handle = $('dragHandle');
      if (!handle) return;
      const svg = handle.ownerSVGElement;
      const yTop = Number(handle.dataset.ymin), yBot = Number(handle.dataset.ymax);
      const yMax = sc.yMax, step = sc.yStep || 1;
      const clampVal = v => Math.max(0, Math.min(yMax, Math.round(v / step) * step));
      if (a.val === undefined) a.val = sc.e1;
      let dragging = false;
      handle.addEventListener('pointerdown', e => { dragging = true; handle.setPointerCapture(e.pointerId); });
      handle.addEventListener('pointermove', e => {
        if (!dragging) return;
        const r = svg.getBoundingClientRect();
        const svgY = ((e.clientY - r.top) / r.height) * 420;
        const frac = Math.max(0, Math.min(1, (yBot - svgY) / (yBot - yTop)));
        a.val = clampVal(frac * yMax);
        const yPx = yBot - (a.val / yMax) * (yBot - yTop);
        const rect = $('dragBarRect');
        if (rect) { rect.setAttribute('y', yPx); rect.setAttribute('height', Math.max(4, yBot - yPx)); }
        const ro = $('quizBarReadout');
        if (ro) ro.textContent = `${PEP.fmt(a.val)} J`;
      });
      const finishDrag = () => { if (dragging) { dragging = false; A.save(); A.render(); } };
      handle.addEventListener('pointerup', finishDrag);
      handle.addEventListener('pointercancel', finishDrag);
      handle.addEventListener('keydown', e => {
        if (e.key === 'ArrowUp') { e.preventDefault(); a.val = clampVal((a.val || 0) + step); A.save(); A.render(); }
        if (e.key === 'ArrowDown') { e.preventDefault(); a.val = clampVal((a.val || 0) - step); A.save(); A.render(); }
      });
    } else if (q.mode === 'line_read' || q.mode === 'fx_area' || q.mode === 'line_slope' || q.mode === 'linear_slope') {
      document.querySelectorAll('#stage [data-graph-pt]').forEach(el => {
        const tap = () => {
          const idx = Number(el.dataset.graphPt);
          const gx = Number(el.dataset.gx), gy = Number(el.dataset.gy);
          if (q.mode === 'line_slope' || q.mode === 'linear_slope') {
            if (a.p1 === undefined) a.p1 = idx;
            else if (a.p2 === undefined && a.p1 !== idx) a.p2 = idx;
            else { a.p1 = a.p2; a.p2 = idx; }
          } else {
            a.clickedX = gx; a.clickedY = gy;
          }
          A.save(); A.render();
        };
        el.addEventListener('click', tap);
        el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); } });
      });
    } else if (q.mode === 'pick_dot') {
      document.querySelectorAll('#stage [data-pick-dot]').forEach(el => {
        const tap = () => { a.choice = el.dataset.pickDot; A.save(); A.render(); };
        el.addEventListener('click', tap);
        el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); } });
      });
    }
  };

  A.quizEnter = () => {
    if (A.state.current === 'quiz' && cur()) {
      A.ui.draft = ans().value || '';
      A.ui.work = ans().work || null;
      A.ui.nums = ans().nums || [];
      A.ui.fns = ans().fns || [];
    }
  };

  function load() { A.enter(); A.save(); A.render(); }
  function start() {
    if (A.left(Q().lockUntil)) return;
    const items = PEP.buildQuiz(A.tier);
    Q().cur = { items, answers: items.map(() => ({})), i: 0, startedAt: Date.now() };
    load();
  }
  A.quizDraft = () => {
    if (cur()) {
      const a = ans();
      a.value = A.ui.draft;
      a.work = A.ui.work || null;
      a.nums = A.ui.nums || [];
      a.fns = A.ui.fns || [];
      A.save();
    }
  };
  A.quizCalc = () => (A.state.current === 'quiz' && cur() ? (q => (q.calc ? q : null))(PEP.quizSpec(item())) : null);
  A.quizBack = () => { if (cur() && cur().i > 0) { cur().i--; return load(); } A.openPart('graphs'); };

  function next() {
    const q = PEP.quizSpec(item()), a = ans();
    if (q.mode === 'pick_dot' && !a.choice) { $('quizMsg').textContent = 'Tap dot A or dot B on the graph first.'; return; }
    if (q.mode === 'bar_drag' && a.val === undefined) a.val = item().sc.e1;
    if ((q.mode === 'line_read' || q.mode === 'fx_area') && a.clickedX === undefined) { $('quizMsg').textContent = 'Click the point on the graph first.'; return; }
    if ((q.mode === 'line_slope' || q.mode === 'linear_slope') && (a.p1 === undefined || a.p2 === undefined || a.p1 === a.p2)) { $('quizMsg').textContent = 'Click 2 different points on the line first.'; return; }
    if (q.mode !== 'pick_dot' && q.mode !== 'bar_drag' && PEP.parseNum(a.value) === null) {
      $('quizMsg').textContent = q.calc && window.Desmos ? 'Use the calculator, then press "Use calculator answer".' : 'Type your answer first.';
      return;
    }
    if (cur().i + 1 < cur().items.length) { cur().i++; return load(); }
    finish();
  }

  function finish() {
    const c = cur(), g = PEP.gradeQuiz(c.items, c.answers, A.tier);
    g.mistakes.forEach(A.recordMistake);
    g.results.forEach((r, i) => A.recordTry(`quiz${Q().attempts.length + 1}_${i + 1}`, r.ok));
    Q().attempts.push({ pct: g.percent, score: g.score, total: g.total, at: Date.now(), secs: c.startedAt ? Math.round((Date.now() - c.startedAt) / 1000) : null, skills: g.skills });
    Q().best = Math.max(Q().best || 0, g.percent);
    Q().last = { items: c.items, answers: c.answers };
    Q().cur = null;
    Q().lockUntil = g.score < g.total ? A.wait(8 * (g.total - g.score)) : 0;
    A.updateCert();
    A.fresh(); A.save(true); A.render();
  }

  function questionHTML() {
    const c = cur(), last = c.i + 1 === c.items.length, q = PEP.quizSpec(item()), a = ans(), sc = item().sc;
    const top = A.top(`Mastery Check · Question ${c.i + 1} of ${c.items.length}`);
    let mid = A.convTipHTML(q.convCm) + (q.formula ? `<p class="formula-box"><span class="formula">${q.formula}</span></p>` : '');
    if (q.mode === 'bar_drag') {
      const step = sc.yStep || 1;
      const curVal = a.val !== undefined ? a.val : sc.e1;
      mid += `<div class="nudge-row">
        <button type="button" class="btn-secondary" id="btnQBarDown">− ${PEP.fmt(step)} J</button>
        <span class="graph-readout">Bar B: <strong id="quizBarReadout">${PEP.fmt(curVal)} J</strong></span>
        <button type="button" class="btn-secondary" id="btnQBarUp">+ ${PEP.fmt(step)} J</button>
      </div>`;
    } else if (q.mode === 'pick_dot') {
      mid += `<div class="graph-readout">${a.choice ? `Selected: <strong>Line ${a.choice}</strong>` : 'Tap A or B on the graph.'}</div>`;
    } else {
      if (q.mode === 'line_read' || q.mode === 'fx_area') {
        mid += `<div class="graph-readout">${a.clickedX !== undefined ? `Selected point: <strong>(${PEP.fmt(a.clickedX)}, ${PEP.fmt(a.clickedY)})</strong>` : 'Click the point on the graph.'}</div>`;
      } else if (q.mode === 'line_slope' || q.mode === 'linear_slope') {
        mid += `<div class="graph-readout">${a.p1 !== undefined && a.p2 !== undefined ? '2 points selected (Rise &amp; Run shown)' : 'Click 2 points on the line.'}</div>`;
      }
      mid += A.answerBox(q, false, A.ui.draft);
    }
    const actions = `<p id="quizMsg" class="quiz-msg" role="alert"></p>${A.actions(`<button type="button" class="btn-primary" id="btnQuizNext">${last ? 'Finish' : 'Next ▶'}</button>`)}`;
    return top + A.title(q.ask) + mid + actions;
  }

  function resultsHTML() {
    const q = Q(), last = q.attempts[q.attempts.length - 1], s = A.scoreState(A.state);
    const g = q.last ? PEP.gradeQuiz(q.last.items, q.last.answers, A.tier) : null;
    const right = g ? [...new Set(g.results.filter(r => r.ok).map(r => PEP.QUIZ_SKILLS[r.skill]))] : [];
    const misses = g ? g.results.filter(r => !r.ok).map(r => `<li><strong>${PEP.QUIZ_SKILLS[r.skill]}.</strong> ${r.msg}</li>`).join('') : '';
    return `${A.top('Mastery Check · Results')}<h2 class="task-title">Mastery Check results</h2>
      <div class="score-big"><strong>${last.pct}%</strong><span>this try · best ${q.best}%</span></div>
      ${Site.graded ? `<p class="grade-line">Your grade so far: <strong class="nowrap">${s.points.toFixed(1)} / 10</strong></p>` : ''}
      ${certHTML()}
      <div class="task-body" id="readable">${right.length ? `<p><strong>✓ You showed:</strong> ${right.join(' · ')}</p>` : ''}
      ${misses ? `<p><strong>Review these before trying again:</strong></p><ul class="misses">${misses}</ul>` : ''}</div>
      ${A.actions(A.btn('btnStartQuiz', 'Retake with new situations ▶', A.certStatus().ready ? 'btn-secondary' : 'btn-primary', q.lockUntil))}`;
  }

  const introHTML = () => `${A.top('Mastery Check')}<h2 class="task-title">Mastery Check</h2>
    <div class="task-body" id="readable">
      <p><strong>5 fresh situations:</strong> PE_g equation, PE_g graph, elastic cm → m, elastic graph/area, and Hooke's Law.</p>
      <p>You can go back and change answers before pressing <strong>Finish</strong>. ${Site.graded ? 'Your <strong>best score</strong> counts for 4 of your 10 points.' : 'Your best score is kept in this browser.'}</p>
    </div>${certHTML()}${A.actions('<button type="button" class="btn-primary" id="btnStartQuiz">Start ▶</button>')}`;

  A.quizTask = () => {
    $('taskCard').innerHTML = window.subHTML(cur() ? questionHTML() : Q().attempts.length ? resultsHTML() : introHTML());
    A.bindCommon();
    A.on('btnStartQuiz', start);
    A.on('btnQuizNext', next);
    if (cur()) {
      const sc = item().sc, a = ans(), step = (sc && sc.yStep) || 1;
      A.on('btnQBarDown', () => { a.val = Math.max(0, (a.val ?? sc.e1) - step); A.save(); A.render(); });
      A.on('btnQBarUp', () => { a.val = Math.min(sc.yMax, (a.val ?? sc.e1) + step); A.save(); A.render(); });
    }
    document.querySelectorAll('#taskCard [data-cert]').forEach(b => b.addEventListener('click', () => A.downloadCertificate(b)));
  };
})();
