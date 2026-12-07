// Kinetic Energy Crash Lab — the order of the lesson for each class.
// Every page ends with something to do: crash a vehicle, read the scale or the energy meter, plot a point, or calculate.
// One short instruction per page. Page kinds are drawn and checked by the app-*.js files.

(function () {
  const FL = window.FL;
  const PARTS = [
    { id: 'look', name: 'First Crash', icon: '💥', weight: 1 },
    { id: 'mass', name: 'Mass Test', icon: '📦', weight: 2 },
    { id: 'speed', name: 'Speed Test', icon: '🏁', weight: 3 },
    { id: 'much', name: 'The Formula', icon: '🧮', weight: 2 },
    { id: 'quiz', name: 'Mastery Check', icon: '🏆', weight: 0 }
  ];
  const PART_POINTS = 6, QUIZ_POINTS = 4;
  const TOTAL_WEIGHT = PARTS.reduce((s, p) => s + p.weight, 0);

  // The bell-ringer, tested for real: a heavy van against a light, fast car
  const LOOK = [
    { id: 'l_predict', kind: 'pick', ungraded: true, title: 'Predict: which carries more energy?' },
    { id: 'l_test', kind: 'duel', title: 'Test your prediction' }
  ];

  const trials = (test, tier) => Array.from({ length: FL.TRIALS[test][tier] }, (_, i) => ({ id: `${test[0]}t${i + 1}`, kind: 'trial', test, n: i + 1, title: `Trial ${i + 1}` }));
  const plots = (test, tier) => Array.from({ length: FL.TRIALS[test][tier] }, (_, i) => ({ id: `${test[0]}p${i + 1}`, kind: 'plot', test, n: i + 1, title: `Plot Trial ${i + 1}` }));

  const MASS_AFTER = {
    conceptual: [
      { id: 'm_f2', kind: 'ask', test: 'mass', q: 'f12', title: 'Twice the mass' },
      { id: 'm_f3', kind: 'ask', test: 'mass', q: 'f13', title: '3 times the mass' }
    ],
    cp: [
      { id: 'm_f2', kind: 'ask', test: 'mass', q: 'f12', title: 'Twice the mass?' },
      { id: 'm_slope', kind: 'slope', test: 'mass', title: 'Find the slope' }
    ],
    honors: [
      { id: 'm_f2', kind: 'ask', test: 'mass', q: 'f12', title: 'Twice the mass?' },
      { id: 'm_slope', kind: 'slope', test: 'mass', title: 'Find the slope' },
      { id: 'm_half', kind: 'ask', test: 'mass', q: 'half', title: 'What is the slope?' }
    ]
  };
  const SPEED_AFTER = {
    conceptual: [
      { id: 's_f2', kind: 'ask', test: 'speed', q: 'f12', title: 'Twice as fast' },
      { id: 's_f3', kind: 'ask', test: 'speed', q: 'f13', title: '3 times as fast' },
      { id: 's_f24', kind: 'ask', test: 'speed', q: 'f24', title: 'Twice as fast again' },
      { id: 's_predict', kind: 'ask', test: 'speed', q: 'predictC', title: 'Make your prediction' },
      { id: 's_test', kind: 'test', title: 'Test your prediction' }
    ],
    cp: [
      { id: 's_f2', kind: 'ask', test: 'speed', q: 'f12', title: 'Twice as fast?' },
      { id: 's_rule', kind: 'rule', title: 'The rule for kinetic energy' },
      { id: 's_formula', kind: 'ask', test: 'speed', q: 'formula', title: 'Check the rule with your data' },
      { id: 's_predict', kind: 'ask', test: 'speed', q: 'predict', title: 'A speed you did not test' },
      { id: 's_test', kind: 'test', title: 'Test your prediction' }
    ],
    honors: [
      { id: 's_f2', kind: 'ask', test: 'speed', q: 'f12', title: 'Twice as fast?' },
      { id: 's_straight', kind: 'straight', title: 'Straighten the curve' },
      { id: 's_slope', kind: 'slope', test: 'speed2', title: 'Find the slope' },
      { id: 's_mass', kind: 'ask', test: 'speed2', q: 'massSlope', title: 'What is the slope?' },
      { id: 's_predict', kind: 'ask', test: 'speed', q: 'predict', title: 'A speed you did not test' },
      { id: 's_test', kind: 'test', title: 'Test your prediction' }
    ]
  };
  const AXES = test => ({ id: `${test[0]}_axes`, kind: 'axes', test, title: 'Which goes on which axis?' });

  const prob = (id, gen) => ({ id, kind: 'problem', gen, title: 'How much energy?' });
  // More calculation practice. Periods 1–3 get no division and the formula split into two boxes.
  const MUCH = {
    conceptual: [{ id: 'f_rule', kind: 'rule', title: 'The rule for kinetic energy' }, prob('p1', 'keSplit'), prob('p2', 'speedFactor'), prob('p3', 'massFactor'), prob('p4', 'keSplit'), prob('p5', 'speedFactor')],
    cp: [prob('p1', 'ke'), prob('p2', 'ke'), prob('p3', 'speedFactor'), prob('p4', 'revM'), prob('p5', 'ke')],
    honors: [prob('p1', 'ke'), prob('p2', 'revM'), prob('p3', 'revV'), prob('p4', 'speedFactor'), prob('p5', 'revV')]
  };

  function pages(partId, tier) {
    if (partId === 'look') return LOOK;
    if (partId === 'mass') return trials('mass', tier).concat([AXES('mass')], plots('mass', tier), MASS_AFTER[tier]);
    if (partId === 'speed') return trials('speed', tier).concat(plots('speed', tier), SPEED_AFTER[tier]);
    if (partId === 'much') return MUCH[tier];
    return [];
  }

  const partProgress = (st, id, tier) => {
    const p = st.parts[id];
    if (!p) return 0;
    if (p.done) return 1;
    const n = pages(id, tier).length;
    return n ? Math.min(1, (p.far || 0) / n) : 0;
  };
  function earnedPoints(st, tier) {
    const guided = PARTS.reduce((s, p) => s + (p.weight / TOTAL_WEIGHT) * PART_POINTS * partProgress(st, p.id, tier), 0);
    return guided + QUIZ_POINTS * ((st.quiz && st.quiz.best) || 0) / 100;
  }

  window.Lesson = { PARTS, PART_POINTS, QUIZ_POINTS, pages, partProgress, earnedPoints };
})();
