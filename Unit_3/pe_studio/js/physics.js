// Gravitational Potential Energy Studio — physics, instrument checks, the graph, and grading.
// The big idea: lifting an object stores gravitational potential energy PE_g = m × g × h (in joules).
// Absolute PE_g depends on where we set h = 0, while changes ΔPE_g = m × g × Δh stay identical for everyone.
//   conceptual (P1–3): reads the pattern from the table: twice the height, twice the PE_g. No division.
//   cp (P4–6):         finds the slope of PE_g against h, divides by g = 10 m/s² to match the mass scale.
//   honors (P0):       tests a lander rig on a mystery world (Moon, Mars, Venus, or Jupiter) and finds g = slope ÷ m.
// Every wrong answer is compared against known mistakes, so the student hears WHY. Mistake ids feed the teacher monitor.

(function () {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [b[i], b[j]] = [b[j], b[i]];
    }
    return b;
  };
  const round = (v, d = 2) => Math.round(v * 10 ** d) / 10 ** d;

  // Whole numbers stay whole, then 1 decimal, 2 when small
  function fmt(v) {
    const s = Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : Math.abs(v) < 10 ? String(round(v, 2)) : String(round(v, 1));
    return s.replace(/^-/, '−');   // a real minus sign
  }
  const near = (v, target, rel = 0.02, abs = 0.05) => Math.abs(v - target) <= Math.max(Math.abs(target) * rel, abs);
  function parseNum(raw) {
    const v = parseFloat(String(raw).replace(',', '.').replace(/[−–]/g, '-').replace(/[^0-9.\-eE]/g, ''));
    return isFinite(v) ? v : null;
  }

  // ---------- The apparatus: a hoist tower with mass scale, vertical tape measure, and energy meter ----------
  const G = 10;                                       // m/s², on Earth, in this class
  const DIAL = { max: 10, tol: 0.12 };                // mass scale in kg; 0.2 kg per small mark
  const TRACK = { max: 8 };                           // vertical tape measure runs from 0 to 8 m
  const TRIALS = { conceptual: 5, cp: 5, honors: 6 };
  const TEST_H = { conceptual: 8, cp: 7.5, honors: 7.5 };   // never offered during trials, so the prediction is new
  const H_RANGE = { conceptual: { min: 1, max: 6, step: 1 }, cp: { min: 0.8, max: 6.2, step: 0.1 }, honors: { min: 0.8, max: 6.2, step: 0.1 } };

  const WORLDS = [
    { id: 'moon', name: 'Moon', g: 1.6, masses: [4.0, 5.0, 6.0] },
    { id: 'mars', name: 'Mars', g: 3.7, masses: [3.0, 4.0, 5.0] },
    { id: 'venus', name: 'Venus', g: 8.9, masses: [2.4, 3.0, 3.6] },
    { id: 'jupiter', name: 'Jupiter', g: 24.8, masses: [1.2, 1.6, 2.0] }
  ];

  // Each student gets their own mass (and mystery world in Honors), so neighboring tables differ.
  const RIGS = {
    conceptual: [2, 3, 4, 5, 6].map(m => ({ m, g: G, world: 'Earth', worldId: 'earth' })),
    cp: [2.2, 2.6, 3.2, 3.4, 3.8, 4.2, 4.6, 5.2, 5.6, 6.4].map(m => ({ m, g: G, world: 'Earth', worldId: 'earth' })),
    honors: WORLDS.reduce((all, w) => all.concat(w.masses.map(m => ({ m, g: w.g, world: w.name, worldId: w.id }))), [])
  };
  function newRig(tier) {
    return Object.assign({}, pick(RIGS[tier] || RIGS.cp));
  }

  const slopeOf = rig => rig.m * rig.g;               // J per m (= weight in N)
  const peAt = (rig, h) => rig.m * rig.g * (h - (rig.zero || 0));   // h on the tape; rig.zero is where h = 0 sits (the floor, except in the open lab)
  const meter = (rig, h) => round(peAt(rig, h), 1);   // the PE meter displays one decimal place

  // Which height each trial asks for. Periods 1–3 use 1, 2, 3, 4, 5 m so doubling and tripling sit in the table.
  const WORDS = ['', '', 'twice', '3 times'];
  function heightRule(tier, n, table = []) {
    const used = table.slice(0, n - 1).map(r => r.set);
    if (tier === 'conceptual') {
      if (n === 1) return { text: 'Set the lift height to 1 m.', ok: s => s === 1, why: 'Trial 1 uses 1 m. Slide the height to 1 m.' };
      if (n === 2 || n === 3) return { text: `Set the height to ${WORDS[n]} as high as Trial 1.`, ok: s => s === n, why: `Trial 1 was 1 m. ${WORDS[n][0].toUpperCase() + WORDS[n].slice(1)} as high is ${n} × 1 m.` };
      if (n === 4) return { text: 'Set the height to twice as high as Trial 2.', ok: s => s === 4, why: 'Trial 2 was 2 m. Twice as high is 2 × 2 m.' };
      return { text: 'Set the lift height to 5 m.', ok: s => s === 5, why: 'This trial uses 5 m.' };
    }
    if (n === 1) return { text: 'Start low: a lift of 2 m or less.', ok: s => s <= 2.0001, why: 'Start with a low lift: 2 m or less. Watch the orange stop marker on the tape.' };
    if (n === 2) return { text: 'Now go high: a lift of 5 m or more.', ok: s => s >= 4.9999, why: 'This trial needs a high lift: 5 m or more.' };
    return {
      text: 'Pick a height in between, not close to one you tried.',
      ok: s => used.every(u => Math.abs(u - s) >= 0.45),
      why: 'That is too close to a height already in your table. Move the orange stop marker at least half a meter away from the others.'
    };
  }

  // Simulated trial table for teacher/preview inspection of Graph It without running every trial
  const SAMPLE_SETS = { conceptual: [1, 2, 3, 4, 5], cp: [1.5, 5.5, 3.2, 2.4, 4.3], honors: [1.2, 5.6, 2.5, 3.4, 4.4, 6.2] };
  function sampleTable(tier, rig) {
    return (SAMPLE_SETS[tier] || SAMPLE_SETS.cp).map(set => ({ set, h: set, m: rig.m, PE: meter(rig, set) }));
  }

  // ---------- Reading the three instruments. Never says the value or leaks which way to go. ----------
  const isAbout = (x, v, tol) => typeof v === 'number' && Math.abs(x - v) <= tol;
  function checkMass(raw, m, h, PE) {
    const x = parseNum(raw);
    if (x === null) return { ok: false, mistake: 'blank', msg: 'Read the mass scale dial and type the mass.' };
    if (Math.abs(x - m) <= DIAL.tol) return { ok: true };
    if (isAbout(x, PE, 0.6)) return { ok: false, mistake: 'mass_gave_pe', msg: 'That is the energy meter, in joules (J). The mass is on the round scale dial, in kilograms (kg).' };
    if (isAbout(x, h, 0.051) && Math.abs(m - h) > 0.15) return { ok: false, mistake: 'mass_gave_h', msg: 'That is the height on the tape. The mass is on the round scale dial.' };
    if (isAbout(x, m * G, 0.6)) return { ok: false, mistake: 'mass_gave_weight', msg: 'That looks like the weight in newtons (m × 10). The round dial measures mass in kilograms (kg).' };
    if (near(x, m * 10, 0.03) || near(x, m / 10, 0.03)) return { ok: false, mistake: 'mass_scale', msg: 'Check the size of the marks. The numbers on the dial go up by 1 kg, and each small mark is 0.2 kg.' };
    if (Math.abs(x - m) <= 0.85) return { ok: false, mistake: 'mass_close', msg: 'Close. Find the last numbered mark the needle has passed, then count the small marks after it. Each small mark is 0.2 kg. Use the close-up.' };
    return { ok: false, mistake: 'mass_far', msg: 'That does not match the dial. Find the two whole numbers the needle is between. Each small mark between them is 0.2 kg.' };
  }
  function checkHeight(raw, h, m, PE) {
    const x = parseNum(raw);
    if (x === null) return { ok: false, mistake: 'blank', msg: 'Read the vertical tape measure at the red pointer and type the height.' };
    if (Math.abs(x - h) <= 0.051) return { ok: true };
    if (isAbout(x, m, 0.12) && Math.abs(m - h) > 0.15) return { ok: false, mistake: 'h_gave_mass', msg: 'That is the mass in kg. The height is on the vertical tape measure, in meters (m).' };
    if (isAbout(x, PE, 0.6)) return { ok: false, mistake: 'h_gave_pe', msg: 'That is the energy meter. The height is on the vertical tape measure beside the crate.' };
    if (near(x, h * 100, 0.01, 0.6)) return { ok: false, mistake: 'h_cm', msg: 'That is in centimeters. Record the height in meters: the big numbers on the tape are meters.' };
    if (Math.abs(x - h) <= 0.35) return { ok: false, mistake: 'h_close', msg: 'Close. Find the last big number below the red pointer. Then count the small marks above it: each one is 0.1 m. Use the tape close-up.' };
    return { ok: false, mistake: 'h_far', msg: 'That does not match the tape. Look where the red pointer on the crate meets the vertical tape.' };
  }
  function checkPE(raw, PE, m, h) {
    const x = parseNum(raw);
    if (x === null) return { ok: false, mistake: 'blank', msg: 'Read the potential energy meter and type the energy.' };
    if (Math.abs(x - PE) <= 0.55) return { ok: true };
    if (isAbout(x, m, 0.12)) return { ok: false, mistake: 'pe_gave_mass', msg: 'That is the mass in kg. Read the green energy meter, in joules (J).' };
    if (isAbout(x, h, 0.051)) return { ok: false, mistake: 'pe_gave_h', msg: 'That is the height in m. Read the green energy meter, in joules (J).' };
    return { ok: false, mistake: 'pe_far', msg: 'That does not match the energy meter. Copy the number shown on the meter.' };
  }

  // ---------- The graph: potential energy against height ----------
  const BOX = { x0: 96, x1: 724, y0: 436, y1: 36 };
  const X_AXIS = { key: 'h', sym: 'h', label: 'height above h = 0, h (m)', max: 8, step: 1, minor: 0.5 };
  // Tall enough for 8 m, in clean counting steps
  function peAxis(slope) {
    const top = slope * TRACK.max * 1.02;
    const max = [50, 100, 150, 200, 250, 300, 400, 500, 600].find(m => m >= top) || 600;
    const step = max <= 100 ? 10 : max <= 200 ? 25 : max <= 400 ? 50 : 100;
    return { sym: 'PE_g', label: 'potential energy, PE_g (J)', max, step, minor: step / 5 };
  }
  function graphSpec(rig) { return { x: Object.assign({}, X_AXIS), y: peAxis(slopeOf(rig)), box: BOX }; }
  const specFor = slope => ({ x: Object.assign({}, X_AXIS), y: peAxis(slope), box: BOX });
  const toPx = (spec, x, y) => ({
    x: spec.box.x0 + (x / spec.x.max) * (spec.box.x1 - spec.box.x0),
    y: spec.box.y0 - ((y - (spec.y.min || 0)) / (spec.y.max - (spec.y.min || 0))) * (spec.box.y0 - spec.box.y1)
  });
  const fromPx = (spec, px, py) => ({
    x: ((px - spec.box.x0) / (spec.box.x1 - spec.box.x0)) * spec.x.max,
    y: ((spec.box.y0 - py) / (spec.box.y0 - spec.box.y1)) * spec.y.max
  });
  const rowXY = row => ({ x: row.h, y: row.PE });
  const PLOT_TOL = 14;
  function checkPlot(spec, click, target) {
    const t = toPx(spec, target.x, target.y);
    const dx = Math.abs(click.x - t.x), dy = Math.abs(click.y - t.y);
    if (Math.hypot(dx, dy) <= PLOT_TOL) return { ok: true };
    if (dx <= PLOT_TOL) return { ok: false, mistake: 'plot_y', msg: `You are above the right spot on the bottom axis. Now check the energy: go up to PE_g = ${fmt(target.y)} J.` };
    if (dy <= PLOT_TOL) return { ok: false, mistake: 'plot_x', msg: `The energy height is right. Now slide sideways to h = ${fmt(target.x)} m on the bottom axis.` };
    return { ok: false, mistake: 'plot_off', msg: `Start on the bottom axis at h = ${fmt(target.x)} m. Go straight up until you are level with PE_g = ${fmt(target.y)} J.` };
  }
  const farApart = (spec, p, q) => Math.abs(p.x - q.x) >= spec.x.max * 0.2;

  // A height for reading the line: between the student's trials, not in the table
  function readSpot(table) {
    const used = table.map(r => r.h);
    const options = [1.5, 2.5, 3.5, 4.5, 5.5].filter(x => used.every(u => Math.abs(u - x) >= 0.3));
    return options.length ? pick(options) : 2.75;
  }

  // ---------- Showing and checking Desmos calculator work ----------
  function workProblem(work, needs = {}) {
    if (!work.fns.length && work.nums.length <= 1 && !/\\pi/.test(work.latex || '')) return 'Type the whole calculation into the calculator, not just the answer.';
    if (needs.fn && !work.fns.includes(needs.fn)) return `Your calculation needs to use the ${needs.label || needs.fn} button.`;
    const has = n => work.nums.some(w => Math.abs(w - Math.abs(n)) <= Math.max(Math.abs(n) * 0.015, 0.0051));
    const routes = needs.routes || [];
    if (routes.length && !routes.some(r => r.every(has))) {
      return `Your calculation needs to use ${needs.from || 'the numbers from this problem'}. Look for ${routes[0].map(n => fmt(Math.abs(n))).join(' and ')}.`;
    }
    return null;
  }

  // One step per line with equals signs lined up, never chained
  function stack(calc) {
    const [sym, ...steps] = calc.split(' = ');
    if (!steps.length) return `<span class="formula">${calc}</span>`;
    return `<span class="calc-stack">${steps.map(s => `<span class="calc-sym">${sym}</span><span>=</span><span>${s}</span>`).join('')}</span>`;
  }

  function grade(q, raw) {
    const v = parseNum(raw);
    const worked = q.right ? `<br><span class="worked">The right way: ${stack(q.right)}</span>` : '';
    if (v === null) return { ok: false, retry: true, mistake: 'blank', msg: q.calc && window.Desmos ? 'Use the calculator, then press "Use calculator answer".' : 'Type your answer in the box.' };
    if (near(v, q.target, q.rel === undefined ? 0.02 : q.rel, q.abs === undefined ? 0.05 : q.abs)) return { ok: true, msg: q.right ? stack(q.right) : '' };
    const hit = q.mistake ? q.mistake(v) : null;
    if (q.own || (hit && hit[2])) return { ok: false, retry: true, mistake: hit ? hit[0] : 'other', msg: hit ? hit[1] : 'Not quite. Check the numbers you used.' };
    return { ok: false, mistake: hit ? hit[0] : 'other', msg: (hit ? hit[1] : 'Not quite.') + worked };
  }

  window.PEcore = {
    pick, shuffle, round, fmt, near, parseNum, G, DIAL, TRACK, TRIALS, TEST_H, H_RANGE, WORLDS, RIGS, newRig,
    slopeOf, peAt, meter, heightRule, sampleTable, checkMass, checkHeight, checkPE,
    BOX, X_AXIS, peAxis, graphSpec, specFor, toPx, fromPx, rowXY, PLOT_TOL, checkPlot, farApart, readSpot,
    workProblem, stack, grade
  };
})();
