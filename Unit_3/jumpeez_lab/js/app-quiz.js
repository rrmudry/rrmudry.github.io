// Jumpeez Pop-Up Energy Lab — Part 5: Mastery Check (5 fresh situations, no right/wrong until finish) & Certificate.
(function () {
  const Site = window.Site, A = window.JLApp, { $ } = A, JL = window.JL, Scene = window.Scene, Lesson = window.Lesson;
  const Q = () => A.state.quiz;
  const cur = () => Q().cur;
  const item = () => cur().items[cur().i];
  const ans = () => cur().answers[cur().i] || {};
  const isNum = it => it.type === 'calc' || it.type === 'graph';

  A.certStatus = () => {
    const missing = (A.state && A.state.quizOnly) ? [] : Lesson.PARTS.filter(p => p.weight > 0 && !A.state.parts[p.id].done);
    const best = Q().best || 0;
    return { ready: !missing.length && Q().attempts.length > 0 && best >= A.CERT_PERCENT, missing, best };
  };
  A.updateCert = () => {
    const p = A.profile;
    if ((p.guest && !p.preview) || !A.certStatus().ready) return;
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
    if (!cur()) {
      const hasTrials = Array.isArray(A.state.trials) && A.state.trials.length > 0;
      const sampleTrials = [{ m_g: 5, h_m: 1.8 }, { m_g: 10, h_m: 0.9 }, { m_g: 15, h_m: 0.6 }, { m_g: 20, h_m: 0.45 }, { m_g: 25, h_m: 0.36 }];
      return Scene.heightMassGraph({
        trials: hasTrials ? A.state.trials : sampleTrials,
        plotted: 5,
        showCurve: true,
        eAvg: hasTrials ? A.state.graph.eAvg : 0.09,
        title: hasTrials ? undefined : 'Sample Trendline · Height vs. Mass (E ≈ 0.09 J)'
      });
    }
    const it = item();
    if (it.type === 'graph') {
      return Scene.heightMassGraph({
        trials: it.trials || A.state.trials,
        plotted: 5,
        showCurve: true,
        eAvg: it.E,
        title: `Mastery Check · Total Energy = ${JL.fmt(it.E, 2)} J`,
        mysteryGuide: { label: 'Mystery', h_m: it.hQuery, color: '#d97706', showMass: false }
      });
    }
    return Scene.quizProblem(it);
  };
  A.quizCtl = () => '';
  A.quizBindStage = () => {};

  A.quizEnter = () => {
    if (A.state.current === 'quiz' && cur() && isNum(item())) {
      A.ui.draft = ans().value || '';
      A.ui.work = ans().work || null;
    }
  };
  function load() { A.enter(); A.save(); A.render(); }
  function start() {
    if (A.left(Q().lockUntil)) return;
    const items = JL.buildQuiz(A.tier);
    Q().cur = { items, answers: items.map(() => null), i: 0, startedAt: Date.now() };
    load();
  }
  A.quizDraft = () => {
    if (cur() && isNum(item())) {
      cur().answers[cur().i] = { value: A.ui.draft, work: A.ui.work || null };
      A.save();
    }
  };
  A.quizCalc = () => (A.state.current === 'quiz' && cur() && isNum(item()) ? (q => (q.calc ? q : null))(JL.quizQuestion(item())) : null);
  A.quizBack = () => { if (cur() && cur().i > 0) { cur().i--; return load(); } A.openPart(A.state && A.state.quizOnly ? 'setup' : 'predict'); };

  function next() {
    const it = item(), a = ans();
    const empty = it.type === 'choice' ? !a.choice : JL.parseNum(a.value) === null;
    if (empty) { $('quizMsg').textContent = it.type === 'choice' ? 'Pick an answer first.' : 'Enter an answer first.'; return; }
    if (cur().i + 1 < cur().items.length) { cur().i++; return load(); }
    finish();
  }
  function finish() {
    const c = cur(), g = JL.gradeQuiz(c.items, c.answers);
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
    const c = cur(), it = item(), last = c.i + 1 === c.items.length;
    const top = A.top(`Mastery Check · Question ${c.i + 1} of ${c.items.length}`);
    const actions = `<p id="quizMsg" class="quiz-msg" role="alert"></p>${A.actions(`<button type="button" class="btn-primary" id="btnQuizNext">${last ? 'Finish' : 'Next ▶'}</button>`)}`;
    const q = JL.quizQuestion(it);
    if (it.type === 'choice') {
      const picked = ans().choice;
      const opts = q.options.map(o => `<button type="button" class="opt ${picked === o.id ? 'opt-picked' : ''}" data-qopt="${o.id}">${o.label}</button>`).join('');
      return top + A.title(q.ask) + `<div class="opts">${opts}</div>` + actions;
    }
    const box = q.formula ? `<p class="formula-box"><span class="formula">${q.formula}</span>${q.note ? `<span class="formula-sub">${q.note}</span>` : ''}</p>` : '';
    return top + A.title(q.ask) + box + A.answerBox(q, false, A.ui.draft) + A.fbHTML() + actions;
  }

  function resultsHTML() {
    const q = Q(), last = q.attempts[q.attempts.length - 1], s = A.scoreState(A.state);
    const g = q.last ? JL.gradeQuiz(q.last.items, q.last.answers) : null;
    const right = g ? g.results.filter(r => r.ok).map(r => JL.QUIZ_SKILLS[r.skill]) : [];
    const misses = g ? g.results.filter(r => !r.ok).map(r => `<li><strong>${JL.QUIZ_SKILLS[r.skill]}.</strong> ${r.msg}</li>`).join('') : '';
    const members = (A.state.setup && Array.isArray(A.state.setup.groupMembers)) ? A.state.setup.groupMembers.map(m => m && m.name).filter(Boolean) : [];
    const qPts = ((q.best || 0) / 100 * 4).toFixed(1);
    const gradeLine = A.state.quizOnly
      ? `<p class="grade-line">Your Mastery Check score: <strong class="nowrap">${qPts} / 4</strong> <span class="sub">(+ up to 6 pts from your group’s lab Chromebook)</span></p>`
      : `<p class="grade-line">Your grade so far: <strong class="nowrap">${s.points.toFixed(1)} / 10</strong></p>`;
    const groupLine = A.state.quizOnly
      ? '<p class="sub" style="margin-top:0.25rem;"><strong>Individual Mastery Check mode:</strong> your 0–4 quiz pts automatically combine with your group’s 0–6 lab pts in Classroom.</p>'
      : (members.length ? `<p class="sub" style="margin-top:0.25rem;"><strong>Shared lab group (6 pts):</strong> ${A.esc(members.join(', '))} <span class="sub">(each teammate takes their own 4-pt Mastery Check)</span></p>` : '');
    return `${A.top('Mastery Check · Results')}<h2 class="task-title">Mastery Check results</h2>
      <div class="score-big"><strong>${last.pct}%</strong><span>this try · best ${q.best}%</span></div>
      ${Site.graded ? gradeLine + groupLine : ''}
      ${certHTML()}
      <div class="task-body" id="readable">${right.length ? `<p><strong>✓ You showed:</strong> ${right.join(' · ')}</p>` : ''}
      ${misses ? `<p><strong>Read these before you try again:</strong></p><ul class="misses">${misses}</ul>` : ''}</div>
      ${A.actions(A.btn('btnStartQuiz', 'Retake with new situations ▶', A.certStatus().ready ? 'btn-secondary' : 'btn-primary', q.lockUntil))}`;
  }

  const introHTML = () => `${A.top('Mastery Check')}<h2 class="task-title">Mastery Check</h2>
    <div class="task-body" id="readable">
      <p><strong>5 new situations.</strong> You will read a Height vs. Mass trendline to find total mass, subtract Jumpee + rivet base mass, predict washer mass scaling, calculate PE_g, and explain real-world energy losses.</p>
      <p>You will not see right or wrong until the end. You can go back and change an answer before you finish.</p>
      <p>You can retake it with new situations. ${Site.graded ? 'Your <strong>best score</strong> counts for 4 of your 10 points.' : 'Your best score is kept in this browser.'}</p>
    </div>${certHTML()}${A.actions('<button type="button" class="btn-primary" id="btnStartQuiz">Start ▶</button>')}`;

  A.quizTask = () => {
    $('taskCard').innerHTML = window.subHTML(cur() ? questionHTML() : Q().attempts.length ? resultsHTML() : introHTML());
    A.bindCommon();
    A.on('btnStartQuiz', start);
    A.on('btnQuizNext', next);
    document.querySelectorAll('#taskCard [data-qopt]').forEach(b => b.addEventListener('click', () => {
      cur().answers[cur().i] = { choice: b.dataset.qopt };
      A.save(); A.renderTask();
    }));
    document.querySelectorAll('#taskCard [data-cert]').forEach(b => b.addEventListener('click', () => A.downloadCertificate(b)));
  };
})();
