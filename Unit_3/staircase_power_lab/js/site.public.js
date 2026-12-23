// Staircase Power Lab — what only the public site has: an open lab first, then a guided lab on real or virtual stairs.
// No accounts, no grades, nothing sent anywhere.
window.Site = {
  id: 'public',
  graded: false,
  saveKey: 'spl_public_v1',
  title: 'Staircase Power Lab',
  about: 'How much power does it take to climb the stairs? Find out with a virtual climber or your own staircase.',
  ngss: 'HS-PS3-1',
  openAbout: 'Pick a climber, a staircase and a time, and watch the power.',
  doneNote: 'The work was the same for all three climbs. Only the time changed, and that changed the power.',
  paths: [
    { id: 'virtual', label: 'Virtual stairs', about: 'Measure and time a virtual climber. No stairs needed.', tier: 'cp' },
    { id: 'speed', label: 'Virtual stairs, with vertical speed', about: 'A new climber, plus a second way to find power.', tier: 'honors' },
    { id: 'home', label: 'Your own stairs', about: 'Use a ruler, a real staircase and the stopwatch here.', tier: 'cp' }
  ],
  ideas: [
    'Record a 60 kg climber on 20 steps in 10 s, then in 5 s. What happens to the work? What happens to the power?',
    'Double the steps and double the time. What happens to the power?',
    'Which takes more work: 60 kg up 20 steps, or 120 kg up 10 steps?',
    'A kitchen blender uses 300 W. Find a climb that matches it.',
    'Get as close as you can to 1 horsepower (746 W) without passing it.',
    'A 40 kg climber and an 80 kg climber climb 20 steps with the same power. How do their times compare?'
  ]
};
