// Work & Simple Machines Practice — what only the public site has: a guided lab chosen by the math it uses.
// No accounts, no grades, nothing sent anywhere. Every part is open from the start.
window.Site = {
  id: 'public',
  graded: false,
  anyPart: true,
  readTime: false,
  saveKey: 'smp_public_v1',
  title: 'Work & Simple Machines Practice',
  about: 'Pulleys, ramps and friction. Set up each problem, then solve it.',
  ngss: 'HS-PS3-1',
  paths: [
    { id: 'steps', label: 'One step at a time', about: 'Find the work, force or distance with W = F × d.', tier: 'conceptual' },
    { id: 'two-step', label: 'Two-step problems', about: 'Find the work first, then the ramp length, height or pull.', tier: 'cp' },
    { id: 'challenge', label: 'Challenge', about: 'Start from mass, then find the pull and the force of friction.', tier: 'honors' }
  ]
};
