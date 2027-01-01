// Castle Crash Lab — the order of the lesson for each version. One short task per page, and every page ends with something to do.
(function () {
  const CC = window.CC, Q = CC.Q;
  const GUIDED_PARTS = [{ id: 'first', name: 'First Crash' }, { id: 'test', name: 'Crash Tests' }, { id: 'graph', name: 'Graph It' }, { id: 'save', name: 'Save the Knight' }];
  const PARTS = (window.Site && window.Site.graded) ? GUIDED_PARTS.concat([{ id: 'quiz', name: 'Mastery Check' }]) : GUIDED_PARTS;
  const TIERS = ['conceptual', 'cp', 'honors'];
  const duelRow = (s, id) => CC.rowOf(s.duel, id), P = s => s.rig.m * s.rig.v, find = (s, id) => s.table.find(r => r.b === id);
  const point = (s, n) => { const r = s.table[n - 1]; return { x: CC.xOf(s.tier, r), y: r.F }; };
  const ask = (id, title, view, q, extra) => Object.assign({ id, kind: 'ask', title, view, q }, extra);

  const FIRST = [
    { id: 'f_guess', kind: 'predict', title: 'Predict the crash' },
    { id: 'f_read', kind: 'read', what: 'F', title: 'Read both force sensors' },
    { id: 'f_time', kind: 'read', what: 't', title: 'Read both stopping timers' },
    ask('f_p', 'Momentum before the crash', 'duel', s => Q.momentum(s.duel.m, s.duel.v, { okMsg: 'After the crash the speed is 0, so the momentum is 0. <b>Both carts lost all of it.</b>' })),
    ask('f_ja', 'Impulse from the stone wall', 'duel', s => Q.impulse(duelRow(s, 'stone')), { lead: 'A force acting for some time gives an <b>impulse</b>. An impulse changes momentum.' }),
    ask('f_jb', 'Impulse from the feather beds', 'duel', s => Q.impulse(duelRow(s, 'feathers'), { okMsg: '<b>The same impulse</b>, equal to the momentum each cart lost. The feathers took longer, so the force was smaller.' }), { pulses: true })
  ];
  const five = (kind, id, title) => Array.from({ length: CC.TRIALS }, (_, i) => ({ id: `${id}${i + 1}`, kind, n: i + 1, title: `${title} ${i + 1}` }));
  const test = { id: 'g_test', kind: 'proof', title: 'Test your prediction' };
  const AFTER = {
    conceptual: [
      ask('g_same', 'What stayed the same?', 'graph', s => Q.same(P(s)), { curve: true }),
      ask('g_2', 'Twice the time', 'graph', s => Q.times(find(s, 'planks'), find(s, 'barrels'), 2), { curve: true }),
      ask('g_3', '3 times the time', 'graph', s => Q.times(find(s, 'barrels'), find(s, 'feathers'), 3), { curve: true }),
      ask('g_pred', 'Make a prediction', 'graph', s => Q.predictHalf(find(s, 'barrels')), { curve: true }), test
    ],
    cp: [
      ask('g_p', 'Where the impulse comes from', 'graph', s => Q.momentum(s.rig.m, s.rig.v, { okMsg: 'It matches every impulse in your table. <b>Impulse = change in momentum.</b> The same cart at the same speed always needs the same impulse to stop.' }), { curve: true, info: 'cart' }),
      ask('g_need', 'How long is long enough?', 'graph', s => Q.needTime(P(s)), { curve: true, info: 'limit' }),
      ask('g_pred', 'A barrier you did not test', 'graph', s => Q.predictF(P(s)), { curve: true }), test
    ],
    honors: [
      { id: 'g_pick', kind: 'pick2', title: 'Pick two points' },
      ask('g_slope', 'Find the slope', 'graph', s => Q.slope(point(s, s.pts[0]), point(s, s.pts[1])), { line: true, pts: true }),
      ask('g_p', 'What is the slope?', 'graph', s => {
        const pVal = P(s);
        const svg = `<svg class="bridge-svg" viewBox="0 0 116 66" aria-hidden="true">`
          + `<line x1="16" y1="56" x2="108" y2="56" class="b-ax"/><line x1="16" y1="56" x2="16" y2="8" class="b-ax"/>`
          + `<line x1="16" y1="56" x2="102" y2="12" class="b-ln"/>`
          + `<polyline points="30,49 78,49 78,24" fill="none" class="b-step"/>`
          + `<text x="54" y="63" class="b-tx">Δ(1/t)</text><text x="82" y="40" class="b-tx">ΔF</text></svg>`;
        const okMsg = `<div class="bridge">`
          + `<div class="bridge-box"><span class="bridge-tag">Your graph slope</span>${svg}<b>${CC.fmt(pVal)} N·s</b><small>F ÷ (1 ÷ Δt)</small></div>`
          + `<span class="bridge-eq">=</span>`
          + `<div class="bridge-box"><span class="bridge-tag">Your cart’s momentum</span><div class="bridge-num">${CC.fmt(s.rig.m)} × ${CC.fmt(s.rig.v)}</div><b>Δp = ${CC.fmt(pVal)} kg·m/s</b><small>momentum lost</small></div>`
          + `</div><p class="bridge-cap">Since F = Δp × (1 ÷ Δt), the slope of force against <b>1 ÷ Δt</b> <b>is</b> the size of the momentum change.</p>`;
        return Q.momentum(s.rig.m, s.rig.v, { okMsg });
      }, { line: true, info: 'cart' }),
      ask('g_pred', 'A barrier you did not test', 'graph', s => Q.predictF(P(s)), { line: true }), test
    ]
  };
  const MISSIONS = {
    conceptual: ['impulse', 'limit', 'half', 'heavy', 'limit'],
    cp: ['findF', 'limit', 'speed', 'bounce', 'limit'],
    honors: ['findF', 'bounce', 'dist', 'area', 'limitB']
  };
  const pages = (part, tier) => part === 'first' ? FIRST : part === 'test' ? five('trial', 't', 'Trial') : part === 'graph' ? five('plot', 'g', 'Plot Trial').concat(AFTER[tier])
    : MISSIONS[tier].map((gen, i) => ({ id: `m${i + 1}`, kind: 'mission', gen, title: `Mission ${i + 1}` }));

  // A new student's saved work. Everything is plain JSON with no arrays inside arrays, so it can go straight to Firestore later.
  const emptyQuiz = () => ({ best: 0, attempts: [], last: null, cur: null, lockUntil: 0 });
  function newState(period, tier) {
    const parts = {}; PARTS.forEach(p => { parts[p.id] = { i: 0, far: 0, done: false }; });
    return { v: 1, period, tier, rig: CC.newRig(), duel: Object.assign({}, CC.pick(CC.DUELS)), table: [], pts: null, cur: 'first', parts, pg: {}, tries: {}, mistakes: {}, time: {}, quiz: emptyQuiz(), cert: null, savedAt: 0 };
  }
  const progress = (st, id) => {
    if (id === 'quiz') return st.quiz && st.quiz.best > 0 ? Math.min(1, st.quiz.best / 100) : 0;
    const p = st.parts[id]; return p.done ? 1 : p.far / pages(id, st.tier).length;
  };
  function valid(s) {
    if (!s || s.v !== 1 || !TIERS.includes(s.tier) || !s.rig || !s.duel || !Array.isArray(s.table) || !s.parts || !s.pg || !s.tries || !s.mistakes || !s.time) return false;
    if (!GUIDED_PARTS.every(p => s.parts[p.id])) return false;
    if (!s.parts.quiz) s.parts.quiz = { i: 0, far: 0, done: false };
    if (!s.quiz) s.quiz = emptyQuiz();
    return true;
  }
  function scoreState(st) {
    const guidedPts = GUIDED_PARTS.reduce((sum, p) => sum + 1.5 * progress(st, p.id), 0);
    const best = (st.quiz && st.quiz.best) || 0;
    const quizPts = Math.round((best / 100) * 40) / 10;
    const points = Math.min(10, Math.round((guidedPts + quizPts) * 10) / 10);
    const triesList = Object.values(st.tries || {});
    const firstTry = triesList.length ? Math.round((triesList.filter(t => t.first).length / triesList.length) * 100) : 0;
    const minutes = Math.round(Object.values(st.time || {}).reduce((a, b) => a + b, 0) / 60 * 10) / 10;
    const done = {}; PARTS.forEach(p => { done[p.id] = p.id === 'quiz' ? best >= 75 : !!st.parts[p.id].done; });
    const prog = {}; PARTS.forEach(p => { prog[p.id] = Math.round(progress(st, p.id) * 100); });
    return {
      points, maxPoints: 10, percentage: Math.round((points / 10) * 100),
      guidedPts: Math.round(guidedPts * 10) / 10, quizPts, quizBest: best,
      quizHistory: (st.quiz && st.quiz.attempts) || [],
      done, progress: prog, firstTry, minutes,
      mistakes: st.mistakes || {}, cert: st.cert || null
    };
  }

  window.Lesson = { PARTS, GUIDED_PARTS, TIERS, pages, newState, progress, valid, scoreState, emptyQuiz, point };
})();
