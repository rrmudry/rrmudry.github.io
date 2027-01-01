// Castle Crash Lab — the physics, the numbers each student gets, and how answers are checked.
//
// The model: a cart of constant mass m rolls on a level, frictionless rail and is stopped by a barrier. Time t = 0 is first
// contact. The barrier's push on the cart is given as straight lines between [time, newtons] corners, so speed and position
// come from exact formulas and the area under the force graph always equals the change in m × v.
//   conceptual (P1–3): the impulse is the same every time; twice the stopping time gives half the force. No solving.
//   cp (P4–6):         F × Δt = m × v, solved for force, time or speed. A bounce needs a bigger impulse.
//   honors (P0):       force against 1 ÷ Δt is a line whose slope is the momentum; signed velocity, area, stopping distance.
(function () {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const round = (v, d = 2) => Math.round((v + Number.EPSILON * Math.sign(v)) * 10 ** d) / 10 ** d;
  const near = (v, want, rel = 0.005, abs = 0.011) => Math.abs(v - want) <= Math.max(Math.abs(want) * rel, abs);
  const fmt = (v, d = 2) => (typeof v === 'number' ? String(round(v, d)).replace('-', '−') : String(v));
  const neg = v => (v < 0 ? `(${fmt(v)})` : fmt(v));
  function parseNum(raw) {
    const s = String(raw === null || raw === undefined ? '' : raw).trim().replace(/[−–]/g, '-').replace(/\s+/g, '').replace(/^([-+]?\d{1,3}),(\d{3})$/, '$1$2').replace(',', '.');
    return /^[-+]?(\d+\.?\d*|\.\d+)$/.test(s) ? parseFloat(s) : null;
  }

  // ---------- The crash ----------
  // pulse is the size of the barrier's push. It points backward, against the cart's motion.
  function makeCrash(o) {
    const m = o.m, v0 = o.v0, pulse = o.pulse || [[0, m * (v0 - (o.vf || 0)) / o.T], [o.T, m * (v0 - (o.vf || 0)) / o.T]], segs = [];
    let x = 0, v = v0, J = 0, deep = 0;
    const turn = s => { const a = s.k / 2, b = s.f0, c = -s.v * m, r = Math.abs(a) < 1e-12 ? (b ? -c / b : -1) : (-b + Math.sqrt(Math.max(0, b * b - 4 * a * c))) / (2 * a); return r >= 0 && r <= s.t1 - s.t0 ? r : null; };
    const inside = (s, q) => { const j = s.f0 * q + s.k * q * q / 2; return { F: s.f0 + s.k * q, J: s.J + j, v: s.v - j / m, x: s.x + s.v * q - (s.f0 * q * q / 2 + s.k * q ** 3 / 6) / m }; };
    for (let i = 0; i + 1 < pulse.length; i++) {
      const [t0, f0] = pulse[i], [t1, f1] = pulse[i + 1]; if (t1 <= t0) continue;
      const s = { t0, t1, f0, k: (f1 - f0) / (t1 - t0), x, v, J }; segs.push(s);
      const q = turn(s), e = inside(s, t1 - t0); if (q !== null) deep = Math.max(deep, inside(s, q).x);
      x = e.x; v = Math.abs(e.v) < 1e-9 ? 0 : e.v; J = e.J; deep = Math.max(deep, x);
    }
    const T = segs[segs.length - 1].t1;
    const at = t => {
      if (t < 0) return { t, F: 0, J: 0, v: v0, x: v0 * t };
      const s = segs.find(k => t < k.t1); return s ? Object.assign({ t }, inside(s, t - s.t0)) : { t, F: 0, J, v, x: x + v * (t - T) };
    };
    return { m, v0, vf: v, T, J, p0: m * v0, pulse, peak: Math.max(...pulse.map(p => p[1])), deep, at };
  }
  // The open lab's materials. Each one crushes at its own steady force (newtons), whatever hits it. A 600 N·s cart stops in the
  // same time here as it does in the lessons.
  const MATERIALS = [['planks', 6000], ['barrels', 3000], ['wool', 2000], ['straw', 1500], ['feathers', 1000]].map(([id, push]) => ({ id, push }));
  const looksLike = push => MATERIALS.reduce((a, b) => (Math.abs(b.push - push) < Math.abs(a.push - push) ? b : a)).id;   // for a force the student sets
  // The open lab: a barrier that crushes at a steady force until it runs out of thickness. Then the stone wall ends the crash.
  const WALL_T = 0.05;
  function freeCrash({ m, v0, push, thick }) {
    if (m * v0 * v0 / 2 <= push * thick + 1e-9) return Object.assign(makeCrash({ m, v0, T: m * v0 / push }), { hitWall: false });
    const v1 = Math.sqrt(v0 * v0 - 2 * push * thick / m), t1 = (v0 - v1) * m / push, F2 = m * v1 / WALL_T;
    return Object.assign(makeCrash({ m, v0, pulse: [[0, push], [t1, push], [t1, F2], [t1 + WALL_T, F2]] }), { hitWall: true, v1 });
  }

  // ---------- Barriers and each student's own cart ----------
  const BARRIERS = [
    { id: 'stone', name: 'Stone wall', short: 'Stone', T: 0.05 }, { id: 'planks', name: 'Wood planks', short: 'Planks', T: 0.1 }, { id: 'barrels', name: 'Barrels', short: 'Barrels', T: 0.2 },
    { id: 'wool', name: 'Wool sacks', short: 'Wool', T: 0.3 }, { id: 'straw', name: 'Straw bales', short: 'Straw', T: 0.4 }, { id: 'feathers', name: 'Feather beds', short: 'Feathers', T: 0.6 }];
  const barrier = id => BARRIERS.find(b => b.id === id), TESTS = BARRIERS.filter(b => b.id !== 'straw'), LAST = barrier('straw');
  const RIGS = [[100, 6], [120, 5], [80, 6], [120, 4], [60, 8], [60, 6], [120, 3], [100, 3]].map(([m, v]) => ({ m, v }));
  const DUELS = [[80, 3], [60, 5], [60, 4], [120, 2]].map(([m, v]) => ({ m, v }));
  const CART_KG = 60, BLOCK_KG = 20;
  const crash = (c, id) => makeCrash({ m: c.m, v0: c.v, T: barrier(id).T });
  const newRig = () => Object.assign({}, pick(RIGS));
  const rowOf = (rig, id) => { const r = crash(rig, id); return { b: id, t: r.T, F: round(r.peak), J: round(r.J) }; };

  // ---------- Crash tests ----------
  const TRIALS = 5;
  function trialRule(tier, n, table, id) {
    const used = table.slice(0, n - 1).map(r => r.b);
    if (tier === 'conceptual') { const want = TESTS[n - 1]; return { say: n === 1 ? 'Start with the hardest barrier. Pick the <b>stone wall</b>.' : `Now try a softer one. Pick the <b>${want.name.toLowerCase()}</b>.`, ok: id === want.id, why: `Trial ${n} uses the ${want.name.toLowerCase()}.` }; }
    return { say: n === 1 ? 'Pick any barrier for your first crash.' : 'Pick a barrier you have <b>not tried yet</b>.', ok: !!id && !used.includes(id), why: id ? 'That barrier is already in your table. Pick a new one.' : 'Pick a barrier first.' };
  }
  const sampleTable = rig => TESTS.map(b => rowOf(rig, b.id));

  function checkReading(raw, want, kind, o = {}) {
    const x = parseNum(raw);
    if (x === null) return { retry: true, mistake: 'blank', msg: kind === 'F' ? 'Read the force sensor and type the number.' : 'Read the stopping timer and type the number.' };
    if (near(x, want, 0.0005, 0.0005)) return { ok: true };
    if (o.other !== undefined && near(x, o.other, 0.0005, 0.0005)) return { mistake: 'swapped', msg: kind === 'F' ? 'That is the stopping time. The force sensor reads in newtons (N).' : 'That is the force. The stopping timer reads in seconds (s).' };
    if (kind === 't' && near(x, want * 10, 0.001, 0.0005)) return { mistake: 'decimal', msg: 'Check the decimal point. This crash was shorter than that.' };
    return { mistake: `${kind}_misread`, msg: kind === 'F' ? 'That does not match the force sensor. Copy every digit.' : 'That does not match the stopping timer. Copy every digit, with the decimal point.' };
  }

  // ---------- The graph ----------
  const xOf = (tier, r) => (tier === 'honors' ? round(1 / r.t) : r.t);
  function graphSpec(tier, rig) {
    const top = rig.m * rig.v / WALL_T, yStep = [500, 1000, 2000].find(s => top / s <= 12) || 2000;
    return Object.assign({ yMax: Math.ceil(top / yStep) * yStep, yStep }, tier === 'honors' ? { xMax: 22, xStep: 2, xName: '1 ÷ stopping time, 1/Δt (1/s)' } : { xMax: 0.7, xStep: 0.1, xName: 'stopping time, Δt (s)' });
  }
  function checkPlot(g, r, p) {
    const dx = Math.abs(p.x - r.x) <= g.xMax * 0.02, dy = Math.abs(p.y - r.y) <= g.yMax * 0.025;
    if (dx && dy) return { ok: true };
    if (dx) return { mistake: 'plot_y', msg: 'You went across the right amount. Now fix the height: find the force on the axis at the left.' };
    if (dy) return { mistake: 'plot_x', msg: 'The height is right. Now fix how far across: use the axis along the bottom.' };
    return { mistake: 'plot_both', msg: 'Go across first, using the axis along the bottom. Then go up to the force.' };
  }

  // ---------- Questions ----------
  const kgms = 'kg·m/s', low = id => barrier(id).name.toLowerCase();
  const Q = {
    momentum(m, v, o) {
      return Object.assign({ id: 'p_mv', sym: 'p', unit: kgms, calc: true, own: true, target: m * v, needs: { routes: [[m, v]], from: 'the mass and the speed' },
        ask: 'Find the momentum of the cart <b>before</b> the crash.', formula: 'p = m × v', hints: ['m is the mass. v is the speed before the crash. Both are on the screen.', `In the calculator: ${m} × ${fmt(v)}`],
        right: `p = ${m} kg × ${fmt(v)} m/s = ${fmt(m * v)} ${kgms}`,
        mistake: x => near(x, m / v) || near(x, v / m) ? ['p_divided', 'You divided. Momentum is mass TIMES speed.'] : near(x, m + v) ? ['p_added', 'You added. Momentum is mass TIMES speed.'] : null }, o);
    },
    impulse(r, o) {
      return Object.assign({ id: 'impulse', sym: 'impulse', unit: 'N·s', calc: true, own: true, target: r.F * r.t, needs: { routes: [[r.F, r.t]], from: 'the force and the stopping time' },
        ask: `Find the impulse from the <b>${low(r.b)}</b>.`, formula: 'impulse = F × Δt', hints: ['F is the force. Δt is the stopping time. Multiply them.', `In the calculator: ${fmt(r.F)} × ${fmt(r.t)}`],
        right: `impulse = ${fmt(r.F)} N × ${fmt(r.t)} s = ${fmt(r.F * r.t)} N·s`,
        mistake: x => near(x, r.F / r.t) || near(x, r.t / r.F, 0.01, 1e-6) ? ['divided', 'You divided. Impulse is force TIMES time.'] : near(x, r.F + r.t) ? ['added', 'You added. Impulse is force TIMES time.'] : null }, o);
    },
    same(p) {
      return { id: 'same', sym: 'impulse', unit: 'N·s', own: true, target: p, ask: 'Look at the impulse row of your table. What was the impulse in <b>every</b> crash?', formula: 'impulse = F × Δt',
        hints: ['Read across the bottom row of your table.', 'The force changed. The time changed. Which number did not?'],
        okMsg: 'It was the same cart at the same speed, so every barrier had to take away the <b>same momentum</b>. A barrier cannot change the impulse. It can only change the <b>force</b> and the <b>time</b>.', mistake: () => null };
    },
    times(a, b, k) {
      return { id: `times${k}`, sym: 'It is', noEq: true, unit: 'times as big', own: true, target: k, abs: 0.05,
        ask: `The ${low(b.b)} took ${k === 2 ? 'twice' : `${k} times`} as long to stop the cart as the ${low(a.b)}. How many times as big was the force from the <b>${low(a.b)}</b>?`, formula: `${barrier(b.b).short} force × ? = ${barrier(a.b).short} force`,
        hints: ['Find both forces in your table.', `Try it: ${fmt(b.F)} × 2 = ${fmt(2 * b.F)}. ${fmt(b.F)} × 3 = ${fmt(3 * b.F)}.`],
        okMsg: `${k === 2 ? 'Twice' : `${k} times`} the time, and the force is ${k === 2 ? 'cut in half' : 'cut to one third'}.`,
        mistake: x => near(x, a.F - b.F) ? ['subtracted', `That is how much MORE. Ask what you multiply ${fmt(b.F)} by.`] : near(x, 1 / k, 0.02) ? ['flipped', 'That is the other way around. The faster stop has the bigger force.'] : null };
    },
    predictHalf(r) {
      return { id: 'predict', sym: 'F', unit: 'N', own: true, calc: true, target: r.F / 2, needs: { routes: [[r.F, 2], [r.F, 0.5], [r.J, LAST.T]], from: 'the barrels force from your table' },
        ask: 'Next test: <b>straw bales</b>. They take twice as long to stop the cart as the barrels. Predict the force.', formula: 'F = barrels force ÷ 2', hints: ['Twice the time cuts the force in half.', `In the calculator: ${fmt(r.F)} ÷ 2`],
        mistake: x => near(x, r.F * 2) ? ['doubled', 'You doubled it. A longer stop makes the force smaller.'] : near(x, r.F) ? ['same', 'That is the barrels force. The straw takes twice as long.'] : null };
    },
    predictF(p) {
      const T = LAST.T;
      return { id: 'predict', sym: 'F', unit: 'N', own: true, calc: true, target: p / T, needs: { routes: [[p, T]], from: 'the impulse and the straw stopping time' },
        ask: 'Next test: <b>straw bales</b>. They take <b>0.4 seconds</b> to stop your cart. Predict the force.', formula: 'F = impulse ÷ Δt', hints: ['The impulse is the same as in every other crash.', `In the calculator: ${fmt(p)} ÷ ${T}`],
        mistake: x => near(x, p * T) ? ['multiplied', 'You multiplied. F × Δt = impulse, so F = impulse ÷ Δt.'] : near(x, T / p, 0.01, 1e-6) ? ['flipped', 'Flip it: the impulse goes on top.'] : null };
    },
    needTime(p) {
      const T = 0.5, F = p / T;
      return { id: 'need_time', sym: 'Δt', unit: 's', own: true, calc: true, target: T, needs: { routes: [[p, F]], from: 'the impulse and the force limit' },
        ask: 'The knight’s armor can take the <b>force limit</b> below the graph, and no more. What stopping time keeps the force at that limit?', formula: 'Δt = impulse ÷ F', hints: ['The impulse is the same as in every other crash.', `In the calculator: ${fmt(p)} ÷ ${fmt(F)}`],
        okMsg: 'Any stop <b>longer</b> than this is safe. Look at your curve: past this time, the force is below the limit.',
        mistake: x => near(x, F / p) ? ['flipped', 'Flip it: the impulse goes on top.'] : near(x, F * p) ? ['multiplied', 'You multiplied. F × Δt = impulse, so Δt = impulse ÷ F.'] : null };
    },
    slope(a, b) {
      const s = (b.y - a.y) / (b.x - a.x);
      return { id: 'slope', sym: 'slope', unit: 'N·s', own: true, calc: true, target: s, rel: 0.01, needs: { routes: [[b.y, a.y, b.x, a.x], [b.y - a.y, b.x - a.x]], from: 'both of your points (or the rise and the run)' },
        ask: 'Find the slope of your line: <b>rise ÷ run</b> between the two points you picked. The slope equation gives the same thing.', formula: 'slope = rise ÷ run<br>slope = (F_2 − F_1) ÷ (x_2 − x_1)',
        hints: ['Rise is how far UP between the two points. Run is how far ACROSS (x is 1 ÷ Δt from your table).', `In the calculator: ${fmt(b.y - a.y)} ÷ ${fmt(b.x - a.x)} (same as (${fmt(b.y)} − ${fmt(a.y)}) ÷ (${fmt(b.x)} − ${fmt(a.x)}))`],
        okMsg: 'Rise divided by run and the slope equation give the <b>exact same answer</b>.',
        right: `slope = ${fmt(b.y - a.y)} ÷ ${fmt(b.x - a.x)} = ${fmt(s)} N·s`,
        mistake: x => near(x, 1 / s, 0.02, 1e-5) ? ['slope_flip', 'That is run ÷ rise. Force goes on top.'] : near(x, b.y - a.y) ? ['slope_rise', 'That is only the rise. Now divide by the run.'] : near(x, -s) ? ['slope_order', 'Subtract in the same order on the top and the bottom.'] : null };
    }
  };

  // ---------- Missions: new numbers every time, saved as plain JSON ----------
  const until = make => { for (let i = 0; i < 5000; i++) { const r = make(); if (r) return r; } throw new Error('no numbers'); };
  const whole = v => Math.abs(v - Math.round(v)) < 1e-7, MASSES = [60, 80, 100, 120];
  const PAD = { min: 0.05, max: 0.8, step: 0.05 };
  const MAKE = {
    impulse: () => ({ m: pick(MASSES), v: pick([2, 3, 4, 5, 6]), T: 0.4 }),
    limit: tier => until(() => { const m = pick(MASSES), v = pick([2, 3, 4, 5, 6]), T = pick(tier === 'conceptual' ? [0.2, 0.3, 0.4, 0.5] : [0.25, 0.3, 0.35, 0.4, 0.5, 0.6]), F = m * v / T; return whole(F) && F % 50 === 0 && { m, v, T, limit: Math.round(F) }; }),
    limitB: () => until(() => { const m = pick(MASSES), v = pick([3, 4, 5]), back = pick([1, 2]), T = pick([0.25, 0.3, 0.35, 0.4, 0.5, 0.6]), F = m * (v + back) / T; return whole(F) && F % 50 === 0 && { m, v, back, T, limit: Math.round(F) }; }),
    half: () => until(() => { const m = pick(MASSES), v = pick([2, 3, 4, 5, 6]), T1 = pick([0.1, 0.2, 0.3]), F1 = m * v / T1; return whole(F1 / 2) && { m, v, T1, F1: Math.round(F1), T: round(2 * T1) }; }),
    heavy: () => until(() => { const m1 = pick([60, 80]), v = pick([2, 3, 4]), T = pick([0.2, 0.3, 0.4]), F1 = m1 * v / T; return whole(F1) && F1 % 10 === 0 && { m: 2 * m1, m1, v, T, F1: Math.round(F1) }; }),
    findF: () => until(() => { const m = pick(MASSES), v = pick([2, 3, 4, 5, 6]), T = pick([0.15, 0.25, 0.3, 0.5]), F = m * v / T; return whole(F) && { m, v, T }; }),
    speed: () => until(() => { const m = pick(MASSES), v = pick([2.5, 3.5, 4.5, 5.5, 3, 4, 6]), T = pick([0.2, 0.25, 0.4, 0.5]), F = m * v / T; return whole(F) && { m, v, T, F: Math.round(F) }; }),
    bounce: () => until(() => { const m = pick(MASSES), v = pick([3, 4, 5, 6]), back = pick([1, 2]), T = pick([0.2, 0.25, 0.4, 0.5]), F = m * (v + back) / T; return whole(F) && { m, v, back, T }; }),
    dist: () => until(() => { const m = pick(MASSES), v = pick([3, 4, 5, 6]), T = pick([0.2, 0.3, 0.4, 0.5]), d = v * T / 2; return whole(m * v / T) && whole(d * 20) && Math.abs(d - T) > 0.01 && { m, v, T, d: round(d) }; }),
    area: () => until(() => { const m = pick(MASSES), T = pick([0.2, 0.3, 0.4]), peak = pick([1000, 2000, 3000, 4000]), v = peak * T / 2 / m; return whole(v * 100) && v >= 2 && v <= 7 && { m, T, peak, v: round(v) }; })
  };
  const newMission = (kind, tier) => Object.assign({ kind }, MAKE[kind](tier)), SETUP = ['limit', 'limitB'];
  const runOf = (s, T = s.T) => makeCrash({ m: s.m, v0: s.v, vf: -(s.back || 0), T, pulse: s.peak ? [[0, 0], [round(s.T * 0.4, 3), s.peak], [s.T, 0]] : null });

  // Setup missions are answered by packing the barrier and crashing the cart
  function checkSetup(s, T) {
    const r = runOf(s, T), need = s.m * (s.v + (s.back || 0)), F = need / T, ok = near(T, s.T, 0, 0.001);
    const works = `F = ${fmt(need)} N·s ÷ ${fmt(s.T)} s = ${fmt(s.limit)} N`, steps = `impulse = ${s.m} kg × ${s.back ? `(${s.v} + ${s.back})` : fmt(s.v)} m/s = ${fmt(need)} N·s`;
    if (ok) return { ok, msg: works, r };
    let mistake = 'too_long', why = `The knight is safe, but this barrier is thicker than it needs to be. The force was only ${fmt(F, 0)} N.`;
    if (F > s.limit) { mistake = 'too_short'; why = `The stop was too short. The force was ${fmt(F, 0)} N, over the limit of ${fmt(s.limit)} N.`; if (s.back && near(T, s.m * s.v / s.limit, 0, 0.026)) { mistake = 'no_bounce'; why = 'You stopped the cart but left out the bounce. Sending it back takes more impulse.'; } }
    return { ok, mistake, why, steps, works, r };
  }

  function missionQ(s, tier) {
    const P = s.m * s.v, signed = tier === 'honors', sg = signed ? -1 : 1, F = s.m * (s.v + (s.back || 0)) / s.T;
    if (s.kind === 'impulse') return { id: 'impulse', sym: 'impulse', unit: 'N·s', calc: true, target: P, needs: { routes: [[s.m, s.v]], from: 'the mass and the speed' },
      ask: 'How much impulse will it take to <b>stop</b> this cart?', formula: 'impulse = momentum lost = m × v', hints: ['The cart has to lose all of its momentum.', `In the calculator: ${s.m} × ${s.v}`], right: `impulse = ${s.m} kg × ${s.v} m/s = ${P} N·s`,
      mistake: x => near(x, s.m / s.v) ? ['divided', 'You divided. Momentum is mass TIMES speed.'] : null };
    if (s.kind === 'half') return { id: 'half', sym: 'F', unit: 'N', calc: true, target: s.F1 / 2, needs: { routes: [[s.F1, 2], [s.F1, 0.5], [P, s.T]], from: 'the force from the first crash' },
      ask: 'The same cart crashes again at the same speed. The new barrier takes <b>twice as long</b> to stop it. What is the new force?', formula: 'twice the time = half the force', hints: ['Same cart and same speed means the same impulse. A longer stop means a smaller force.', `In the calculator: ${s.F1} ÷ 2`], right: `F = ${s.F1} N ÷ 2 = ${s.F1 / 2} N`,
      mistake: x => near(x, s.F1 * 2) ? ['doubled', 'You doubled it. A longer stop makes the force smaller.'] : near(x, s.F1) ? ['same', 'The impulse stays the same, but the force does not.'] : null };
    if (s.kind === 'heavy') return { id: 'heavy', sym: 'F', unit: 'N', calc: true, target: s.F1 * 2, needs: { routes: [[s.F1, 2], [s.F1, s.F1], [s.m, s.v, s.T], [P, s.T]], from: 'the force from the first crash' },
      ask: 'This cart has <b>twice the mass</b> of the first cart. The speed and the stopping time are the same. What is the force?', formula: 'twice the momentum = twice the impulse', hints: ['Twice the mass has twice the momentum to take away.', `In the calculator: 2 × ${s.F1}`], right: `F = 2 × ${s.F1} N = ${s.F1 * 2} N`,
      mistake: x => near(x, s.F1 / 2) ? ['halved', 'More mass has more momentum. In the same time, that takes a bigger force.'] : near(x, s.F1) ? ['same', 'That is the force on the first cart. This one has twice the momentum.'] : null };
    if (s.kind === 'findF') return { id: 'findF', sym: signed ? 'F_net' : 'F', unit: 'N', calc: true, target: sg * P / s.T, needs: { routes: [[s.m, s.v, s.T], [P, s.T]], from: 'the mass, the speed and the stopping time' },
      ask: signed ? 'The cart moves in the positive direction. Find the net force on it during the crash, <b>with its sign</b>.' : 'What force does this barrier put on the cart?', formula: signed ? 'F_net = m × (v_f − v_0) ÷ Δt' : 'F = (m × v) ÷ Δt',
      hints: ['Find the momentum it loses first. Then divide by the stopping time.', `In the calculator: ${s.m} × ${signed ? `(0 − ${s.v})` : s.v} ÷ ${s.T}`], right: signed ? `F_net = ${s.m} kg × (0 − ${s.v}) m/s ÷ ${s.T} s = ${fmt(-P / s.T)} N` : `F = (${s.m} kg × ${s.v} m/s) ÷ ${s.T} s = ${fmt(P / s.T)} N`,
      mistake: x => signed && near(x, P / s.T) ? ['sign', 'The size is right. The force points backward, against the motion, so it is negative.'] : near(Math.abs(x), P) ? ['stopped_at_p', 'That is the momentum. Divide it by the stopping time.'] : near(Math.abs(x), P * s.T) ? ['times_t', 'You multiplied by the time. F × Δt = m × v, so divide.'] : near(Math.abs(x), s.v / s.T) ? ['no_mass', 'You left out the mass.'] : null };
    if (s.kind === 'speed') return { id: 'speed', sym: 'v', unit: 'm/s', calc: true, target: s.v, needs: { routes: [[s.F, s.T, s.m], [s.F * s.T, s.m]], from: 'the force, the time and the mass' },
      ask: 'Nobody saw how fast this cart was going. Use the crash sensor to find its speed <b>before</b> the crash.', formula: 'v = (F × Δt) ÷ m', hints: ['F × Δt is the impulse. That equals the momentum it had. Then divide by the mass.', `In the calculator: ${s.F} × ${s.T} ÷ ${s.m}`], right: `v = (${s.F} N × ${s.T} s) ÷ ${s.m} kg = ${fmt(s.v)} m/s`,
      okMsg: 'Real crash investigators use this idea too.', mistake: x => near(x, s.F * s.T) ? ['stopped_at_J', 'That is the impulse. Divide it by the mass to get the speed.'] : near(x, s.F / s.m) ? ['no_time', 'You left out the stopping time.'] : null };
    if (s.kind === 'bounce') return { id: 'bounce', sym: signed ? 'F_net' : 'F', unit: 'N', calc: true, target: sg * F, needs: { routes: [[s.m, s.v, s.back, s.T], [s.m, s.v + s.back, s.T], [s.m * (s.v + s.back), s.T]], from: 'the mass, both speeds and the time' },
      ask: signed ? 'This cart hits a springy barrier and bounces back. Find the net force on it, <b>with its sign</b>.' : 'This cart hits a springy barrier and <b>bounces back</b>. Find the force on it.', formula: signed ? 'F_net = m × (v_f − v_0) ÷ Δt' : 'F = m × (v in + v back) ÷ Δt',
      hints: [signed ? 'It leaves in the negative direction, so v_f is negative.' : 'The barrier has to stop the cart AND send it back. Add the two speeds to get the whole change.', `In the calculator: ${s.m} × ${signed ? `((−${s.back}) − ${s.v})` : `(${s.v} + ${s.back})`} ÷ ${s.T}`],
      right: signed ? `F_net = ${s.m} kg × (−${s.back} − ${s.v}) m/s ÷ ${s.T} s = ${fmt(-F)} N` : `F = ${s.m} kg × (${s.v} + ${s.back}) m/s ÷ ${s.T} s = ${fmt(F)} N`,
      okMsg: `If it had stopped without a bounce, the force would be only ${fmt(P / s.T, 0)} N. <b>Bouncing makes the force bigger.</b>`,
      mistake: x => near(Math.abs(x), P / s.T) ? ['no_bounce', 'That only stops the cart. It also has to be sent back the other way.'] : near(Math.abs(x), s.m * (s.v - s.back) / s.T) ? ['subtracted', signed ? 'It bounces back, so v_f is negative. Subtract v_0 from a negative number.' : 'You subtracted the speeds. The cart loses all its speed and then gains some the other way, so add them.'] : signed && near(x, F) ? ['sign', 'The size is right. The force points backward, so it is negative.'] : null };
    if (s.kind === 'dist') return { id: 'dist', sym: 'F', unit: 'N', calc: true, target: P / s.T, needs: { routes: [[s.m, s.v, s.d], [P, s.T]], from: 'the mass, the speed and the crush distance' },
      ask: 'This time you know how far the barrier <b>crushes</b>, not the time. The force is steady. Find the size of the net force.', formula: 'Δt = 2 × d ÷ v_0<br>F = m × v_0 ÷ Δt', hints: ['With a steady force, the average speed during the crash is half of v_0. So Δt = 2 × d ÷ v_0.', `In the calculator: ${s.m} × ${s.v} ÷ (2 × ${s.d} ÷ ${s.v})`],
      right: [`Δt = 2 × ${s.d} m ÷ ${s.v} m/s = ${fmt(s.T)} s`, `F = ${P} N·s ÷ ${fmt(s.T)} s = ${fmt(P / s.T)} N`],
      mistake: x => near(x, P / (s.d / s.v)) ? ['avg_v', 'You used the full speed for the whole crash. The cart is slowing down, so its average speed is half.'] : near(x, P / s.d) ? ['d_as_t', 'You divided by the distance. Turn it into a time first.'] : null };
    return { id: 'area', sym: 'v_0', unit: 'm/s', calc: true, target: s.v, needs: { routes: [[s.peak, s.T, s.m], [s.peak * s.T / 2, s.m]], from: 'the peak force, the time and the mass' },
      ask: 'The force in this crash was <b>not steady</b>. Use the sensor graph to find how fast the cart was going before it stopped.', formula: 'm × v_0 = area under the F–t graph', hints: ['The shape is a triangle. Its area is ½ × base × height.', `In the calculator: 0.5 × ${s.T} × ${s.peak} ÷ ${s.m}`],
      right: [`area = ½ × ${s.T} s × ${s.peak} N = ${fmt(s.peak * s.T / 2)} N·s`, `v_0 = ${fmt(s.peak * s.T / 2)} N·s ÷ ${s.m} kg = ${fmt(s.v)} m/s`],
      mistake: x => near(x, 2 * s.v) ? ['rectangle', 'You used the peak force for the whole crash. The shape is a triangle, so take half.'] : near(x, s.peak * s.T / 2) ? ['stopped_at_J', 'That is the impulse. Divide by the mass.'] : null };
  }

  function grade(q, raw) {
    const v = parseNum(raw);
    if (v === null) return { ok: false, retry: true, mistake: 'blank', msg: q.calc ? 'Do the calculation, then press “Use calculator answer”.' : 'Type your answer in the box.' };
    if (near(v, q.target, q.rel === undefined ? 0.005 : q.rel, q.abs === undefined ? 0.0051 : q.abs)) return { ok: true, v };
    const hit = q.mistake && q.mistake(v);
    return { ok: false, retry: !!q.own, mistake: hit ? hit[0] : 'other', msg: hit ? hit[1] : 'Not quite. Check the numbers you used.' };
  }

  // ---------- Reading the calculator: the line has to be real work ----------
  function workProblem(work, needs = {}) {
    if (!work.fns.length && work.nums.length <= 1) return 'Type the whole calculation, not just the answer.';
    const has = n => work.nums.some(w => Math.abs(w - Math.abs(n)) <= Math.max(Math.abs(n) * 0.005, 0.0005)), routes = needs.routes || [];
    return routes.length && !routes.some(r => r.every(has)) ? `Your calculation needs to use ${needs.from}.` : null;
  }
  function chainWork(lines) {
    const ok = lines.filter(Boolean), last = ok[ok.length - 1], used = [last];
    for (let i = ok.length - 2; i >= 0; i--) if (used.some(u => u.nums.some(n => near(n, Math.abs(ok[i].value), 1e-6, 1e-9)))) used.push(ok[i]);
    return Object.assign({}, last, { nums: [].concat(...used.map(u => u.nums)), fns: [].concat(...used.map(u => u.fns)) });
  }

  // ---------- Mastery Check (new crash-safety contexts + 1 spiral link) ----------
  function buildQuiz(tier) {
    const items = [];
    if (tier === 'conceptual') {
      const m1 = pick([50, 60, 80]), v1 = pick([4, 5, 6]);
      items.push({
        id: 'c_mat_J', skill: 'impulse', type: 'calc', title: 'Gym landing mat',
        context: `A <b>${m1} kg</b> gymnast drops onto a thick foam mat at <b>${v1} m/s</b> and comes to a stop.`,
        ask: 'How much impulse does the foam mat need to stop the gymnast?', formula: 'impulse = m × v', sym: 'impulse', unit: 'N·s', target: m1 * v1, calc: true,
        needs: { routes: [[m1, v1]], from: 'the mass and the speed' },
        right: `impulse = ${m1} kg × ${v1} m/s = ${m1 * v1} N·s`,
        explain: 'To stop an object, the impulse equals all the momentum it had before impact.'
      });
      const F2 = pick([800, 1200, 1600]);
      items.push({
        id: 'c_half_F', skill: 'time_force', type: 'calc', title: 'Thicker dock bumper',
        context: `A boat hits a dock bumper and feels <b>${F2} N</b> of force. A new foam bumper takes <b>twice as long</b> to stop the same boat at the same speed.`,
        ask: 'What force does the boat feel with the new bumper?', formula: 'twice the time = half the force', sym: 'F', unit: 'N', target: F2 / 2, calc: true,
        needs: { routes: [[F2, 2]], from: 'the first force and 2' },
        right: `F = ${F2} N ÷ 2 = ${F2 / 2} N`,
        explain: 'For the same impulse, doubling the stopping time cuts the average force in half.'
      });
      items.push({
        id: 'c_airbag_why', skill: 'same_impulse', type: 'choice', title: 'Why airbags save lives',
        context: 'During a car crash, a driver’s body has to come to a stop with or without an airbag.',
        ask: 'How does an airbag lower the force on the driver?',
        options: [
          ['time', 'It keeps the impulse the same and makes the stopping time longer.'],
          ['impulse', 'It cuts the impulse needed to stop the driver in half.'],
          ['mass', 'It reduces the mass of the driver during the crash.'],
          ['bounce', 'It bounces the driver backward at higher speed.']
        ],
        answer: 'time',
        explain: 'The driver loses the same momentum either way, so the impulse is unchanged. Stretching the stopping time reduces the force.'
      });
      const F4 = pick([400, 500, 600]), m4 = pick([20, 40, 50]);
      items.push({
        id: 'c_heavy_dock', skill: 'mass_force', type: 'calc', title: 'Twice the cargo',
        context: `An empty cart feels <b>${F4} N</b> during a crash. A loaded cart with <b>twice the mass</b> hits at the same speed and stops in the same time.`,
        ask: 'What force does the loaded cart feel?', formula: 'twice the momentum = twice the force', sym: 'F', unit: 'N', target: F4 * 2, calc: true,
        needs: { routes: [[F4, 2]], from: 'the first force and 2' },
        right: `F = 2 × ${F4} N = ${F4 * 2} N`,
        explain: 'Twice the mass carries twice the momentum, so stopping in the same time requires twice the force.'
      });
      const m5 = pick([5, 10]), v5 = pick([4, 6, 8]);
      items.push({
        id: 'c_spiral_p', skill: 'spiral_momentum', type: 'calc', title: 'Before the crash',
        context: `A <b>${m5} kg</b> rolling bumper cart moves at <b>${v5} m/s</b> before touching a cushion.`,
        ask: 'What is the cart’s momentum before the crash? (From Rocket Cart Lab)', formula: 'p = m × v', sym: 'p', unit: 'kg·m/s', target: m5 * v5, calc: true,
        needs: { routes: [[m5, v5]], from: 'the mass and the speed' },
        right: `p = ${m5} kg × ${v5} m/s = ${m5 * v5} kg·m/s`,
        explain: 'Momentum is mass multiplied by speed.'
      });
      return items;
    }

    if (tier === 'cp') {
      const m1 = pick([60, 80, 100]), v1 = pick([4, 5, 6]), T1 = pick([0.2, 0.4, 0.5]), F1 = round((m1 * v1) / T1, 0);
      items.push({
        id: 'c_stunt_F', skill: 'find_F', type: 'calc', title: 'Stunt airbag force',
        context: `A <b>${m1} kg</b> stunt performer hits an airbag at <b>${v1} m/s</b> and stops in <b>${T1} s</b>.`,
        ask: 'Find the average stopping force from the airbag.', formula: 'F = (m × v) ÷ Δt', sym: 'F', unit: 'N', target: F1, calc: true,
        needs: { routes: [[m1, v1, T1], [m1 * v1, T1]], from: 'the mass, speed, and stopping time' },
        right: `F = (${m1} kg × ${v1} m/s) ÷ ${T1} s = ${fmt(F1, 0)} N`,
        explain: 'Impulse F × Δt equals the momentum lost m × v, so divide by Δt.'
      });
      const m2 = pick([80, 100]), v2 = pick([5, 6]), lim2 = pick([1000, 1200]), tNeed = round((m2 * v2) / lim2, 2);
      items.push({
        id: 'c_need_t', skill: 'find_t', type: 'calc', title: 'Safe phone-case drop',
        context: `A <b>${m2} kg</b> test crate drops at <b>${v2} m/s</b>. To protect its sensors, the force must stay at or below <b>${lim2} N</b>.`,
        ask: 'What minimum stopping time keeps the force safe?', formula: 'Δt = (m × v) ÷ F', sym: 'Δt', unit: 's', target: tNeed, calc: true,
        needs: { routes: [[m2, v2, lim2], [m2 * v2, lim2]], from: 'the mass, speed, and force limit' },
        right: `Δt = (${m2} kg × ${v2} m/s) ÷ ${lim2} N = ${fmt(tNeed)} s`,
        explain: 'Divide the momentum change by the maximum allowed force.'
      });
      const m3 = pick([40, 50]), v3 = pick([4, 5]), back3 = pick([2, 3]), T3 = pick([0.2, 0.5]), F3 = round((m3 * (v3 + back3)) / T3, 0);
      items.push({
        id: 'c_bounce_F', skill: 'bounce', type: 'calc', title: 'Dock bumper bounce',
        context: `A <b>${m3} kg</b> test pod hits a rubber dock at <b>${v3} m/s</b> and bounces back at <b>${back3} m/s</b> in <b>${T3} s</b>.`,
        ask: 'Find the size of the average force on the pod.', formula: 'F = m × (v_in + v_back) ÷ Δt', sym: 'F', unit: 'N', target: F3, calc: true,
        needs: { routes: [[m3, v3, back3, T3], [m3, v3 + back3, T3]], from: 'the mass, both speeds, and the time' },
        right: `F = ${m3} kg × (${v3} + ${back3}) m/s ÷ ${T3} s = ${fmt(F3, 0)} N`,
        explain: 'A bounce reverses the motion, so the speeds add together for the total change.'
      });
      items.push({
        id: 'c_phone_choice', skill: 'bounce_vs_stop', type: 'choice', title: 'Stick vs. bounce impact',
        context: 'Two identical crates hit a wall at the same speed and take the exact same time Δt. Crate A crushes and stops. Crate B bounces straight back.',
        ask: 'Which crate feels the larger average force?',
        options: [
          ['bounce', 'Crate B, because reversing direction causes a bigger change in momentum.'],
          ['stop', 'Crate A, because stopping uses up all the momentum.'],
          ['same', 'Both feel the same force because both hit with the same speed and time.'],
          ['zero', 'Crate B feels zero force because it keeps moving.']
        ],
        answer: 'bounce',
        explain: 'Same contact time means a bigger momentum change creates a bigger average force.'
      });
      const F5 = pick([600, 800, 1000]), T5 = pick([0.2, 0.25, 0.5]), m5 = pick([40, 50]);
      items.push({
        id: 'c_spiral_v', skill: 'spiral_v', type: 'calc', title: 'Crash reconstruction',
        context: `A sensor records <b>${F5} N</b> for <b>${T5} s</b> while stopping a <b>${m5} kg</b> test sled.`,
        ask: 'How fast was the sled moving before the crash?', formula: 'v = (F × Δt) ÷ m', sym: 'v', unit: 'm/s', target: round((F5 * T5) / m5), calc: true,
        needs: { routes: [[F5, T5, m5], [F5 * T5, m5]], from: 'the force, time, and mass' },
        right: `v = (${F5} N × ${T5} s) ÷ ${m5} kg = ${fmt((F5 * T5) / m5)} m/s`,
        explain: 'Impulse F × Δt equals the starting momentum; divide by mass to recover speed.'
      });
      return items;
    }

    // honors
    const m1 = pick([40, 50]), v1 = pick([5, 6]), back1 = pick([2, 3]), T1 = pick([0.2, 0.5]);
    const F1 = round(-(m1 * (v1 + back1)) / T1, 0);
    items.push({
      id: 'c_hon_bounce', skill: 'signed_bounce', type: 'calc', title: 'Signed bounce force',
      context: `A <b>${m1} kg</b> test sled moves in the positive direction at <b>+${v1} m/s</b>, hits a spring barrier for <b>${T1} s</b>, and rebounds at <b>−${back1} m/s</b>.`,
      ask: 'Find the net force on the sled during the crash, with its sign.', formula: 'F_net = m × (v_f − v_0) ÷ Δt', sym: 'F_net', unit: 'N', target: F1, calc: true,
      needs: { routes: [[m1, v1, back1, T1], [m1, v1 + back1, T1]], from: 'the mass, both velocities, and the time' },
      right: `F_net = ${m1} kg × (−${back1} − ${v1}) m/s ÷ ${T1} s = ${fmt(F1, 0)} N`,
      explain: 'Because the force pushes opposite the initial motion, the signed net force is negative.'
    });
    const m2 = pick([60, 80, 100]), v2 = pick([4, 6]), d2 = pick([0.5, 1, 1.5]);
    const t2 = (2 * d2) / v2, F2 = round((m2 * v2) / t2, 0);
    items.push({
      id: 'c_hon_crush', skill: 'crush_dist', type: 'calc', title: 'Crumple-zone distance',
      context: `A <b>${m2} kg</b> cart hits a barrier at <b>${v2} m/s</b> and stops steadily over a crush distance of <b>${d2} m</b>.`,
      ask: 'Find the size of the steady stopping force.', formula: 'Δt = 2 × d ÷ v_0<br>F = m × v_0 ÷ Δt', sym: 'F', unit: 'N', target: F2, calc: true,
      needs: { routes: [[m2, v2, d2], [m2 * v2, t2]], from: 'the mass, speed, and crush distance' },
      right: `Δt = 2 × ${d2} ÷ ${v2} = ${fmt(t2)} s · F = ${fmt(F2, 0)} N`,
      explain: 'At constant deceleration, average speed is half of v_0, so Δt = 2d ÷ v_0.'
    });
    const peak = pick([1000, 1600, 2000]), T3 = pick([0.2, 0.4, 0.5]), m3 = pick([20, 40, 50]);
    const v03 = round((0.5 * peak * T3) / m3);
    items.push({
      id: 'c_hon_tri', skill: 'ft_area', type: 'calc', title: 'Triangular crash pulse',
      context: `A force sensor logs a single triangle pulse peaking at <b>${peak} N</b> over <b>${T3} s</b> to stop a <b>${m3} kg</b> dummy cart.`,
      ask: 'How fast was the cart moving before contact?', formula: 'm × v_0 = ½ × F_peak × Δt', sym: 'v_0', unit: 'm/s', target: v03, calc: true,
      needs: { routes: [[peak, T3, m3], [0.5 * peak * T3, m3]], from: 'the peak force, stopping time, and mass' },
      right: `v_0 = (0.5 × ${peak} N × ${T3} s) ÷ ${m3} kg = ${fmt(v03)} m/s`,
      explain: 'The triangle area is the total impulse; divide by mass for initial speed.'
    });
    items.push({
      id: 'c_hon_lin', skill: 'linearize', type: 'choice', title: 'Straightening the F vs. Δt curve',
      context: 'A student crashes the same cart at the same speed into five barriers and graphs force F against 1 ÷ Δt, getting a straight line through the origin.',
      ask: 'What physical quantity equals the slope of that line?',
      options: [
        ['dp', 'The size of the momentum change |Δp| (the impulse).'],
        ['mass', 'The mass of the cart alone.'],
        ['accel', 'The acceleration of gravity.'],
        ['crush', 'The thickness of the barrier.']
      ],
      answer: 'dp',
      explain: 'Since F = |Δp| × (1 ÷ Δt), plotting F on y and 1 ÷ Δt on x gives slope = |Δp|.'
    });
    const m5 = pick([50, 80, 100]), d5 = pick([0.4, 0.5, 1.0]), v5 = pick([4, 6]);
    items.push({
      id: 'c_hon_spiral', skill: 'spiral_we', type: 'calc', title: 'Work–Energy check',
      context: `A <b>${m5} kg</b> test cart moving at <b>${v5} m/s</b> is stopped by a crumple zone in <b>${d5} m</b>.`,
      ask: 'How much kinetic energy did the barrier remove as heat? (From Unit 3)', formula: 'KE = ½ × m × v²', sym: 'KE', unit: 'J', target: 0.5 * m5 * v5 * v5, calc: true,
      needs: { routes: [[m5, v5]], from: 'the mass and the speed' },
      right: `KE = 0.5 × ${m5} kg × (${v5} m/s)² = ${fmt(0.5 * m5 * v5 * v5, 0)} J`,
      explain: 'Work done by the barrier equals the initial kinetic energy removed.'
    });
    return items;
  }

  function gradeQuiz(items, answers) {
    const results = [], mistakes = [], skills = {};
    let score = 0;
    items.forEach((it, idx) => {
      const a = answers[idx] || {};
      let ok = false, got = '';
      if (it.type === 'choice') {
        ok = a.choice === it.answer;
        const opt = it.options.find(o => o[0] === a.choice);
        got = opt ? opt[1] : '(blank)';
      } else {
        const v = parseNum(a.value);
        ok = v !== null && near(v, it.target, 0.005, 0.011);
        got = v === null ? '(blank)' : `${fmt(v)} ${it.unit}`;
      }
      if (ok) score++; else mistakes.push(it.skill);
      skills[it.skill] = ok;
      results.push({ id: it.id, title: it.title, skill: it.skill, ok, got, right: it.type === 'choice' ? it.options.find(o => o[0] === it.answer)[1] : it.right, explain: it.explain });
    });
    const total = items.length || 1;
    return { score, total, percent: Math.round((score / total) * 100), results, mistakes, skills };
  }

  window.CC = { pick, round, near, fmt, neg, parseNum, makeCrash, freeCrash, MATERIALS, looksLike, WALL_T, BARRIERS, barrier, TESTS, LAST, RIGS, DUELS, CART_KG, BLOCK_KG, crash, newRig, rowOf, TRIALS, trialRule, sampleTable,
    checkReading, xOf, graphSpec, checkPlot, Q, PAD, SETUP, newMission, runOf, checkSetup, missionQ, grade, workProblem, chainWork,
    buildQuiz, gradeQuiz };
})();
