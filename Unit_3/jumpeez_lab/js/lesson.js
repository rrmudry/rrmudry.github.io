// Jumpeez Pop-Up Energy Lab — streamlined 55-minute lab flow (5 washer trials + Mystery A, B & C Showdown).
(function (root) {
  const PARTS = [
    { id: 'setup',   name: 'Setup',            icon: '🔩', weight: 1.0 },
    { id: 'measure', name: 'Calibrate (0–4)',  icon: '📏', weight: 2.0 },
    { id: 'graph',   name: 'Trendline Graph',  icon: '📈', weight: 1.5 },
    { id: 'predict', name: 'Mystery Masses',   icon: '🎯', weight: 1.5 },
    { id: 'quiz',    name: 'Mastery Check',    icon: '🏆', weight: 0 }
  ];

  function pages(partId, tier = 'cp') {
    if (partId === 'setup') {
      const all = [
        { id: 's_team', kind: 'team',     title: 'Team Check-In' },
        { id: 's_safe', kind: 'safety',   title: 'Lab Safety & Hardware Check' },
        { id: 's_base', kind: 'baseline', title: 'Enter Jumpee, Rivet & Washer Masses' },
        { id: 's_pred', kind: 'pred0',    title: 'Your Prediction' }
      ];
      // The virtual bench needs no team and no safety check
      return root.Site && root.Site.virtual ? all.filter(p => p.kind === 'baseline' || p.kind === 'pred0') : all;
    }
    if (partId === 'measure') {
      return [
        { id: 'm1', kind: 'trial', n: 1, washers: 0, title: 'Trial 1: 0 Washers (Base)' },
        { id: 'm2', kind: 'trial', n: 2, washers: 1, title: 'Trial 2: 1 Washer' },
        { id: 'm3', kind: 'trial', n: 3, washers: 2, title: 'Trial 3: 2 Washers' },
        { id: 'm4', kind: 'trial', n: 4, washers: 3, title: 'Trial 4: 3 Washers' },
        { id: 'm5', kind: 'trial', n: 5, washers: 4, title: 'Trial 5: 4 Washers' }
      ];
    }
    if (partId === 'graph') {
      return [
        { id: 'g_pe',   kind: 'calcPE',  title: 'Calculate Peak PE_g (0 Washers)' },
        { id: 'g_axes', kind: 'axes',    title: 'Choose Graph Axes (h vs. m)' },
        { id: 'g_p1',   kind: 'plot', n: 1, title: 'Plot 0 Washers' },
        { id: 'g_p2',   kind: 'plot', n: 2, title: 'Plot 1 Washer' },
        { id: 'g_p3',   kind: 'plot', n: 3, title: 'Plot 2 Washers' },
        { id: 'g_p4',   kind: 'plot', n: 4, title: 'Plot 3 Washers' },
        { id: 'g_p5',   kind: 'plot', n: 5, title: 'Plot 4 Washers & Trendline' },
        { id: 'g_pat',  kind: 'pattern', title: 'Interpret Your Trendline' }
      ];
    }
    if (partId === 'predict') {
      return [
        { id: 'mys_A', kind: 'mystery', key: 'A', title: 'Mystery Mass 1' },
        { id: 'mys_B', kind: 'mystery', key: 'B', title: 'Mystery Mass 2' },
        { id: 'mys_C', kind: 'mystery', key: 'C', title: 'Mystery Mass 3' }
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
