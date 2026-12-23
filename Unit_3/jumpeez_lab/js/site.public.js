// Jumpeez Pop-Up Energy Lab — what only the public site has: an open lab first, and a guided lab chosen by the math it uses.
// Visitors have no toy, so they pop a virtual one (scene-bench.js, app-bench.js).
// No accounts, no grades, nothing sent anywhere. Every part is open from the start.
window.Site = {
  id: 'public',
  graded: false,
  anyPart: true,
  readTime: false,
  virtual: true,
  saveKey: 'jl_public_v1',
  title: 'Jumpeez Pop-Up Energy Challenge',
  about: 'Pop a virtual spring toy, measure how high it jumps, and use a graph to find mystery masses.',
  ngss: 'HS-PS3-1 and HS-PS3-2',
  openAbout: 'Choose a spring, press it down, stack washers, and pop it.',
  paths: [
    { id: 'patterns', label: 'Patterns', about: 'Easy numbers. Twice the mass, half the height.', tier: 'conceptual' },
    { id: 'calculate', label: 'Calculate', about: 'The same lab with a new toy. You calculate the new heights yourself.', tier: 'cp' }
  ],
  ideas: [
    'Pop the medium spring with no washers, then with 2. The mass doubles. What happens to the height?',
    'How many washers make the medium spring jump one third as high as it does with none?',
    'Press the medium spring all the way, then halfway. Does it jump half as high?',
    'Find the number of washers that makes the stiff spring jump as high as a medium spring with none.',
    'Record 3 pops with different washers and turn on the trendline. Predict the height with 5 washers, then test it.',
    'Pop one spring with 0, 2 and 4 washers and show the math each time. What stays the same?',
    'Find two different setups that both jump 60 cm.'
  ]
};
