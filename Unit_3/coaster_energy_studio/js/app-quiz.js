// Roller Coaster Energy Lab — Part 5: Mastery Check (5 dynamic situations, no right/wrong until finish) & Certificate.
(function () {
  const Site = window.Site, A = window.CEApp, { $ } = A, CE = window.CE, Scene = window.Scene, Lesson = window.Lesson;
  const Q = () => A.state.quiz;
  const cur = () => Q().cur;
  const item = () => cur().items[cur().i];
  const ans = () => cur().answers[cur().i] || {};
  const isNum = it => it.type === 'calc';

  A.certStatus = () => {
    const missing = Lesson.PARTS.filter(p => p.weight > 0 && !A.state.parts[p.id].done);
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
    if (!cur()) return Scene.quizScene({ id: 'q_bar_sum', eTotal: 100000, pe: 40000 });
    return Scene.quizScene(item());
  };

  A.quizEnter = () => {
    if (A.state.current === 'quiz' && cur() && isNum(item())) {
      A.ui.draft = ans().value || '';
      A.ui.work = ans().work || null;
    }
  };
  function load() { A.enter(); A.save(); A.render(); }
  function start() {
    if (A.left(Q().lockUntil)) return;
    const items = CE.buildQuiz(A.tier);
    Q().cur = { items, answers: items.map(() => null), i: 0, startedAt: Date.now() };
    load();
  }
  A.quizDraft = () => {
    if (cur() && isNum(item())) {
      cur().answers[cur().i] = { value: A.ui.draft, work: A.ui.work || null };
      A.save();
    }
  };
  A.quizCalc = () => (A.state.current === 'quiz' && cur() && isNum(item()) ? (q => (q.calc ? q : null))(CE.quizQuestion(item())) : null);
  A.quizBack = () => { if (cur() && cur().i > 0) { cur().i--; return load(); } A.openPart('mass'); };

  function next() {
    const it = item(), a = ans();
    const empty = it.type === 'choice' ? !a.choice : CE.parseNum(a.value) === null;
    if (empty) { $('quizMsg').textContent = it.type === 'choice' ? 'Pick an answer first.' : 'Enter an answer first.'; return; }
    if (cur().i + 1 < cur().items.length) { cur().i++; return load(); }

    const res = CE.gradeQuiz(cur().items, cur().answers);
    res.mistakes.forEach(A.recordMistake);
    const prev = Q().best || 0;
    Q().attempts.push({ n: Q().attempts.length + 1, score: res.score, total: res.total, pct: res.percent, at: Date.now(), skills: res.skills });
    Q().best = Math.max(prev, res.percent);
    Q().last = { score: res.score, total: res.total, pct: res.percent, prev, results: res.results, skills: res.skills, items: cur().items };
    Q().lockUntil = res.score < res.total ? A.wait(8) : 0;
    Q().cur = null;
    A.updateCert();
    A.save(true); A.render();
  }

  function introHTML() {
    const q = Q(), last = q.last, n = q.attempts.length;
    if (!last) {
      return `${A.top('Mastery Check · 5 situations')}
        ${A.title('Ready for the Mastery Check?')}
        <p>Five conservation of energy situations covering bar charts, intermediate hills, max height, friction thermal heat, and mass vs. speed. ${Site.graded ? 'Your best score out of 4 points counts.' : 'You will not see right or wrong until the end. You can retake it with new numbers.'}</p>
        ${A.actions('<button type="button" class="btn-primary" id="btnQuizStart">Start the Mastery Check ▶</button>')}`;
    }
    const misses = last.results.map((r, i) => (r.ok ? null : `<li><strong>${CE.QUIZ_SKILLS[r.skill]}:</strong> ${r.msg}</li>`)).filter(Boolean).join('');
    const grade = last.pct > last.prev ? (Site.graded ? `New best! Your grade rose from ${last.prev}% to ${last.pct}%.` : `Your best score is now ${last.pct}%.`)
      : last.pct === last.prev ? `Matches your best of ${q.best}%.`
      : `Your ${Site.graded ? 'grade stays at your best score,' : 'best score is still'} <strong>${q.best}%</strong>.`;
    return `${A.top(`Attempt ${n} result`)}
      <div class="score-big"><strong>${last.score} / ${last.total}</strong><span>${last.pct}%</span></div>
      <p class="grade-line">${grade}</p>
      ${certHTML()}
      ${misses ? `<div><p><strong>Look over what you missed before trying again:</strong></p><ul class="misses">${misses}</ul></div>` : '<p class="feedback fb-ok"><strong>All 5 right!</strong></p>'}
      ${A.actions(A.btn('btnQuizStart', 'Try again (new numbers) ▶', 'btn-primary', q.lockUntil))}`;
  }

  function questionHTML() {
    const c = cur(), it = item(), q = CE.quizQuestion(it), a = ans(), i = c.i, n = c.items.length;
    const body = it.type === 'choice'
      ? `<div class="opts">${q.options.map(o => `<button type="button" class="opt ${a.choice === o.id ? 'opt-picked' : ''}" data-qopt="${o.id}">${o.label}</button>`).join('')}</div>`
      : `${q.formula ? `<p class="formula-box"><span class="formula">${q.formula}</span></p>` : ''}
         ${A.answerBox(q, false, A.ui.draft)}`;
    return `${A.top(`Mastery Check · Question ${i + 1} of ${n}`)}
      ${A.title(q.ask)}${body}<p class="quiz-msg" id="quizMsg" role="alert"></p>
      ${A.actions(`<button type="button" class="btn-primary" id="btnQuizNext">${i + 1 === n ? (Site.graded ? 'Finish & Grade ▶' : 'Finish ▶') : 'Next ▶'}</button>`)}`;
  }

  A.quizTask = () => {
    $('taskCard').innerHTML = window.subHTML(cur() ? questionHTML() : introHTML());
    A.on('btnQuizStart', start);
    A.on('btnQuizNext', next);
    A.on('btnBack', A.goBack);
    A.on('btnRead', A.readAloud);
    document.querySelectorAll('#taskCard [data-cert]').forEach(b => b.addEventListener('click', () => A.downloadCertificate(b)));
    document.querySelectorAll('#taskCard [data-qopt]').forEach(b => b.addEventListener('click', () => {
      cur().answers[cur().i] = { choice: b.dataset.qopt };
      A.save(); A.quizTask();
    }));
    const input = $('answer');
    if (input && !input.readOnly) {
      input.addEventListener('input', () => { A.ui.draft = input.value; A.quizDraft(); });
      input.addEventListener('keydown', e => { if (e.key === 'Enter') next(); });
      input.focus({ preventScroll: true });
    }
  };
})();
