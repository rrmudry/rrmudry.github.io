// Rocket Cart Lab — the order of the lesson for each version. One short task per page, and every page ends with something to do.
(function () {
  const RC = window.RC, Q = RC.Q;
  const GUIDED_PARTS = [
    { id: 'first', name: 'First Burn' },
    { id: 'test', name: 'Test Burns' },
    { id: 'graph', name: 'Graph It' },
    { id: 'fly', name: 'Missions' }
  ];
  const PARTS = (window.Site && window.Site.graded) ? GUIDED_PARTS.concat([{ id: 'quiz', name: 'Mastery Check' }]) : GUIDED_PARTS;
  const TIERS = ['conceptual', 'cp', 'honors'];

  const FIRST = [
    { id: 'f_guess', kind: 'predict', title: 'Predict the race' },
    { id: 'f_read', kind: 'read', title: 'Read both speed signs' },
    { id: 'f_pa', kind: 'ask', view: 'duel', title: 'Momentum of the light cart', q: s => Q.momentumQ(s.duel.mA, s.duel.vA, { ask: '<b>Momentum</b> tells how hard a moving cart is to stop. Find it for the <b>light cart</b>.' }) },
    { id: 'f_pb', kind: 'ask', view: 'duel', title: 'Momentum of the heavy cart', q: s => Q.momentumQ(s.duel.mB, s.duel.vB, { ask: 'Now find the momentum of the <b>heavy cart</b>.', okMsg: 'Both carts have the <b>same momentum</b>. The heavy one is slower, but the same push for the same time gave both the same amount.' }) }
  ];
  const trials = tier => Array.from({ length: RC.TRIALS[tier] }, (_, i) => ({ id: `t${i + 1}`, kind: 'trial', n: i + 1, title: `Trial ${i + 1}` }));
  const plots = tier => Array.from({ length: RC.TRIALS[tier] }, (_, i) => ({ id: `g${i + 1}`, kind: 'plot', n: i + 1, title: `Plot Trial ${i + 1}` }));
  const ask = (id, title, q, extra) => Object.assign({ id, kind: 'ask', view: 'graph', title, q }, extra);
  const row = (s, n) => s.table[n - 1];

  const AFTER = {
    conceptual: [
      ask('g_2', 'Twice the time', s => Q.times(row(s, 1), row(s, 2), 2, 1, 2)),
      ask('g_3', '3 times the time', s => Q.times(row(s, 1), row(s, 3), 3, 1, 3)),
      ask('g_1s', 'One more second', s => Q.perSecond(row(s, 1), row(s, 2), RC.force(s.rig.engines))),
      ask('g_pred', 'Make a prediction', s => Q.predictTwice(row(s, 4))),
      { id: 'g_test', kind: 'proof', title: 'Test your prediction' }
    ],
    cp: [
      { id: 'g_pick', kind: 'pick2', title: 'Pick two points' },
      ask('g_slope', 'Find the slope', s => Q.slope(row(s, s.pts[0]), row(s, s.pts[1])), { line: true }),
      ask('g_f', 'What is the slope?', s => Q.thrust(s.rig.engines), { view: 'rig' }),
      ask('g_pred', 'A burn you did not test', s => Q.predictLine(s.rig), { line: true }),
      ask('g_v', 'From momentum to speed', s => Q.speedFromP(s.rig), { line: true }),
      { id: 'g_test', kind: 'proof', title: 'Test your prediction' }
    ],
    honors: [
      { id: 'g_pick', kind: 'pick2', title: 'Pick two points' },
      ask('g_slope', 'Find the slope', s => Q.slope(row(s, s.pts[0]), row(s, s.pts[1])), { line: true }),
      ask('g_f', 'What is the slope?', s => Q.thrust(s.rig.engines), { view: 'rig' }),
      ask('g_p0', 'Where the line starts', s => Q.startMomentum(s.rig), { view: 'graph', line: true, showV0: true }),
      ask('g_pred', 'Stop the cart', s => Q.stopTime(s.rig), { line: true }),
      { id: 'g_test', kind: 'proof', title: 'Test your prediction' }
    ]
  };
  const impulsePage = ask('i_own', 'Impulse', s => Q.impulse(s.rig, row(s, 3), 3), { view: 'rig', lead: 'A net force acting for some time is called an <b>impulse</b>.' });
  const MISSIONS = {
    conceptual: ['setP', 'setT', 'same', 'double', 'setP'],
    cp: ['setP', 'setV', 'findV', 'findF', 'setV'],
    honors: ['findVf', 'stop', 'reverse', 'area', 'areaV']
  };
  const pages = (part, tier) => part === 'first' ? FIRST : part === 'test' ? trials(tier) : part === 'graph' ? plots(tier).concat(AFTER[tier])
    : [impulsePage].concat(MISSIONS[tier].map((gen, i) => ({ id: `m${i + 1}`, kind: 'mission', gen, title: `Mission ${i + 1}` })));

  // A new student's saved work. Everything is plain JSON with no arrays inside arrays, so it can go straight to Firestore later.
  const emptyQuiz = () => ({ best: 0, attempts: [], last: null, cur: null, lockUntil: 0 });
  function newState(period, tier) {
    const d = RC.pick(RC.DUELS);
    const parts = {}; PARTS.forEach(p => { parts[p.id] = { i: 0, far: 0, done: false }; });
    return { v: 1, period, tier, rig: RC.newRig(tier), duel: Object.assign({}, d), table: [], pts: null, cur: 'first', parts, pg: {}, tries: {}, mistakes: {}, time: {}, quiz: emptyQuiz(), cert: null, savedAt: 0 };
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

  window.Lesson = { PARTS, GUIDED_PARTS, TIERS, pages, newState, progress, valid, scoreState, emptyQuiz };
})();
