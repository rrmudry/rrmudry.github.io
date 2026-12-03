// Jumpeez Pop-Up Energy Lab — parts, tiered page sequences, and step-by-step credit calculation.
(function (root) {
  const PARTS = [
    { id: 'setup',   name: 'Setup',          icon: '📐', weight: 1.0 },
    { id: 'measure', name: 'Measure',        icon: '📏', weight: 2.0 },
    { id: 'graph',   name: 'Graph & Math',   icon: '📈', weight: 2.0 },
    { id: 'predict', name: 'Predict & Test', icon: '🎯', weight: 1.0 },
    { id: 'quiz',    name: 'Mastery Check',  icon: '🏆', weight: 0 }
  ];

  function pages(partId, tier = 'cp') {
    if (partId === 'setup') {
      return [
        { id: 's_safe',  kind: 'safety',   title: 'Lab Safety & Setup' },
        { id: 's_base',  kind: 'baseline', title: 'Measure Compression x & Mass m_0' },
        { id: 's_pred',  kind: 'pred0',    title: 'Your Prediction' }
      ];
    }
    if (partId === 'measure') {
      return [
        { id: 'm1', kind: 'trial', n: 1, title: 'Trial 1: Bare Jumpee' },
        { id: 'm2', kind: 'trial', n: 2, title: 'Trial 2: +1 Added Mass' },
        { id: 'm3', kind: 'trial', n: 3, title: 'Trial 3: +2 Added Masses' },
        { id: 'm4', kind: 'trial', n: 4, title: 'Trial 4: +3 Added Masses' }
      ];
    }
    if (partId === 'graph') {
      const list = [
        { id: 'g_pe',    kind: 'calcPE',     title: 'Calculate Peak PE_g (Your Data)' },
        { id: 'g_axes',  kind: 'axes',       title: 'Choose Graph A Axes (h vs. m)' },
        { id: 'g_p1',    kind: 'plot', n: 1, title: 'Plot Trial 1 (Bare)' },
        { id: 'g_p2',    kind: 'plot', n: 2, title: 'Plot Trial 2 (+1 Mass)' },
        { id: 'g_p3',    kind: 'plot', n: 3, title: 'Plot Trial 3 (+2 Masses)' },
        { id: 'g_p4',    kind: 'plot', n: 4, title: 'Plot Trial 4 (+3 Masses)' },
        { id: 'g_pat',   kind: 'pattern',    title: 'Interpret Graph A (Height vs. Mass)' },
        { id: 'g_cross', kind: 'crossing',   title: 'Graph B: PE_g & KE vs. Height' },
        { id: 'g_mid',   kind: 'midRead',    title: 'Read PE_g & KE at Mid-Flight' }
      ];
      if (tier === 'cp' || tier === 'honors') {
        list.push({ id: 'g_k', kind: 'calcK', title: 'Find Mesh Stiffness k' });
      }
      if (tier === 'honors') {
        list.push({ id: 'g_v0', kind: 'calcV0', title: 'Honors: Launch Speed v_0' });
      }
      return list;
    }
    if (partId === 'predict') {
      return [
        { id: 'p_mass', kind: 'predMass',   title: 'Weigh Mystery Mass Combo' },
        { id: 'p_calc', kind: 'predHeight', title: 'Predict Peak Height (Lock In!)' },
        { id: 'p_test', kind: 'testLaunch', title: 'Launch Live & Compare' }
      ];
    }
    return [];
  }

  function partProgress(st, partId, tier = 'cp') {
    const p = st && st.parts && st.parts[partId];
    if (!p) return 0;
    if (p.done) return 1;
    const total = pages(partId, tier).length;
    if (!total) return 0;
    return Math.min(1, Math.max(0, (p.far || 0) / total));
  }

  function earnedPoints(st, tier = 'cp') {
    const guided = PARTS.reduce((sum, p) => sum + p.weight * partProgress(st, p.id, tier), 0);
    const quizPts = ((st && st.quiz && st.quiz.best) || 0) / 100 * 4;
    return guided + quizPts;
  }

  const Lesson = { PARTS, pages, partProgress, earnedPoints };
  root.Lesson = Lesson;
  if (typeof module !== 'undefined' && module.exports) module.exports = Lesson;
})(typeof window !== 'undefined' ? window : globalThis);
