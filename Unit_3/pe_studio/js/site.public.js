// Gravitational Potential Energy Studio — what only the public site has: an open lab first, and a guided lab chosen by the math it uses.
// No accounts, no grades, nothing sent anywhere. Every part is open from the start.
window.Site = {
  id: 'public',
  graded: false,
  anyPart: true,
  readTime: false,
  saveKey: 'pes_public_v1',
  title: 'Gravitational Potential Energy Studio',
  about: 'Lift a crate, choose where height is zero, and measure the energy you store.',
  ngss: 'HS-PS3-1 and HS-PS3-2',
  openAbout: 'Set the mass, the height, the h = 0 line and the planet. Then lift.',
  paths: [
    { id: 'patterns', label: 'Patterns', about: 'Twice as high, twice the energy. No division.', tier: 'conceptual' },
    { id: 'slope', label: 'Graphs and slope', about: 'Use the slope of your graph to find the mass of the crate.', tier: 'cp' },
    { id: 'worlds', label: 'Mystery world', about: 'Find the gravity of an unknown world, and work with heights below zero.', tier: 'honors' }
  ],
  ideas: [
    'Lift 4 kg to 2 m, then to 4 m. What happens to the energy?',
    'Find three different lifts on Earth that each store 120 J.',
    'Lift 2 kg to 1 m and then to 3 m. Move the h = 0 line up to 1 m and do both lifts again. What changed? What stayed the same?',
    'Can you make the energy negative? Where is the crate when that happens?',
    'Which stores more: 10 kg lifted 8 m on the Moon, or 1 kg lifted 8 m on Jupiter? Guess first.',
    'Keep everything the same and lift to five heights. Graph energy against height. What does the slope match?',
    'What is the most energy one lift can store here? Which settings give it?'
  ]
};
