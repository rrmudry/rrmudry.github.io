// Castle Crash Lab — what only the class site has: the period picker, a version for each class, the teacher preview and
// the Desmos calculator. Sign-in, Firestore saving and grading belong here too when they are added.
(function () {
  const tierOf = period => (period === 0 ? 'honors' : period <= 3 ? 'conceptual' : 'cp');
  window.Site = {
    id: 'class', tierOf,
    saveKey: 'ccl_state_v1',
    freeName: 'Free lab',
    choices: [0, 1, 2, 3, 4, 5, 6].map(n => ({ label: String(n), period: n, tier: tierOf(n) })),
    preview: true,      // ?preview and ?view= let a teacher look at each version
    anyPart: false,     // each part opens when the one before it is finished
    readTime: true,     // after a miss, the explanation stays up for a few seconds before the next try
    graded: true,
    certPercent: 75,
    ideas: []
  };
})();
