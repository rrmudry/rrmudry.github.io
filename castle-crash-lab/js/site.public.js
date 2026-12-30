// Castle Crash Lab — what only the public site has: an open lab first, and a guided lab chosen by the math it uses.
// No accounts, no grades, nothing sent anywhere. Every part is open from the start.
window.Site = {
  id: 'public',
  saveKey: 'ccl_public_v1',
  freeName: 'Open lab',
  choices: [
    { label: 'Patterns', about: 'Multiply and cut in half. No algebra.', tier: 'conceptual' },
    { label: 'Graphs and algebra', about: 'Solve for force, time and speed.', tier: 'cp' },
    { label: 'Lines and bounces', about: 'Straighten a curve. Signs, area and crush distance.', tier: 'honors' }
  ],
  preview: false,
  anyPart: true,
  readTime: false,
  graded: false,
  ideas: [
    'Find the thinnest straw that keeps the cart off the stone. Then find the thinnest planks. Which barrier is safer for the knight?',
    'Crash once with a stiff barrier and once with a soft one. Which number on the sensor card stays the same?',
    'Make the barrier softer until it is too thin to stop the cart. What happens to the force when the cart reaches the stone?',
    'Choose My own. Find the smallest force that can stop a 100 kg cart going 6 m/s with a barrier that crushes 1.5 m.',
    'Double the speed. How many times as far does the same barrier crush?',
    'Double the mass and keep the barrier the same. What happens to the stopping time?',
    'Find two different crashes with an impulse of 480 N·s.'
  ]
};
