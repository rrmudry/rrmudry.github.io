// Roller Coaster Energy Lab — what only the public site has: an open lab first, and a guided lab chosen by the math it uses.
// No accounts, no grades, nothing sent anywhere. Every part is open from the start.
window.Site = {
  id: 'public',
  graded: false,
  anyPart: true,
  readTime: false,
  saveKey: 'cel_public_v1',
  title: 'Roller Coaster Energy Lab',
  about: 'Build a coaster track, ride it in 3D, and see where the energy goes.',
  ngss: 'HS-PS3-1 and HS-PS3-2',
  openAbout: 'Set the hills, riders and friction. Then ride it.',
  paths: [
    { id: 'steps', label: 'One step at a time', about: 'Find each energy with the steps shown.', tier: 'conceptual' },
    { id: 'algebra', label: 'Energy with algebra', about: 'Use energy conservation to find kinetic energy on a hill.', tier: 'cp' },
    { id: 'speed', label: 'Solving for speed', about: 'Use v = √(2gh) to predict speed anywhere on the track.', tier: 'honors' }
  ],
  ideas: [
    'Set the start hill to 20 m and turn friction off. What is the tallest last hill the coaster can clear?',
    'Ride with empty seats, then with full seats. What happens to the energy? What happens to the speed?',
    'Raise the start hill from 10 m to 20 m. Does the fastest speed double?',
    'A 10 m start hill gives a fastest speed of about 14 m/s. What start hill gives twice that speed?',
    'Turn friction on. How much taller than the last hill must the start hill be?',
    'After a ride, move the slider under the graph. Find a spot where PE_g and KE are equal. How high is it?',
    'Make the middle hill taller than the start hill. Where does the coaster stop?'
  ]
};
