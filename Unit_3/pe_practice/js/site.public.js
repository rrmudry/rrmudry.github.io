// Potential Energy Practice — what only the public site has: a guided lab chosen by the math it uses.
// No accounts, no grades, nothing sent anywhere. Every part is open from the start.
window.Site = {
  id: 'public',
  graded: false,
  anyPart: true,
  readTime: false,
  saveKey: 'pep_public_v1',
  title: 'Potential Energy Practice',
  about: 'Read energy graphs, then solve gravity and spring problems. New numbers every time.',
  ngss: 'HS-PS3-1 and HS-PS3-2',
  paths: [
    { id: 'patterns', label: 'Graphs and patterns', about: 'Read graphs and compare bars. Short calculations, one step at a time.', tier: 'conceptual' },
    { id: 'solve', label: 'Solve for any part', about: 'Find energy, mass, height or stiffness from equations and slopes.', tier: 'cp' },
    { id: 'challenge', label: 'Challenge', about: 'Other planets, heights below zero, square roots and straightened graphs.', tier: 'honors' }
  ]
};
