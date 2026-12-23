// Mechanical Work Studio — what only the public site has: an open lab first, and a guided lab chosen by the math it uses.
// No accounts, no grades, nothing sent anywhere. Every part is open from the start.
window.Site = {
  id: 'public',
  graded: false,
  anyPart: true,
  readTime: false,
  saveKey: 'wks_public_v1',
  title: 'Mechanical Work Studio',
  about: 'Pull a crate, read the work meter, and find out when a force does work.',
  ngss: 'HS-PS3-1',
  openAbout: 'Set the force, the distance and the rope angle. Then pull.',
  paths: [
    { id: 'patterns', label: 'Patterns', about: 'Twice as far, twice the work. No division.', tier: 'conceptual' },
    { id: 'slope', label: 'Graphs and slope', about: 'Find the slope of your graph, then use W = F × d.', tier: 'cp' },
    { id: 'angles', label: 'Pulling at an angle', about: 'Use W = F × d × cos θ, and work with friction.', tier: 'honors' }
  ],
  ideas: [
    'Pull with 20 N for 2 m, then for 4 m. What happens to the work?',
    'Find three different pulls that each do 120 J of work.',
    'Keep the force and distance the same and tilt the rope. Which angle does half the work of a level rope?',
    'Can a 20 N pull do more work than a 50 N pull? Find two pulls that show it.',
    'Pull with 10 N for 8 m. How far must a 40 N pull go to do the same work?',
    'Keep the force the same and pull five distances. Graph work against distance. What does the slope match?',
    'What is the most work one pull can do on this track? Which settings give it?'
  ]
};
