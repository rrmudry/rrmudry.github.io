// Gravitational Potential Energy Studio — the order of the lesson for each class.
// Every page ends with something to do: predict, move h = 0 and read the meter, classify energy change, measure, plot, or calculate.
// Page kinds are drawn and checked by the app-*.js files.

(function () {
  const PE = window.PE;
  const PARTS = [
    { id: 'ref', name: 'Reference Check', icon: '📏', weight: 1 },
    { id: 'measure', name: 'Measure', icon: '🏗️', weight: 2 },
    { id: 'graph', name: 'Graph It', icon: '📈', weight: 2 },
    { id: 'much', name: 'How Much?', icon: '🧮', weight: 2 },
    { id: 'quiz', name: 'Mastery Check', icon: '🏁', weight: 0 }
  ];
  const PART_POINTS = 6, QUIZ_POINTS = 4;
  const TOTAL_WEIGHT = PARTS.reduce((s, p) => s + p.weight, 0);

  const REF = [
    { id: 'r_predict', kind: 'choose', ungraded: true, title: 'Predict: how much potential energy?' },
    { id: 'r_floor', kind: 'demo', act: 'floor', title: 'Test it: set h = 0 at the floor' },
    { id: 'r_bench', kind: 'demo', act: 'bench', title: 'Test it: move h = 0 to the workbench' },
    { id: 'r_drop', kind: 'demo', act: 'change', title: 'Test it: compare how much PE_g changes' }
  ].concat(PE.MAIN_SCENES.map(s => ({ id: `r_${s}`, kind: 'dir', sc: s, title: 'Does PE_g increase, decrease, or stay 0 J?' })));

  const trials = tier => Array.from({ length: PE.TRIALS[tier] }, (_, i) => ({ id: `t${i + 1}`, kind: 'trial', n: i + 1, title: `Trial ${i + 1}` }));
  const plots = tier => Array.from({ length: PE.TRIALS[tier] }, (_, i) => ({ id: `pl${i + 1}`, kind: 'plot', n: i + 1, title: `Plot Trial ${i + 1}` }));

  // Before plotting: the height is what you chose, the potential energy depended on it. So h goes on x and PE_g goes on y.
  const AXES = { id: 'g_axes', kind: 'axes', title: 'Which goes on which axis?' };
  const GRAPH = {
    conceptual: [
      { id: 'g_factor2', kind: 'ask', q: 'factor2', pic: 'graph', title: 'Twice as high' },
      { id: 'g_factor3', kind: 'ask', q: 'factor3', pic: 'graph', title: '3 times as high' },
      { id: 'g_read', kind: 'ask', q: 'readLine', pic: 'graph', title: 'Read your line' },
      { id: 'g_pfactor', kind: 'ask', q: 'pfactor', pic: 'graph', title: 'A height you did not test' },
      { id: 'g_predict', kind: 'ask', q: 'predictC', pic: 'lab', title: 'Make your prediction' },
      { id: 'g_test', kind: 'test', title: 'Test your prediction' }
    ],
    cp: [
      { id: 'g_slope', kind: 'slope', title: 'Find the slope' },
      { id: 'g_match', kind: 'match', title: 'What does the slope tell you?' },
      { id: 'g_read', kind: 'ask', q: 'readLine', pic: 'graph', title: 'Read your line' },
      { id: 'g_predict', kind: 'ask', q: 'predict', pic: 'lab', title: 'A height you did not test' },
      { id: 'g_test', kind: 'test', title: 'Test your prediction' }
    ],
    honors: [
      { id: 'g_slope', kind: 'slope', title: 'Find the slope' },
      { id: 'g_match', kind: 'match', title: 'Slope against the mass scale' },
      { id: 'g_grav', kind: 'ask', q: 'gravity', pic: 'lab', title: 'Find the local gravity g' },
      { id: 'g_predict', kind: 'ask', q: 'predict', pic: 'lab', title: 'A height you did not test' },
      { id: 'g_test', kind: 'test', title: 'Test your prediction' }
    ]
  };

  const prob = (id, gen) => ({ id, kind: 'problem', gen, title: 'How much potential energy?' });
  // More calculation practice. Periods 1–3 get no division and multi-step problems split into boxes.
  const MUCH = {
    conceptual: [prob('m1', 'peC'), prob('m2', 'peC'), prob('m3', 'peDirect'), prob('m4', 'zeroH'), prob('m5', 'deltaUpC'), prob('m6', 'refChoice')],
    cp: [prob('m1', 'peDirect'), prob('m2', 'refChoice'), prob('m3', 'zeroH'), prob('m4', 'revH'), prob('m5', 'revM'), prob('m6', 'deltaUp'), prob('m7', 'deltaDown'), prob('m8', 'workLink')],
    honors: [prob('m1', 'peDirect'), prob('m2', 'refChoice'), prob('m3', 'revH'), prob('m4', 'revM'), prob('m5', 'deltaUp'), prob('m6', 'deltaDown'), prob('m7', 'negDatum'), prob('m8', 'planetPE'), prob('m9', 'invariance')]
  };

  function pages(partId, tier) {
    if (partId === 'ref') return REF;
    if (partId === 'measure') return trials(tier);
    if (partId === 'graph') return [AXES].concat(plots(tier), GRAPH[tier]);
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
