// Kinetic Energy Crash Lab — what only the public site has: an open lab first, and a guided lab chosen by the math it uses.
// No accounts, no grades, nothing sent anywhere. Every part is open from the start.
window.Site = {
  id: 'public',
  graded: false,
  anyPart: true,
  readTime: false,
  saveKey: 'kcl_public_v1',
  title: 'Kinetic Energy Crash Lab',
  about: 'Crash cars, vans and trucks into a barrier. Find out what mass and speed do to kinetic energy.',
  ngss: 'HS-PS3-1 and HS-PS3-2',
  openAbout: 'Set up any crash you like and graph what you find.',
  skills: { recall: 'PE_g = m × g × h' },
  paths: [
    { id: 'patterns', label: 'Patterns', about: 'Twice as heavy, twice as fast. No algebra.', tier: 'conceptual' },
    { id: 'algebra', label: 'Graphs and algebra', about: 'Find a slope, then use KE = ½mv².', tier: 'cp' },
    { id: 'curves', label: 'Straightening a curve', about: 'Graph KE against v², and solve for speed.', tier: 'honors' }
  ],
  ideas: [
    'Crash the car at 10 m/s, then at 20 m/s. How many times as much energy does the faster crash have?',
    'Keep the speed the same and change only the mass. What shape does the graph make?',
    'Can a 1000 kg car carry more kinetic energy than a 4000 kg loaded pickup? Find two crashes that show it.',
    'Find two different crashes that both have 200,000 J.',
    'Keep the vehicle the same and try five speeds. Graph KE against speed, then against speed squared. What changed?',
    'The van at 10 m/s has 100,000 J. Predict its energy at 5 m/s before you test it.',
    'How fast must the empty car go to match the loaded pickup (4000 kg) at 8 m/s?'
  ]
};
