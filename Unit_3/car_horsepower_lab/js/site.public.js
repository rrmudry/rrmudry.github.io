// Cars & Horsepower — what only the public site has: an open lab first, then the guided lab.
// No accounts, no grades, nothing sent anywhere. Every step is open from the start.
window.Site = {
  id: 'public',
  graded: false,
  anyPart: true,
  readTime: false,
  saveKey: 'chl_public_v1',
  title: 'Cars & Horsepower',
  about: 'Drive a car up a hill and find out how much power the climb takes.',
  ngss: 'HS-PS3-1',
  openAbout: 'Set the mass, the hill height and the climb time. Then drive.',
  paths: [
    { id: 'guided', label: 'Work, power and horsepower', about: 'Eight short steps with no long calculations.', tier: 'conceptual' }
  ],
  ideas: [
    'Climb the hill in 10 s, then in 5 s. What happens to the work? What happens to the power?',
    'Keep the hill and the time the same. Double the mass. What happens to the power?',
    'Find two different climbs that both need 15,000 W.',
    'Can a 500 kg car need more power than a 3,000 kg truck? Find two climbs that show it.',
    'Keep the car and the hill the same and try five different times. Graph power against time. Is it a straight line?',
    'What is the most power a climb can need here? How does it compare with a 400 hp sports car?',
    'Imagine an engine with only 1 hp (746 W). About how long would it take to lift a 750 kg car up a 10 m hill?'
  ]
};
