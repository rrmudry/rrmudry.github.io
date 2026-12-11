// Jumpeez Pop-Up Energy Lab — shared state, credit, step navigation, wait timers, and task-card helpers.
(function () {
  if (typeof document !== 'undefined') document.addEventListener('contextmenu', e => e.preventDefault());
  const $ = id => document.getElementById(id);
  const JL = window.JL, Lesson = window.Lesson;
  const esc = s => String(s === null || s === undefined ? '' : s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const A = window.JLApp = { $, esc, kinds: {}, state: null, cloud: null, profile: null, tier: null, CERT_PERCENT: 75 };
  A.ui = { fb: null, draft: '', work: null, hints: 0 };

  A.newState = () => {
    const parts = {};
    Lesson.PARTS.filter(p => p.id !== 'quiz').forEach(p => { parts[p.id] = { i: 0, far: 0, done: false }; });
    return {
      v: 2,
      tier: null,
      current: 'setup',
      quizOnly: false,
      setup: { safety: [false, false, false], team: '', groupMembers: [], m_jumpee_g: null, m_screw_g: null, m_washer_g: null, m_base_g: null },
      prediction: null,
      parts,
      pg: {},
      trials: [],
      graph: { plotted: 0, eAvg: null },
      mysteries: { A: null, B: null, C: null },
      quiz: { best: 0, attempts: [], cur: null, last: null, lockUntil: 0 },
      mistakes: {},
      tries: {},
      time: {},
      calcUnavailable: false,
      bestPoints: 0,
      savedAt: 0
    };
  };
  A.validState = s => !!(s && s.v === 2 && s.parts && s.parts.setup && s.quiz && s.pg && typeof s.current === 'string');

  // Import a lab group's shared Parts 1-4 data into the signed-in student's own state so they can
  // pick up right where the group left off and complete the Mastery Check individually.
  A.importGroupData = groupDoc => {
    if (!groupDoc || !groupDoc.sharedState || !A.state) return false;
    const src = JSON.parse(JSON.stringify(groupDoc.sharedState));
    const st = A.state;
    const clone = v => JSON.parse(JSON.stringify(v));
    if (src.setup && typeof src.setup === 'object') {
      st.setup = Object.assign(A.newState().setup, clone(src.setup));
    }
    if (src.prediction !== undefined) st.prediction = src.prediction;
    if (src.parts && typeof src.parts === 'object') {
      Lesson.PARTS.filter(p => p.id !== 'quiz').forEach(p => {
        if (src.parts[p.id]) st.parts[p.id] = Object.assign({ i: 0, far: 0, done: false }, clone(src.parts[p.id]));
      });
    }
    if (src.pg && typeof src.pg === 'object') st.pg = clone(src.pg);
    if (Array.isArray(src.trials)) st.trials = clone(src.trials);
    if (src.graph && typeof src.graph === 'object') st.graph = Object.assign({ plotted: 0, eAvg: null }, clone(src.graph));
    if (src.mysteries && typeof src.mysteries === 'object') st.mysteries = Object.assign({ A: null, B: null, C: null }, clone(src.mysteries));

    // Ensure the signed-in student is recorded in their own copy of groupMembers
    const myId = (A.cloud && A.cloud.studentId) || 'student';
    const myName = (A.profile && A.profile.name) || myId;
    if (!Array.isArray(st.setup.groupMembers)) st.setup.groupMembers = [];
    const hasMe = st.setup.groupMembers.some(m => m && (
      String(m.studentId || '').toLowerCase() === String(myId).toLowerCase() ||
      String(m.name || '').trim().toLowerCase() === String(myName).trim().toLowerCase()
    ));
    if (!hasMe && myName) {
      st.setup.groupMembers.push({ studentId: String(myId), name: myName, isPrimary: false, rosterVerified: true });
    }
    if (!st.pg.s_team) st.pg.s_team = {};
    st.pg.s_team.ok = true;
    st.quizOnly = false;
    st.importedFrom = {
      leaderId: String(groupDoc.leaderId || ''),
      leaderName: String(groupDoc.leaderName || ''),
      teamName: String(groupDoc.teamName || ''),
      at: Date.now()
    };

    // Jump straight to where the group left off (or Mastery Check if Parts 1-4 are done)
    const order = ['setup', 'measure', 'graph', 'predict'];
    const nextOpen = order.find(id => !(st.parts[id] && st.parts[id].done));
    if (!nextOpen) {
      st.current = 'quiz';
    } else {
      st.current = nextOpen;
      const pLen = Lesson.pages(nextOpen, A.tier).length;
      const curIdx = st.parts[nextOpen] ? (st.parts[nextOpen].i || 0) : 0;
      st.parts[nextOpen].i = Math.min(Math.max(0, curIdx), Math.max(0, pLen - 1));
      // If group hadn't moved past s_team yet, step to safety check
      if (nextOpen === 'setup' && st.parts.setup.i === 0) {
        st.parts.setup.i = 1;
        st.parts.setup.far = Math.max(st.parts.setup.far || 0, 1);
      }
    }

    A.ui.fb = null;
    if (A.enter) A.enter();
    A.save(true);
    if (A.render) A.render();
    return true;
  };

  A.scoreState = (st, forTier) => {
    const tier = forTier || A.tier || st.tier || 'cp';
    const earned = Math.round(Lesson.earnedPoints(st, tier) * 10) / 10;
    st.bestPoints = Math.max(st.bestPoints || 0, earned);
    const req = Lesson.PARTS.filter(p => p.weight > 0);
    const guidedPoints = Math.round(req.reduce((s, p) => s + p.weight * Lesson.partProgress(st, p.id, tier), 0) * 10) / 10;
    const quizPoints = Math.round((((st.quiz && st.quiz.best) || 0) / 100 * 4) * 10) / 10;
    const done = req.filter(p => st.parts[p.id] && st.parts[p.id].done).map(p => p.id);
    if ((st.quiz.attempts || []).length) done.push('quiz');
    const last = st.quiz.attempts[st.quiz.attempts.length - 1];
    const tries = Object.values(st.tries || {});
    return {
      points: st.bestPoints,
      guidedPoints,
      quizPoints,
      quizOnly: !!st.quizOnly,
      percentage: Math.round(st.bestPoints * 10),
      progress: Object.fromEntries(req.map(p => [p.id, Math.round(Lesson.partProgress(st, p.id, tier) * 100)])),
      done,
      required: req.length + 1,
      quizBest: st.quiz.best || 0,
      quizHistory: st.quiz.attempts.map(a => a.pct),
      skills: last ? last.skills : {},
      mistakes: st.mistakes,
      calcUnavailable: !!st.calcUnavailable,
      cert: st.cert || null,
      questions: tries.length,
      firstTry: tries.length ? Math.round((100 * tries.filter(t => t.first).length) / tries.length) : null,
      minutes: Math.round(Object.values(st.time || {}).reduce((s, v) => s + v, 0) / 60)
    };
  };

  A.save = immediate => {
    A.scoreState(A.state);
    if (A.cloud) A.cloud.queueSave(immediate);
    if (A.updateScoreChip) A.updateScoreChip();
  };

  A.recordMistake = id => { if (id && id !== 'blank') A.state.mistakes[id] = (A.state.mistakes[id] || 0) + 1; };
  A.recordTry = (key, ok) => { const t = A.state.tries[key] || (A.state.tries[key] = { n: 0, first: !!ok }); t.n++; };

  // ---------- Wait timers ----------
  A.fast = typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]fast\b/.test(location.search);
  A.wait = secs => Date.now() + secs * (A.fast ? 50 : 1000);
  A.left = until => { const ms = (until || 0) - Date.now(); return ms > 0 && ms < 120000 ? Math.ceil(ms / 1000) : 0; };
  A.btn = (id, label, cls = 'btn-primary', until = 0, attrs = '') => {
    const left = A.left(until);
    return `<button type="button" class="${cls}" id="${id}" ${attrs} ${left ? `disabled data-until="${until}" data-label="${esc(label)}"` : ''}>${label}${left ? ` (${left})` : ''}</button>`;
  };
  if (typeof setInterval !== 'undefined' && typeof document !== 'undefined') {
    setInterval(() => document.querySelectorAll('[data-until]').forEach(b => {
      const left = A.left(Number(b.dataset.until));
      if (left) { b.textContent = `${b.dataset.label} (${left})`; return; }
      b.disabled = false; b.textContent = b.dataset.label; b.removeAttribute('data-until');
    }), 250);

    let lastTick = Date.now(), lastInput = Date.now();
    ['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => { lastInput = Date.now(); }, true));
    setInterval(() => {
      const now = Date.now(), gap = Math.min(30, (now - lastTick) / 1000);
      lastTick = now;
      if (!A.state || document.hidden || now - lastInput > 120000) return;
      const key = A.state.current === 'quiz' ? 'quiz' : (A.page() ? A.page().id : null);
      if (key) A.state.time[key] = Math.round(((A.state.time[key] || 0) + gap) * 10) / 10;
    }, 5000);
  }

  // ---------- Navigation ----------
  A.part = () => A.state.parts[A.state.current];
  A.pages = () => Lesson.pages(A.state.current, A.tier);
  A.page = () => (A.state.current === 'quiz' || !A.part() || A.part().i >= A.pages().length ? null : A.pages()[A.part().i]);
  A.d = id => { const k = id || A.page().id; return A.state.pg[k] || (A.state.pg[k] = {}); };
  A.kind = () => { const pg = A.page(); return pg ? A.kinds[pg.kind] : null; };
  A.partName = id => Lesson.PARTS.find(p => p.id === id).name;

  const unlockedAll = () => A.profile && ((A.profile.teacher && !A.profile.simStudent) || A.profile.preview);
  A.isUnlocked = id => {
    if (unlockedAll()) return true;
    if (id === 'quiz' && A.state && A.state.quizOnly) return true;
    const list = Lesson.PARTS, idx = list.findIndex(p => p.id === id);
    return idx === 0 || !!(A.state.parts[list[idx - 1].id] && A.state.parts[list[idx - 1].id].done);
  };

  A.fillSampleData = (opts = {}) => {
    if (!unlockedAll()) return;
    const st = A.state, tier = A.tier;
    const s = JL.sampleData();
    if (!st.setup.m_base_g || opts.force) st.setup = { ...s.setup, groupMembers: (s.setup.groupMembers || []).map(m => ({ ...m })) };
    A.d('s_team').ok = true;
    if (!st.prediction) st.prediction = 'lower';
    if (!st.trials || st.trials.length < 5 || opts.force) st.trials = s.trials.map(r => ({ ...r }));
    st.parts.setup.done = true; st.parts.setup.far = Lesson.pages('setup', tier).length;
    if (opts.markMeasureDone) {
      st.parts.measure.done = true; st.parts.measure.far = Lesson.pages('measure', tier).length;
    }
    if (opts.plotAll) {
      A.d('g_pe').ok = true;
      A.d('g_axes').ok = true;
      for (let n = 1; n <= 5; n++) A.d(`g_p${n}`).ok = true;
      st.graph.plotted = 5;
      st.graph.eAvg = JL.avgEnergy(st.trials);
    }
  };

  A.fresh = () => {
    A.ui = { fb: null, draft: '', work: null, hints: A.tier === 'conceptual' ? 1 : 0 };
    A.rec = {};
    if (A.clearCalc) A.clearCalc();
  };
  A.enter = () => {
    A.fresh();
    if (A.resetCalcPref) A.resetCalcPref();
    const pg = A.page(), k = A.kind();
    if (pg && k && k.enter) k.enter(pg, A.d());
    if (A.quizEnter) A.quizEnter();
  };
  A.goTo = i => { const p = A.part(); p.far = Math.max(p.far || 0, i); p.i = i; A.enter(); A.save(); A.render(); };
  A.advance = () => {
    const p = A.part(), n = A.pages().length;
    if (p.i + 1 < n) return A.goTo(p.i + 1);
    p.far = n; p.i = n; p.done = true;
    A.fresh(); A.save(true); A.render();
  };
  const previousPart = () => { const list = Lesson.PARTS, idx = list.findIndex(x => x.id === A.state.current); return idx > 0 ? list[idx - 1].id : null; };
  A.canBack = () => !(A.ui.fb && A.ui.fb.bad) && (!!previousPart() || (A.part() && A.part().i > 0));
  A.goBack = () => {
    if (A.state.current === 'quiz') return A.quizBack();
    const p = A.part();
    if (p.i === 0) return A.openPart(previousPart());
    p.i = Math.min(p.i, A.pages().length) - 1;
    A.enter(); A.save(); A.render();
  };
  A.openPart = id => {
    if (!id || !A.isUnlocked(id)) return;
    A.state.current = id;
    if ((id === 'graph' || id === 'predict') && unlockedAll() && (!A.state.trials || A.state.trials.length < 5)) {
      A.fillSampleData({ markMeasureDone: true, plotAll: id === 'predict' });
    }
    A.enter(); A.save(); A.render();
  };

  // ---------- Task card helpers ----------
  const READ = '<button type="button" class="btn-read" id="btnRead" title="Read this page out loud">🔊 Read to me</button>';
  A.top = label => {
    const canJump = unlockedAll() && A.state.current !== 'quiz' && A.pages().length > 1;
    const stepSelect = canJump ? `<select id="stepJump" class="step-jump" aria-label="Teacher: jump to step">${A.pages().map((pg, idx) => `<option value="${idx}" ${idx === A.part().i ? 'selected' : ''}>Step ${idx + 1}: ${esc(pg.title.replace(/_/g, ''))}</option>`).join('')}</select>` : '';
    return `<div class="task-top"><span class="task-count">${label}</span><div class="task-top-tools">${stepSelect}${READ}</div></div>`;
  };
  A.header = () => A.top(`${A.partName(A.state.current)} · Step ${A.part().i + 1} of ${A.pages().length}`);
  A.backBtn = () => (A.canBack() ? '<button type="button" class="btn-secondary" id="btnBack">◀ Back</button>' : '');
  A.nextBtn = (label = 'Next ▶') => `<button type="button" class="btn-primary" id="btnNext">${label}</button>`;
  A.actions = (...buttons) => `<div class="task-actions">${A.backBtn()}${buttons.join('')}</div>`;
  A.title = t => `<h2 class="task-title" id="readable">${t}</h2>`;
  A.note = (cls, html) => `<div class="feedback ${cls}" role="status">${html}</div>`;
  A.okNote = msg => A.note('fb-ok', `<strong>✓ Correct!</strong> ${msg || ''}`);
  A.fbHTML = () => {
    const fb = A.ui.fb;
    if (!fb) return '';
    if (fb.retry) return A.note('fb-retry', fb.msg);
    return A.note(fb.ok ? 'fb-ok' : 'fb-bad', `<strong>${fb.ok ? '✓ Correct!' : '✗ Not yet.'}</strong> ${fb.msg || ''}`);
  };
  A.hintsHTML = hints => {
    if (!hints || !hints.length) return '';
    const open = A.ui.hints, shown = hints.slice(0, open).map(h => `<div class="hint">💡 ${h}</div>`).join('');
    const more = open < hints.length ? `<button type="button" class="btn-hint" id="btnHint">${open ? 'Another hint' : 'Show a hint'}</button>` : '';
    return `<div class="hints">${shown}${more}</div>`;
  };
  A.answerBox = (q, disabled, value) => {
    const useCalc = q.calc && window.Desmos;
    if (q.calc && !window.Desmos) A.state.calcUnavailable = true;
    return `<label class="ans-row"><span class="ans-sym">${q.sym}${q.noEq ? '' : ' ='}</span>
      <input id="answer" type="text" inputmode="decimal" autocomplete="off" value="${esc(value)}"
        placeholder="${useCalc ? 'type or use calc' : ''}" ${disabled ? 'disabled' : ''}
        aria-label="${q.sym.replace(/<[^>]+>/g, '').replace(/_/g, ' ')}">
      <span class="ans-unit">${q.unit}</span></label>`;
  };
  A.qHTML = (q, s, o = {}) => {
    const done = !!s.ok, bad = !done && !!s.bad;
    const button = done ? (o.next || A.nextBtn()) : bad ? A.btn('btnNew', 'Try again ▶', 'btn-primary', s.until) : A.btn('btnCheck', 'Check', 'btn-primary', s.until);
    return `${o.tag ? `<p class="launch-tag">${o.tag}</p>` : ''}${A.title(o.title || q.ask)}
      ${q.visual || (q.formula ? `<p class="formula-box"><span class="formula">${q.formula}</span></p>` : '')}
      ${A.answerBox(q, done || bad, done ? JL.fmt(s.val) : A.ui.draft)}
      ${done ? A.okNote(s.msg) : bad ? A.note('fb-bad', `<strong>✗ Not yet.</strong> ${s.bad}`) : A.fbHTML()}
      ${A.actions(button + (o.extra || ''))}${done || bad ? '' : A.hintsHTML(q.hints)}`;
  };
  A.checkQ = (q, s, key, o = {}) => {
    if (s.ok || A.left(s.until)) return;
    const r = JL.grade(q, A.ui.draft);
    if (r.mistake === 'blank') { A.ui.fb = { retry: true, msg: r.msg }; return A.renderTask(); }
    A.recordTry(key, r.ok);
    if (r.ok) {
      s.ok = true; s.val = JL.parseNum(A.ui.draft); s.msg = o.okMsg ? o.okMsg(s.val) : r.msg;
      if (A.ui.work) s.work = A.ui.work;
      A.ui.fb = null;
      if (o.onOk) o.onOk(s.val);
      A.ui.draft = ''; A.ui.work = null;
      if (A.clearCalc) A.clearCalc();
    } else {
      A.recordMistake(r.mistake);
      s.miss = (s.miss || 0) + 1;
      if (r.retry) { s.until = A.wait(Math.min(16, 3 + 3 * s.miss)); A.ui.fb = { retry: true, msg: r.msg }; }
      else { s.until = A.wait(6); s.bad = r.msg; A.ui.fb = { bad: true, msg: r.msg }; }
      A.ui.draft = ''; A.ui.work = null;
      if (A.clearCalc) A.clearCalc();
    }
    A.save(); A.render();
  };

  A.readAloud = () => {
    const el = $('readable');
    if (!window.speechSynthesis || !el) return;
    speechSynthesis.cancel();
    const clean = el.innerText.replace(/\s*\n+\s*=\s*\n+\s*/g, ' equals ')
      .replace(/m\/s²/g, 'meters per second squared').replace(/N\/m/g, 'newtons per meter')
      .replace(/²/g, ' squared').replace(/\bJ\b/g, 'joules').replace(/\bN\b/g, 'newtons')
      .replace(/−/g, ' minus ').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/→/g, ' gives ');
    speechSynthesis.speak(new SpeechSynthesisUtterance(clean));
  };
})();
