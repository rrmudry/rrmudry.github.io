// Roller Coaster Energy Lab — 5-part guided progression (6 pts guided + 4 pts Mastery Check = 10 pts).
(function (root) {
  const PARTS = [
    { id: 'look',   name: 'Observe',          icon: '🎢', weight: 1.0 },
    { id: 'ledger', name: 'Energy Ledger',    icon: '📊', weight: 1.75 },
    { id: 'hills',  name: 'Hills & Friction', icon: '⛰️', weight: 1.75 },
    { id: 'mass',   name: 'Mass & Speed',     icon: '⚖️', weight: 1.5 },
    { id: 'quiz',   name: 'Mastery Check',    icon: '🏆', weight: 0 }
  ];

  function pages(partId, tier = 'cp') {
    if (partId === 'look') {
      return [
        { id: 'l_ride',  kind: 'obs_ke',    title: 'Watch Energy Transform' },
        { id: 'l_total', kind: 'obs_total', title: 'What Stays Constant?' },
        { id: 'l_pred',  kind: 'pred_hill', title: 'Predict: Can It Clear a Taller Hill?' }
      ];
    }
    if (partId === 'ledger') {
      const list = [
        { id: 'e_A', kind: 'station', st: 'A', title: 'Station A: Start Hill' },
        { id: 'e_B', kind: 'station', st: 'B', title: 'Station B: Valley Floor' },
        { id: 'e_C', kind: 'station', st: 'C', title: 'Station C: Mid Hill' },
        { id: 'e_D', kind: 'station', st: 'D', title: 'Station D: Finish Hill' }
      ];
      if (tier === 'honors') {
        list.push({ id: 'e_vB', kind: 'honors_vB', title: 'Bottom Speed from Energy' });
      }
      return list;
    }
    if (partId === 'hills') {
      return [
        { id: 'h_clear', kind: 'hill_clear', title: 'Clear Target Hill (No Friction)' },
        { id: 'h_fric',  kind: 'hill_fric',  title: 'Turn Track Friction ON' },
        { id: 'h_heat',  kind: 'hill_heat',  title: 'Measure Thermal Energy Loss' }
      ];
    }
    if (partId === 'mass') {
      const list = [
        { id: 'm_pred', kind: 'mass_pred', title: 'Predict: Double the Coaster Mass' },
        { id: 'm_test', kind: 'mass_test', title: 'Test Empty vs. Full Coaster' },
        { id: 'm_rule', kind: 'mass_rule', title: 'Energy vs. Speed Conclusion' }
      ];
      if (tier === 'honors') {
        list.push({ id: 'm_vC', kind: 'honors_vC', title: 'Predict Mid-Hill Speed' });
      }
      return list;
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
