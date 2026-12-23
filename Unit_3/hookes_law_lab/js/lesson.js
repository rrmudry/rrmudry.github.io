// Rubber Band Stretch Lab — lesson order and scoring weights per class.
(function () {
  const PARTS = [
    { id: 'setup',   name: 'Setup',             icon: '🧰', weight: 1 },
    { id: 'measure', name: 'Measure',           icon: '📏', weight: 2 },
    { id: 'graph',   name: 'Graph & Stiffness', icon: '📈', weight: 2 },
    { id: 'predict', name: 'Predict & Test',    icon: '🎯', weight: 2 },
    { id: 'quiz',    name: 'Mastery Check',     icon: '🏁', weight: 0 }
  ];
  const PART_POINTS = 6, QUIZ_POINTS = 4;
  const TOTAL_WEIGHT = PARTS.reduce((s, p) => s + p.weight, 0);

  const SETUP = [
    { id: 's_safety',  kind: 'checklist', title: 'Bench & Safety Check' },
    { id: 's_scale',   kind: 'scale',     title: 'Choose your spring scale' },
    { id: 's_l0',      kind: 'l0',        title: 'Measure resting length L_0' },
    { id: 's_predict', kind: 'choose',    ungraded: true, title: 'Predict: 1 band vs. 2 bands' }
  ];

  function measurePages(tier) {
    const p = [];
    for (let i = 1; i <= 5; i++) p.push({ id: `b1_t${i}`, kind: 'trial1', n: i, title: `1 Band · Trial ${i}` });
    for (let i = 1; i <= 3; i++) p.push({ id: `b2_t${i}`, kind: 'trial2', n: i, title: `2 Bands · Trial ${i}` });
    if (tier === 'honors') {
      p.push({ id: 'bs_l0', kind: 'seriesL0', title: 'End-to-End Resting Length' });
      p.push({ id: 'bs_t1', kind: 'seriesTrial', n: 1, title: 'End-to-End · Trial 1' });
      p.push({ id: 'bs_t2', kind: 'seriesTrial', n: 2, title: 'End-to-End · Trial 2' });
    }
    return p;
  }

  const PLOTS = Array.from({ length: 5 }, (_, i) => ({ id: `pl${i + 1}`, kind: 'plot', n: i + 1, title: `Plot Trial ${i + 1}` }));
  const GRAPH = {
    conceptual: [
      { id: 'g_compare2', kind: 'compare2', title: 'Compare 1 band vs. 2 bands' },
      { id: 'g_pattern',  kind: 'pattern',  title: 'Double stretch pattern' },
      { id: 'g_ratio2',   kind: 'ask', q: 'ratio2', title: '2-band force multiplier' },
      { id: 'g_read',     kind: 'ask', q: 'readLine', title: 'Read your line' }
    ],
    cp: [
      { id: 'g_compare2', kind: 'compare2', title: 'Compare 1 band vs. 2 bands' },
      { id: 'g_slope1',   kind: 'slope',    title: 'Find 1-band stiffness k_1' },
      { id: 'g_slope2',   kind: 'ask', q: 'slope2', title: 'Find 2-band stiffness k_2' },
      { id: 'g_read',     kind: 'ask', q: 'readLine', title: 'Read your line' }
    ],
    honors: [
      { id: 'g_compare2', kind: 'compare2', title: 'Compare 1 band vs. 2 bands' },
      { id: 'g_slope1',   kind: 'slope',    title: 'Find 1-band stiffness k_1' },
      { id: 'g_slope2',   kind: 'ask', q: 'slope2', title: 'Find 2-band stiffness k_2' },
      { id: 'g_series',   kind: 'ask', q: 'slopeSeries', title: 'End-to-end stiffness k_s' },
      { id: 'g_area',     kind: 'ask', q: 'area', title: 'Area under Force vs. Stretch' }
    ]
  };

  const PREDICT = {
    conceptual: [
      { id: 'p_predict', kind: 'predict', title: 'Predict 1 band at 3 N' },
      { id: 'p_test',    kind: 'test',    title: 'Pull 1 band & check' }
    ],
    cp: [
      { id: 'p_predict', kind: 'predict', title: 'Predict 1 band at 3 N' },
      { id: 'p_test',    kind: 'test',    title: 'Pull 1 band & check' }
    ],
    honors: [
      { id: 'p_k3',      kind: 'k3',      title: 'Step 1: 3-band stiffness k_3' },
      { id: 'p_predict', kind: 'predict', title: 'Step 2: Predict 3 bands at 3 N' },
      { id: 'p_test',    kind: 'test',    title: 'Pull 3 bands & check' }
    ]
  };

  // The virtual bench is always set up, so it has no safety checklist and no scale to choose
  const setupPages = () => (window.Site && window.Site.virtual ? SETUP.filter(p => p.kind === 'l0' || p.kind === 'choose') : SETUP);

  function pages(partId, tier) {
    if (partId === 'setup') return setupPages();
    if (partId === 'measure') return measurePages(tier);
    if (partId === 'graph') return [{ id: 'g_axes', kind: 'axes', title: 'Which goes on which axis?' }].concat(PLOTS, GRAPH[tier] || GRAPH.cp);
    if (partId === 'predict') return PREDICT[tier] || PREDICT.cp;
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
    return guided + QUIZ_POINTS * (((st.quiz && st.quiz.best) || 0) / 100);
  }

  window.Lesson = { PARTS, PART_POINTS, QUIZ_POINTS, pages, partProgress, earnedPoints };
})();
