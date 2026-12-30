// Rocket Cart Lab — what only the public site has: an open lab first, and a guided lab chosen by the math it uses.
// No accounts, no grades, nothing sent anywhere. Every part is open from the start.
window.Site = {
  id: 'public',
  saveKey: 'rcl_public_v1',
  freeName: 'Open lab',
  choices: [
    { label: 'Patterns', about: 'Multiply whole numbers. No algebra.', tier: 'conceptual' },
    { label: 'Graphs and algebra', about: 'Find a slope. Solve for time, force and speed.', tier: 'cp' },
    { label: 'Moving starts', about: 'Negative velocity, stopping, and force that changes.', tier: 'honors' }
  ],
  preview: false,
  anyPart: true,
  readTime: false,
  graded: false,
  ideas: [
    'Launch a 2 kg cart. Then launch a 10 kg cart with the same engines and burn time. Which number stays the same?',
    'Find two different launches that both end with a momentum of 30 kg·m/s.',
    'Start the cart at −6 m/s. Find a burn that brings it to a stop.',
    'Double the engines and cut the burn time in half. What happens to the final speed?',
    'Turn on “Engines never stop.” What shape does the velocity graph make? What sets how steep it is?',
    'Start the cart at −4 m/s and end at 4 m/s. How big is the change in momentum?'
  ]
};
