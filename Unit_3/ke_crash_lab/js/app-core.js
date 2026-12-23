// Kinetic Energy Crash Lab — what every page shares: saved work, credit, moving between pages, wait timers and the task card.
// Each kind of page (pick, duel, trial, plot, …) adds itself to FLApp.kinds in the files that follow.
// Saved after every step, so a student resumes on any device with the same numbers. Credit never drops.

(function () {
  const Site = window.Site;   // site.class.js or site.public.js
  if (Site.graded) document.addEventListener('contextmenu', e => e.preventDefault());
  const $ = id => document.getElementById(id);
  const FL = window.FL, Lesson = window.Lesson;
  if (Site.skills) Object.assign(FL.QUIZ_SKILLS, Site.skills);
  const esc = s => String(s === null || s === undefined ? '' : s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const A = window.FLApp = { $, esc, kinds: {}, modes: {}, state: null, cloud: null, profile: null, tier: null, CERT_PERCENT: 75 };
  A.ui = { fb: null, draft: '', work: null, hints: 0 };   // what is on screen right now; never saved

  // ---------- Saved work ----------
  A.newState = () => {
    const parts = {};
    Lesson.PARTS.filter(p => p.id !== 'quiz').forEach(p => { parts[p.id] = { i: 0, far: 0, done: false }; });
    return { v: 1, tier: null, current: 'look', rig: null, parts, pg: {}, massT: [], speedT: [], duel: {}, graph: { mass: {}, speed: {}, speed2: {} }, prediction: null,
      quiz: { best: 0, attempts: [], cur: null, last: null, lockUntil: 0 }, mistakes: {}, tries: {}, time: {}, calcUnavailable: false, bestPoints: 0, savedAt: 0 };
  };
  A.validState = s => !!(s && s.v === 1 && s.parts && s.parts.look && s.graph && Array.isArray(s.massT) && Array.isArray(s.speedT) && s.quiz && s.pg && typeof s.current === 'string');

  A.scoreState = (st, forTier) => {
    const tier = forTier || A.tier || st.tier || 'cp';
    const earned = Math.round(Lesson.earnedPoints(st, tier) * 10) / 10;
    st.bestPoints = Math.max(st.bestPoints || 0, earned);
    const req = Lesson.PARTS.filter(p => p.weight > 0);
    const done = req.filter(p => st.parts[p.id] && st.parts[p.id].done).map(p => p.id);
    if ((st.quiz.attempts || []).length) done.push('quiz');
    const last = st.quiz.attempts[st.quiz.attempts.length - 1];
    const tries = Object.values(st.tries || {});
    return {
      points: st.bestPoints, percentage: Math.round(st.bestPoints * 10),
      progress: Object.fromEntries(req.map(p => [p.id, Math.round(Lesson.partProgress(st, p.id, tier) * 100)])),
      done, required: req.length + 1,
      quizBest: st.quiz.best || 0, quizHistory: st.quiz.attempts.map(a => a.pct), skills: last ? last.skills : {},
      mistakes: st.mistakes, calcUnavailable: !!st.calcUnavailable, cert: st.cert || null,
      questions: tries.length, firstTry: tries.length ? Math.round((100 * tries.filter(t => t.first).length) / tries.length) : null,
      minutes: Math.round(Object.values(st.time || {}).reduce((s, v) => s + v, 0) / 60)
    };
  };
  A.save = immediate => { A.scoreState(A.state); if (A.cloud) A.cloud.queueSave(immediate); A.updateScoreChip(); };

  A.recordMistake = id => { if (id && id !== 'blank') A.state.mistakes[id] = (A.state.mistakes[id] || 0) + 1; };
  // First-try accuracy: what the teacher's monitor shows next to the score
  A.recordTry = (key, ok) => { const t = A.state.tries[key] || (A.state.tries[key] = { n: 0, first: !!ok }); t.n++; };

  // ---------- Wait timers: a button that counts down before it can be pressed. The end time is saved, so a reload does not skip it. ----------
  A.fast = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]fast\b/.test(location.search);
  A.wait = secs => (Site.readTime ? Date.now() + secs * (A.fast ? 50 : 1000) : 0);
  A.left = until => { const ms = (until || 0) - Date.now(); return ms > 0 && ms < 120000 ? Math.ceil(ms / 1000) : 0; };
  A.btn = (id, label, cls = 'btn-primary', until = 0, attrs = '') => {
    const left = A.left(until);
    return `<button type="button" class="${cls}" id="${id}" ${attrs} ${left ? `disabled data-until="${until}" data-label="${esc(label)}"` : ''}>${label}${left ? ` (${left})` : ''}</button>`;
  };
  setInterval(() => document.querySelectorAll('[data-until]').forEach(b => {
    const left = A.left(Number(b.dataset.until));
    if (left) { b.textContent = `${b.dataset.label} (${left})`; return; }
    b.disabled = false; b.textContent = b.dataset.label; b.removeAttribute('data-until');
  }), 250);
  // Choice buttons keep their labels while they wait, then wake up on their own
  A.wake = until => (A.left(until) ? `disabled data-wake="${until}"` : '');
  setInterval(() => document.querySelectorAll('[data-wake]').forEach(b => {
    if (A.left(Number(b.dataset.wake))) return;
    b.disabled = false; b.removeAttribute('data-wake');
  }), 250);

  // Time on each page, counted only while the tab is showing and the student is doing something
  let lastTick = Date.now(), lastInput = Date.now();
  ['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => { lastInput = Date.now(); }, true));
  setInterval(() => {
    const now = Date.now(), gap = Math.min(30, (now - lastTick) / 1000);
    lastTick = now;
    if (!A.state || document.hidden || now - lastInput > 120000) return;
    const key = A.state.current === 'quiz' ? 'quiz' : (A.page() ? A.page().id : null);
    if (key) A.state.time[key] = Math.round(((A.state.time[key] || 0) + gap) * 10) / 10;
  }, 5000);

  // ---------- Where we are ----------
  A.part = () => A.state.parts[A.state.current];
  A.pages = () => Lesson.pages(A.state.current, A.tier);
  A.page = () => (A.state.current === 'quiz' || !A.part() || A.part().i >= A.pages().length ? null : A.pages()[A.part().i]);
  A.d = id => { const k = id || A.page().id; return A.state.pg[k] || (A.state.pg[k] = {}); };
  A.mode = () => A.modes[A.state.current] || null;   // a whole screen that is not a lesson part, such as the open lab
  A.kind = () => { const pg = A.page(); return pg ? A.kinds[pg.kind] : null; };
  A.partName = id => Lesson.PARTS.find(p => p.id === id).name;

  const unlockedAll = () => A.profile.teacher || A.profile.preview;
  A.isUnlocked = id => {
    if (unlockedAll() || Site.anyPart) return true;
    const list = Lesson.PARTS, idx = list.findIndex(p => p.id === id);
    return idx === 0 || !!(A.state.parts[list[idx - 1].id] && A.state.parts[list[idx - 1].id].done);
  };

  // The table each test fills in
  A.tableOf = test => (test === 'mass' ? A.state.massT : A.state.speedT);
  A.graphOf = kind => A.state.graph[kind] || (A.state.graph[kind] = {});

  // Teacher / preview helper: fill in an honest sample data table (and optionally the plotted points) so the graph
  // pages and the later parts can be inspected without running every trial first.
  A.fillSampleData = (test, opts = {}) => {
    if (!unlockedAll()) return;
    const st = A.state, tier = A.tier, rig = st.rig || (st.rig = FL.newRig(tier));
    const n = FL.TRIALS[test][tier], key = test === 'mass' ? 'massT' : 'speedT';
    if (st[key].length < n || opts.force) st[key] = (test === 'mass' ? FL.sampleMass(tier, rig) : FL.sampleSpeed(tier, rig)).map((r, i) => Object.assign(r, { n: i + 1 }));
    for (let i = 1; i <= n; i++) { const td = A.d(`${test[0]}t${i}`); td.step = 'done'; }
    if (opts.plotAll) {
      if (test === 'mass') A.d('m_axes').ok = true;
      for (let i = 1; i <= n; i++) A.d(`${test[0]}p${i}`).ok = true;
      A.graphOf(test).n = n;
      if (opts.deep) {
        const kind = test === 'mass' ? 'mass' : tier === 'honors' ? 'speed2' : 'speed', g = A.graphOf(kind);
        if (tier !== 'conceptual' && kind !== 'speed' && !g.slope) {
          const pts = st[key].map(r => FL.rowXY(kind, r)), a = 0, b = n - 1;
          g.pts = [a, b]; g.slope = FL.round((pts[b].y - pts[a].y) / (pts[b].x - pts[a].x), 3);
        }
        if (test === 'speed' && tier === 'honors') { A.d('s_straight').ok = true; st.straight = true; }
        if (test === 'speed' && !st.predKE) {
          const tv = FL.testSpeed(tier, st.speedT);
          st.predKE = tier === 'conceptual' ? 9 * st.speedT[1].KE : FL.round(FL.ke(FL.rigMass(rig), tv), 0);
          A.d('s_predict').ok = true; A.d('s_predict').val = st.predKE;
        }
      }
    }
  };

  A.fresh = () => {
    A.ui = { fb: null, draft: '', work: null, hints: A.tier === 'conceptual' ? 1 : 0 };   // first hint open; never labeled
    if (A.resetSim) A.resetSim();
    if (A.clearCalc) A.clearCalc();
  };
  A.enter = () => {
    A.fresh();
    const pg = A.page(), k = A.kind();
    if (pg && k && k.enter) k.enter(pg, A.d());
    if (A.mode() && A.mode().enter) A.mode().enter();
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
  // Hidden while a wrong answer is showing: that answer's way forward is a new version.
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
    // Teacher preview: a later part opens with honest sample data already in the tables
    if (unlockedAll() && (id === 'speed' || id === 'much') && A.state.massT.length < FL.TRIALS.mass[A.tier]) A.fillSampleData('mass', { plotAll: true, deep: true });
    if (unlockedAll() && id === 'much' && A.state.speedT.length < FL.TRIALS.speed[A.tier]) A.fillSampleData('speed', { plotAll: true, deep: true });
    A.enter(); A.save(); A.render();
  };

  // ---------- The task card ----------
  const READ = '<button type="button" class="btn-read" id="btnRead" title="Read this page out loud">🔊 Read to me</button>';
  A.top = label => {
    const canJump = unlockedAll() && A.state.current !== 'quiz' && A.pages().length > 1;
    const stepSelect = canJump ? `<select id="stepJump" class="step-jump" aria-label="Teacher: jump to step">${A.pages().map((pg, idx) => `<option value="${idx}" ${idx === A.part().i ? 'selected' : ''}>Step ${idx + 1}: ${esc(pg.title)}</option>`).join('')}</select>` : '';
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
        ${useCalc ? 'readonly tabindex="-1" class="calc-readonly" placeholder="calculator"' : ''} ${disabled ? 'disabled' : ''}
        aria-label="${q.sym.replace(/_/g, ' ')}${useCalc ? ', filled in from the calculator' : ''}">
      <span class="ans-unit">${q.unit}</span></label>`;
  };

  // One number question. s is its saved record: { ok, val, msg, miss, until, bad }.
  A.qHTML = (q, s, o = {}) => {
    const done = !!s.ok, bad = !done && !!s.bad;
    const button = done ? (o.next || A.nextBtn()) : bad ? A.btn('btnNew', 'Try new numbers ▶', 'btn-primary', s.until) : A.btn('btnCheck', 'Check', 'btn-primary', s.until);
    return `${o.tag ? `<p class="launch-tag">${o.tag}</p>` : ''}${A.title(o.title || q.ask)}
      ${q.formula ? `<p class="formula-box"><span class="formula">${q.formula}</span></p>` : ''}
      ${A.answerBox(q, done || bad, done ? FL.fmt(s.val) : A.ui.draft)}
      ${done ? A.okNote(s.msg) : bad ? A.note('fb-bad', `<strong>✗ Not yet.</strong> ${s.bad}`) : A.fbHTML()}
      ${A.actions(button + (o.extra || ''))}${done || bad ? '' : A.hintsHTML(q.hints)}`;
  };
  // Checks the answer in the box. A miss on the student's own data keeps the data and makes them wait a little longer each time.
  // A miss on a dealt problem shows the right way, then waits before new numbers.
  A.checkQ = (q, s, key, o = {}) => {
    if (s.ok || A.left(s.until)) return;
    const r = FL.grade(q, A.ui.draft);
    if (r.mistake === 'blank') { A.ui.fb = { retry: true, msg: r.msg }; return A.renderTask(); }
    A.recordTry(key, r.ok);
    if (r.ok) {
      s.ok = true; s.val = FL.parseNum(A.ui.draft); s.msg = o.okMsg ? o.okMsg(s.val) : r.msg;
      if (A.ui.work) s.work = A.ui.work;
      A.ui.fb = null;
      if (o.onOk) o.onOk(s.val);
      A.ui.draft = ''; A.ui.work = null;
      if (A.clearCalc) A.clearCalc();
    } else {
      A.recordMistake(r.mistake);
      s.miss = (s.miss || 0) + 1;
      if (r.retry) { s.until = A.wait(Math.min(20, 4 + 4 * s.miss)); A.ui.fb = { retry: true, msg: r.msg }; } else { s.until = A.wait(8); s.bad = r.msg; A.ui.fb = { bad: true, msg: r.msg }; }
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
      .replace(/v²/g, 'v squared').replace(/m²\/s²/g, ' meters squared per second squared').replace(/m\/s²/g, ' meters per second squared').replace(/m\/s/g, ' meters per second').replace(/²/g, ' squared')
      .replace(/\bKE\b/g, 'K E').replace(/PE\s*g/g, 'P E g').replace(/(\d)\s*kg\b/g, '$1 kilograms').replace(/(\d)\s*J\b/g, '$1 joules').replace(/½/g, ' one half ')
      .replace(/√/g, 'the square root of ').replace(/π/g, ' pi ').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/→/g, ' gives ');
    speechSynthesis.speak(new SpeechSynthesisUtterance(clean));
  };
})();
