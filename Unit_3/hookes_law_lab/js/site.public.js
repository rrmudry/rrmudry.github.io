// Rubber Band Stretch Lab — what only the public site has: an open lab first, and a guided lab chosen by the math it uses.
// Visitors have no lab equipment, so they pull virtual bands (scene-bench.js, app-bench.js).
// No accounts, no grades, nothing sent anywhere. Every part is open from the start.
window.Site = {
  id: 'public',
  graded: false,
  anyPart: true,
  readTime: false,
  virtual: true,
  saveKey: 'hll_public_v1',
  title: 'Rubber Band Stretch Lab',
  about: 'Pull virtual rubber bands, read the ruler, and find the pattern called Hooke’s Law.',
  ngss: 'HS-PS3-1 and HS-PS3-2',
  openAbout: 'Choose a band, hook up one, two or three, and pull.',
  paths: [
    { id: 'patterns', label: 'Patterns', about: 'Twice the pull, twice the stretch. No division.', tier: 'conceptual' },
    { id: 'slope', label: 'Graphs and slope', about: 'Find stiffness from the slope of your graph, then use x = F ÷ k.', tier: 'cp' },
    { id: 'combos', label: 'Bands in combination', about: 'Side by side, end to end, and the energy under the graph.', tier: 'honors' }
  ],
  ideas: [
    'Pull one medium band with 1 N, then with 2 N. What happens to the stretch?',
    'Pull one medium band with 2 N. Then hook up two side by side and find the pull that gives the same stretch.',
    'Loop two medium bands end to end and pull with 1 N. How does the stretch compare with one band at 1 N?',
    'Record four pulls with the same band. What does the slope of the best-fit line tell you?',
    'Which is stiffer: two thin bands side by side, or one medium band? Predict first, then test.',
    'Find two different setups that both stretch exactly 10 cm.',
    'Pull one medium band with 1 N, then 2 N, and show the math. How many times as much energy does the second pull store?'
  ]
};
