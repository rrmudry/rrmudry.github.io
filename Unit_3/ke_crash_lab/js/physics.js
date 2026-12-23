// Kinetic Energy Crash Lab — physics, the instruments, data checks, graph checks and showing work.
// The big idea: a moving object carries kinetic energy KE = ½ × m × v² (joules). In a crash test the energy-absorbing
// barrier soaks up all of it, so the barrier's impact energy meter reads the vehicle's KE.
// Twice the mass → twice the KE (a straight line). Twice the speed → 4 times the KE (a curve), because speed is squared.
//   conceptual (P1–3): reads the pattern from the table: "twice the speed, 4 times the energy." No division.
//   cp (P4–6):         slope of KE against m, then finds KE = ½ × m × v² from their own rows and predicts a new speed.
//   honors (P0):       straightens KE against v² and gets the mass from the slope (slope = ½ × m).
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
  // Whole numbers stay whole (with commas from 10,000 up), then 1 decimal, 2 when small
  function fmt(v) {
    if (typeof v !== 'number' || !isFinite(v)) return String(v);
    const neg = v < 0, a = Math.abs(v);
    let s;
    if (Math.abs(a - Math.round(a)) < 1e-9) s = a >= 10000 ? Math.round(a).toLocaleString('en-US') : String(Math.round(a));
    else s = a < 10 ? String(round(a, 2)) : a >= 10000 ? round(a, 0).toLocaleString('en-US') : String(round(a, 1));
    return neg ? `−${s}` : s;
  }
  const near = (v, target, rel = 0.02, abs = 0.05) => Math.abs(v - target) <= Math.max(Math.abs(target) * rel, abs);
  // Accepts 128000, 128,000 and 128 000 as the same number; a lone comma is a decimal point (2,5)
  function parseNum(raw) {
    let s = String(raw === null || raw === undefined ? '' : raw).trim().replace(/[−–]/g, '-').replace(/\s+/g, '');
    if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
    else s = s.replace(',', '.');
    const v = parseFloat(s.replace(/[^0-9.\-eE]/g, ''));
    return isFinite(v) ? v : null;
  }

  // ---------- The vehicles and their loads ----------
  const G = 10;   // m/s², used only when the Mastery Check brings back PE_g = m × g × h
  const VEH = {
    car: { id: 'car', name: 'Compact car', short: 'car', icon: '🚗', m: 1000 },
    van: { id: 'van', name: 'Delivery van', short: 'van', icon: '🚐', m: 2000 },
    truck: { id: 'truck', name: 'Pickup truck', short: 'pickup', icon: '🛻', m: 3000 }
  };
  const VEH_IDS = ['car', 'van', 'truck'];
  const CRATE = 500;          // kg, each crate is stenciled "500 kg"
  const MAX_CRATES = 2;
  const massOf = (veh, crates) => VEH[veh].m + CRATE * (crates || 0);
  const ke = (m, v) => 0.5 * m * v * v;
  const meterJ = (m, v) => Math.round(ke(m, v));   // the impact energy meter shows whole joules
  const loadName = (veh, crates) => `${VEH[veh].icon} ${VEH[veh].name}${crates ? ` + ${crates} crate${crates > 1 ? 's' : ''}` : ''}`;

  // ---------- Each student's test day ----------
  // The Mass Test runs at one locked speed, and the Speed Test uses one loaded vehicle, so neighbors' tables differ.
  const MASS_SPEEDS = [6, 8, 10, 12];
  const SPEED_LOADS = [{ veh: 'car', crates: 0 }, { veh: 'car', crates: 1 }, { veh: 'van', crates: 0 }, { veh: 'van', crates: 1 }];
  // The First Crash: the bell-ringer's heavy SUV against a light, fast sedan, as a van and a car
  const DUEL = [
    { id: 'van', veh: 'van', crates: 0, icon: '🚐', name: 'Delivery van', m: 2000, v: 10 },
    { id: 'car', veh: 'car', crates: 0, icon: '🚗', name: 'Compact car', m: 1000, v: 20 }
  ];
  const newRig = () => Object.assign({ v0: pick(MASS_SPEEDS) }, pick(SPEED_LOADS));
  const rigMass = rig => massOf(rig.veh, rig.crates);

  // ---------- Instruments ----------
  // Truck scale: a round dial in kg. Numbered every 1000 kg, a longer mark every 500 kg, small marks every 100 kg.
  const SCALE = { max: 5000, label: 1000, mid: 500, minor: 100, tol: 60 };
  const SLIDER = { min: 2, max: 24, step: 1 };
  const TRIALS = { mass: { conceptual: 5, cp: 5, honors: 5 }, speed: { conceptual: 5, cp: 5, honors: 6 } };

  // Readings against the simulation. Never says the value or which way to go.
  function checkMass(raw, m, o = {}) {
    const x = parseNum(raw);
    if (x === null) return { ok: false, mistake: 'blank', msg: 'Read the truck scale dial and type the mass.' };
    if (Math.abs(x - m) <= SCALE.tol) return { ok: true };
    if (o.KE && near(x, o.KE, 0.01, 2)) return { ok: false, mistake: 'mass_gave_ke', msg: 'That is the energy meter, in joules (J). The mass is on the round truck scale dial, in kilograms (kg).' };
    if (o.v !== undefined && Math.abs(x - o.v) < 0.51) return { ok: false, mistake: 'mass_gave_v', msg: 'That is the speed from the radar sign. The mass is on the round truck scale dial.' };
    if (near(x, m / 1000, 0.01, 0.01)) return { ok: false, mistake: 'mass_thousands', msg: 'The numbers on the dial mean thousands: the 1 is 1000 kg. Type the whole mass in kg.' };
    if (o.empty && Math.abs(x - o.empty) <= SCALE.tol && o.empty !== m) return { ok: false, mistake: 'mass_no_crates', msg: 'That is the vehicle alone. The scale weighs everything on it, crates too. Read the needle.' };
    if (Math.abs(x - m) <= 600) return { ok: false, mistake: 'mass_close', msg: 'Close. Find the last numbered mark the needle passed, then count the small marks after it. Each small mark is 100 kg.' };
    return { ok: false, mistake: 'mass_far', msg: 'That does not match the dial. Find the two numbers the needle is between. Each small mark between them is 100 kg.' };
  }
  function checkSpeed(raw, v) {
    const x = parseNum(raw);
    if (x === null) return { ok: false, mistake: 'blank', msg: 'Read the radar speed sign and type the speed.' };
    if (Math.abs(x - v) <= 0.051) return { ok: true };
    return { ok: false, mistake: 'speed_misread', msg: 'That is not what the radar sign showed. Read the speed on the radar sign, in m/s.' };
  }
  function checkKE(raw, J, o = {}) {
    const x = parseNum(raw);
    if (x === null) return { ok: false, mistake: 'blank', msg: 'Read the impact energy meter and type the energy.' };
    if (Math.abs(x - J) <= Math.max(1, J * 0.002)) return { ok: true };
    if (o.m && Math.abs(x - o.m) <= SCALE.tol) return { ok: false, mistake: 'ke_gave_mass', msg: 'That is the mass in kg. The energy is on the impact energy meter, in joules (J).' };
    if (o.v !== undefined && Math.abs(x - o.v) < 0.51) return { ok: false, mistake: 'ke_gave_v', msg: 'That is the speed. The energy is on the impact energy meter, in joules (J).' };
    if (near(x * 1000, J, 0.01) || near(x, J / 1000, 0.01)) return { ok: false, mistake: 'ke_thousands', msg: 'The meter reads in joules. Type every digit it shows, not thousands.' };
    if (near(x * 10, J, 0.005) || near(x / 10, J, 0.005)) return { ok: false, mistake: 'ke_zeros', msg: 'Count the digits again. You have one zero too many or too few.' };
    return { ok: false, mistake: 'ke_far', msg: 'That does not match the impact energy meter. Copy the number it shows after the crash.' };
  }

  // ---------- The trials for each class ----------
  const word = n => (n === 2 ? 'twice' : `${n} times`);
  const cap = s => s[0].toUpperCase() + s.slice(1);
  // Mass Test: which mass each trial asks for. Periods 1–3 build 1×, 2×, 3× and 4× of Trial 1 so the pattern sits in the table.
  function massRule(tier, n, table = []) {
    const used = table.slice(0, n - 1).map(r => r.m);
    const fresh = m => !used.includes(m);
    if (tier === 'conceptual') {
      if (n === 1) return { text: 'Trial 1: the compact car with no crates.', ok: m => m === 1000, why: 'Trial 1 uses the compact car with no crates.' };
      if (n === 2) return { text: 'Make the mass twice as big as Trial 1.', ok: m => m === 2000, why: 'Trial 1 was 1000 kg. Twice as big is 2 × 1000 kg. Change the vehicle or add crates.' };
      if (n === 3) return { text: 'Make the mass 3 times as big as Trial 1.', ok: m => m === 3000, why: 'Trial 1 was 1000 kg. 3 times as big is 3 × 1000 kg.' };
      if (n === 4) return { text: 'Make the mass twice as big as Trial 2.', ok: m => m === 4000, why: 'Trial 2 was 2000 kg. Twice as big is 2 × 2000 kg.' };
      return { text: 'Pick a mass you have not tried yet.', ok: fresh, why: 'That mass is already in your table. Change the vehicle or the crates.' };
    }
    if (n === 1) return { text: 'Start light: 1500 kg or less.', ok: m => m <= 1500, why: 'Start with a light load: 1500 kg or less.' };
    if (n === 2) return { text: 'Now go heavy: 3500 kg or more.', ok: m => m >= 3500, why: 'This trial needs a heavy load: 3500 kg or more. Add crates.' };
    return { text: 'Pick a mass you have not tried yet.', ok: fresh, why: 'That mass is already in your table. Change the vehicle or the crates.' };
  }
  // Speed Test: Periods 1–3 use 4, 8, 12, 16, 20 m/s. CP and Honors choose, but Trial 2 doubles Trial 1, so a doubling sits in every table.
  function speedRule(tier, n, table = []) {
    const used = table.slice(0, n - 1).map(r => r.v);
    if (tier === 'conceptual') {
      if (n === 1) return { text: 'Trial 1: set the speed to 4 m/s.', ok: v => v === 4, why: 'Trial 1 uses 4 m/s.' };
      if (n === 2) return { text: 'Go twice as fast as Trial 1.', ok: v => v === 8, why: 'Trial 1 was 4 m/s. Twice as fast is 2 × 4 m/s.' };
      if (n === 3) return { text: 'Go 3 times as fast as Trial 1.', ok: v => v === 12, why: 'Trial 1 was 4 m/s. 3 times as fast is 3 × 4 m/s.' };
      if (n === 4) return { text: 'Go twice as fast as Trial 2.', ok: v => v === 16, why: 'Trial 2 was 8 m/s. Twice as fast is 2 × 8 m/s.' };
      return { text: 'Trial 5: set the speed to 20 m/s.', ok: v => v === 20, why: 'Trial 5 uses 20 m/s.' };
    }
    if (n === 1) return { text: 'Start slow: 6 m/s or less.', ok: v => v <= 6, why: 'Start with a slow trial: 6 m/s or less.' };
    if (n === 2) { const t = table[0] ? table[0].v : 4; return { text: 'Now go twice as fast as Trial 1.', ok: v => v === 2 * t, why: `Trial 1 was ${fmt(t)} m/s. Twice as fast is 2 × ${fmt(t)} m/s.` }; }
    if (n === 3) return { text: 'Go fast: 18 m/s or more.', ok: v => v >= 18, why: 'This trial needs a fast speed: 18 m/s or more.' };
    return { text: 'Pick a speed you have not tried, at least 2 m/s from the others.', ok: v => used.every(u => Math.abs(u - v) >= 2), why: 'That is too close to a speed already in your table. Move at least 2 m/s away from the others.' };
  }
  // The untested speed each class predicts and then crashes: 3 times Trial 2 for Periods 1–3, a new speed for the others
  function testSpeed(tier, table) {
    if (tier === 'conceptual') return 24;
    const used = table.map(r => r.v);
    return [23, 21, 22, 19, 17, 15, 13].find(v => used.every(u => Math.abs(u - v) >= 1)) || 23;
  }

  // ---------- Graphs ----------
  const BOX = { x0: 110, x1: 724, y0: 436, y1: 36 };
  const AX = {
    m: { key: 'm', sym: 'm', label: 'mass, m (kg)', max: 5000, step: 1000, minor: 250 },
    v: { key: 'v', sym: 'v', label: 'speed, v (m/s)', max: 25, step: 5, minor: 1 },
    v2: { key: 'v2', sym: 'v²', label: 'speed squared, v² (m²/s²)', max: 600, step: 100, minor: 25 }
  };
  // Tall enough for the biggest energy, in clean counting steps
  const KE_TOPS = [20000, 40000, 50000, 80000, 100000, 150000, 200000, 250000, 300000, 400000, 500000, 600000, 800000, 1000000, 1500000];
  function keAxis(top) {
    const max = KE_TOPS.find(t => t >= top * 1.02) || 1000000;
    // the smallest clean step that gives at most 8 numbered lines
    const step = [2500, 5000, 10000, 20000, 25000, 50000, 100000, 200000].find(s => Math.abs(max / s - Math.round(max / s)) < 1e-9 && max / s <= 8) || max / 5;
    return { key: 'KE', sym: 'KE', label: 'kinetic energy, KE (J)', max, step, minor: step / 5 };
  }
  function graphSpec(kind, rig) {
    if (kind === 'mass') return { x: AX.m, y: keAxis(ke(4000, rig.v0)), box: BOX };
    const y = keAxis(ke(rigMass(rig), 24));
    return { x: kind === 'speed2' ? AX.v2 : AX.v, y, box: BOX };
  }
  const toPx = (spec, x, y) => ({ x: spec.box.x0 + (x / spec.x.max) * (spec.box.x1 - spec.box.x0), y: spec.box.y0 - (y / spec.y.max) * (spec.box.y0 - spec.box.y1) });
  const fromPx = (spec, px, py) => ({ x: ((px - spec.box.x0) / (spec.box.x1 - spec.box.x0)) * spec.x.max, y: ((spec.box.y0 - py) / (spec.box.y0 - spec.box.y1)) * spec.y.max });
  // A table row's place on the graph, from the student's own recorded numbers
  const rowXY = (kind, row) => ({ x: kind === 'mass' ? row.m : kind === 'speed2' ? row.v2 : row.v, y: row.KE });
  const PLOT_TOL = 16;   // scene pixels
  function checkPlot(spec, click, target) {
    const t = toPx(spec, target.x, target.y), dx = Math.abs(click.x - t.x), dy = Math.abs(click.y - t.y);
    const xs = `${spec.x.sym} = ${fmt(target.x)}`, ys = `KE = ${fmt(target.y)} J`;
    if (Math.hypot(dx, dy) <= PLOT_TOL) return { ok: true };
    if (dx <= PLOT_TOL) return { ok: false, mistake: 'plot_y', msg: `You are above the right spot on the bottom axis. Now check the height: go up to ${ys}.` };
    if (dy <= PLOT_TOL) return { ok: false, mistake: 'plot_x', msg: `The height is right. Now slide sideways to ${xs} on the bottom axis.` };
    return { ok: false, mistake: 'plot_off', msg: `Start on the bottom axis at ${xs}. Go straight up until you are level with ${ys}.` };
  }
  const farApart = (spec, p, q) => Math.abs(p.x - q.x) >= spec.x.max * 0.2;
  // The best line through 0 (KE = s × x) or the best curve KE = k × v², through the student's own points
  function fitThrough0(points) {
    let num = 0, den = 0;
    points.forEach(p => { num += p.x * p.y; den += p.x * p.x; });
    return den ? num / den : 0;
  }
  function fitSquare(points) {
    let num = 0, den = 0;
    points.forEach(p => { num += p.y * p.x * p.x; den += p.x ** 4; });
    return den ? num / den : 0;
  }

  // ---------- Showing and checking work ----------
  function workProblem(work, needs = {}) {
    if (!work.fns.length && work.nums.length <= 1) return 'Type the whole calculation into the calculator, not just the answer.';
    if (needs.fn && !work.fns.includes(needs.fn)) return `Your calculation needs to use the ${needs.label || needs.fn} button.`;
    const has = n => work.nums.some(w => Math.abs(w - Math.abs(n)) <= Math.max(Math.abs(n) * 0.015, 0.0051));
    const routes = needs.routes || [];
    if (routes.length && !routes.some(r => r.every(has))) {
      return `Your calculation needs to use ${needs.from || 'the numbers from this problem'}. Look for ${routes[0].map(fmt).join(' and ')}.`;
    }
    return null;
  }
  // Work split over several calculator lines: an earlier line counts when its answer is carried into a later line
  // that counts (typed in, or with "ans"). The last line is the answer. A bare answer on its own line carries nothing.
  function chainWork(lines) {
    const ok = lines.filter(Boolean);
    if (!ok.length) return null;
    const last = ok[ok.length - 1], used = [last];
    const same = (a, b) => Math.abs(a - b) <= Math.max(Math.abs(b) * 1e-6, 1e-9);
    for (let i = ok.length - 2; i >= 0; i--) {
      if (used.some(u => u.nums.some(n => same(n, Math.abs(ok[i].value))))) used.push(ok[i]);
    }
    return Object.assign({}, last, { nums: [].concat(...used.map(u => u.nums)), fns: [].concat(...used.map(u => u.fns)), lines: used.length });
  }
  // One step per line with the equals signs lined up, never chained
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

  // ---------- Simulated data for the teacher's preview, from honest readings of the instruments ----------
  const SAMPLE_MASS = { conceptual: [['car', 0], ['van', 0], ['truck', 0], ['truck', 2], ['car', 1]], cp: [['car', 1], ['truck', 1], ['van', 0], ['van', 2], ['car', 0]] };
  function sampleMass(tier, rig) {
    return (SAMPLE_MASS[tier] || SAMPLE_MASS.cp).map(([veh, crates]) => { const m = massOf(veh, crates); return { veh, crates, m, v: rig.v0, KE: meterJ(m, rig.v0) }; });
  }
  const SAMPLE_SPEED = { conceptual: [4, 8, 12, 16, 20], cp: [5, 10, 20, 14, 7], honors: [4, 8, 20, 12, 16, 24] };
  function sampleSpeed(tier, rig) {
    const m = rigMass(rig);
    return SAMPLE_SPEED[tier].map(v => { const row = { m, v, KE: meterJ(m, v) }; if (tier === 'honors') row.v2 = v * v; return row; });
  }

  window.FLcore = {
    pick, shuffle, round, fmt, near, parseNum, G, VEH, VEH_IDS, CRATE, MAX_CRATES, massOf, ke, meterJ, loadName,
    MASS_SPEEDS, SPEED_LOADS, DUEL, newRig, rigMass, SCALE, SLIDER, TRIALS, checkMass, checkSpeed, checkKE, word, cap,
    massRule, speedRule, testSpeed, BOX, AX, KE_TOPS, keAxis, graphSpec, toPx, fromPx, rowXY, PLOT_TOL, checkPlot, farApart,
    fitThrough0, fitSquare, workProblem, chainWork, stack, grade, sampleMass, sampleSpeed
  };
})();
