// Pulleys and Ramps Lab — what only the public site has: an open lab first, and a guided lab chosen by the math it uses.
// No accounts, no grades, nothing sent anywhere.
window.Site = {
  id: 'public',
  graded: false,
  readTime: false,
  calculator: false,
  saveKey: 'tol_public_v1',
  title: 'Pulleys and Ramps Lab',
  about: 'Lift a load with pulleys and ramps, and see how machines trade force for distance.',
  ngss: 'HS-PS3-1',
  openAbout: 'Choose the load and the machine. Then lift it.',
  paths: [
    { id: 'pattern', label: 'Find the pattern', about: 'Record your lifts and compare force, distance and work.', tier: 'conceptual' },
    { id: 'advantage', label: 'Mechanical advantage', about: 'Also find how many times a machine multiplies your force.', tier: 'cp' },
    { id: 'design', label: 'Design a ramp', about: 'Also find the shortest ramp for the force you can pull.', tier: 'honors' }
  ],
  ideas: [
    'Lift 20 kg with 1 rope, then with 2 ropes. What happens to the force? What happens to the rope distance?',
    'Find a ramp that needs the same force as a pulley with 3 ropes.',
    'Lift 20 kg with a force of only 50 N. Can you find two ways to do it?',
    'Keep the ramp at 3 m and double the load. What happens to the force? What happens to the work?',
    'Lift one load with every machine you can. Does any machine do it with less work?',
    'With 4 ropes, what is the heaviest load you can lift with less than 50 N?'
  ]
};
