// Rocket Cart Lab — the order of the lesson for each class. One short task per page, and every page ends with something to do.
(function () {
  const RC = window.RC, Q = RC.Q;
  const PARTS = [
    { id: 'first', name: 'First Burn' },
    { id: 'test', name: 'Test Burns' },
    { id: 'graph', name: 'Graph It' },
    { id: 'fly', name: 'Missions' }
  ];
  const TIERS = ['conceptual', 'cp', 'honors'];
  const tierOf = period => (period === 0 ? 'honors' : period <= 3 ? 'conceptual' : 'cp');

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
  function newState(period, tier) {
    const d = RC.pick(RC.DUELS);
    const parts = {}; PARTS.forEach(p => { parts[p.id] = { i: 0, far: 0, done: false }; });
    return { v: 1, period, tier, rig: RC.newRig(tier), duel: Object.assign({}, d), table: [], pts: null, cur: 'first', parts, pg: {}, tries: {}, mistakes: {}, time: {} };
  }
  const progress = (st, id) => { const p = st.parts[id]; return p.done ? 1 : p.far / pages(id, st.tier).length; };
  const valid = s => !!(s && s.v === 1 && TIERS.includes(s.tier) && s.rig && s.duel && Array.isArray(s.table) && s.parts && PARTS.every(p => s.parts[p.id]) && s.pg && s.tries && s.mistakes && s.time);

  window.Lesson = { PARTS, TIERS, tierOf, pages, newState, progress, valid };
})();
