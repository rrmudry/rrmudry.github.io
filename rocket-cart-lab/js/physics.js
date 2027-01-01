// Rocket Cart Lab — the physics, the numbers each student gets, and how answers are checked.
//
// The model: a cart of constant mass m on a level, frictionless rail with no air drag. Each rocket engine pushes with
// 5 N, so the net force is engines × 5 N while they burn and 0 N after. Nothing is stepped or approximated: speed and
// position come from exact formulas, so F × t always equals the change in m × v.
//   conceptual (P1–3): twice the burn time gives twice the momentum. Multiplying only, no division.
//   cp (P4–6):         the slope of momentum against burn time is the net force; then v = F × t ÷ m.
//   honors (P0):       signed velocity, the intercept is the starting momentum, stopping and reversing, area under F–t.

(function () {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const round = (v, d = 2) => Math.round((v + Number.EPSILON * Math.sign(v)) * 10 ** d) / 10 ** d;
  const near = (v, want, rel = 0.005, abs = 0.011) => Math.abs(v - want) <= Math.max(Math.abs(want) * rel, abs);
  const fmt = (v, d = 2) => (typeof v === 'number' ? String(round(v, d)).replace('-', '−') : String(v));
  const neg = v => (v < 0 ? `(${fmt(v)})` : fmt(v));          // a negative number inside a calculation
  function parseNum(raw) {
    const s = String(raw === null || raw === undefined ? '' : raw).trim().replace(/[−–]/g, '-').replace(/\s+/g, '').replace(',', '.');
    return /^[-+]?(\d+\.?\d*|\.\d+)$/.test(s) ? parseFloat(s) : null;
  }

  const ENGINE_N = 5, MAX_ENGINES = 5, CART_KG = 1, MAX_KG = 10;

  // ---------- Motion ----------
  // o.curve is the thrust as straight lines between [time, newtons] corners. Without one, thrust is steady for o.burn seconds.
  function makeRun(o) {
    const m = o.m, v0 = o.v0 || 0, F = (o.engines || 0) * ENGINE_N;
    const curve = o.curve || [[0, F], [o.burn, F]], segs = [];
    let x = 0, v = v0, J = 0;
    for (let i = 0; i + 1 < curve.length; i++) {
      const [t0, f0] = curve[i], [t1, f1] = curve[i + 1], T = t1 - t0;
      if (T <= 0) continue;
      const k = isFinite(T) ? (f1 - f0) / T : 0, s = { t0, t1, f0, k, x, v, J };
      segs.push(s);
      if (!isFinite(T)) break;
      const j = f0 * T + k * T * T / 2;
      x += v * T + (f0 * T * T / 2 + k * T ** 3 / 6) / m; v += j / m; J += j;
    }
    const tb = segs.length ? segs[segs.length - 1].t1 : 0;
    const seg = t => segs.find(s => t < s.t1);
    const at = t => {
      const s = seg(t);
      if (!s) return { t, F: 0, J, v, x: x + v * (t - tb) };
      const q = t - s.t0, j = s.f0 * q + s.k * q * q / 2;
      return { t, F: s.f0 + s.k * q, J: s.J + j, v: s.v + j / m, x: s.x + s.v * q + (s.f0 * q * q / 2 + s.k * q ** 3 / 6) / m };
    };
    return { m, v0, engines: o.engines || 0, tb, J, vf: v, pf: m * v, p0: m * v0, curve, at };
  }

  // ---------- Each student's own carts ----------
  // Every pair gives an acceleration that keeps speeds exact on a two-decimal speed sign.
  const RIGS = [[2, 5], [2, 4], [3, 5], [4, 5], [2, 2], [4, 4], [4, 8], [3, 6]].map(([engines, m]) => ({ engines, m }));
  const DUELS = [[4, 3, 2, 6], [3, 4, 2, 6], [2, 4, 2, 8], [4, 2, 2, 10], [3, 2, 2, 6]].map(([engines, burn, mA, mB]) => ({ engines, burn, mA, mB }));
  const force = n => n * ENGINE_N;
  function newRig(tier) {
    const r = Object.assign({}, pick(RIGS), { v0: 0 });
    // Period 0: the cart is already rolling the wrong way. The stopping time falls between the timer settings of the trials.
    if (tier === 'honors') { r.stop = pick([1.3, 1.4, 1.6, 1.7]); r.v0 = -round(force(r.engines) / r.m * r.stop); }
    return r;
  }

  // ---------- Test burns ----------
  const TRIALS = { conceptual: 5, cp: 5, honors: 6 };
  const BURN = { min: 0.5, max: 6, step: 0.5 };
  function trialRule(tier, n, table) {
    const used = table.slice(0, n - 1).map(r => r.t);
    if (tier === 'conceptual' && n <= 4) return [
      { say: 'Set the burn timer to 1 second.', want: 1, why: 'Trial 1 needs a 1 second burn.' },
      { say: 'Burn <b>twice as long</b> as Trial 1.', want: 2, why: 'Trial 1 was 1 second. Twice as long is 2 × 1 second.' },
      { say: 'Burn <b>3 times as long</b> as Trial 1.', want: 3, why: 'Trial 1 was 1 second. 3 times as long is 3 × 1 second.' },
      { say: 'Burn <b>twice as long</b> as Trial 2.', want: 4, why: 'Trial 2 was 2 seconds. Twice as long is 2 × 2 seconds.' }
    ].map(r => Object.assign(r, { ok: t => t === r.want }))[n - 1];
    if (tier !== 'conceptual' && n === 1) return { say: 'Start short. Burn for <b>1.5 seconds or less</b>.', ok: t => t <= 1.5, why: 'Trial 1 needs a short burn: 1.5 seconds or less.' };
    if (tier !== 'conceptual' && n === 2) return { say: 'Go long. Burn for <b>5 seconds or more</b>.', ok: t => t >= 5, why: 'Trial 2 needs a long burn: 5 seconds or more.' };
    return { say: `Pick a burn time you have <b>not tried yet</b>.`, ok: t => !used.includes(t), why: 'That burn time is already in your table. Pick a new one.' };
  }
  const sampleTimes = { conceptual: [1, 2, 3, 4, 5], cp: [1, 6, 3, 4, 2], honors: [1, 6, 2, 3, 4, 5] };
  const sampleTable = (tier, rig) => sampleTimes[tier].map(t => { const r = makeRun(Object.assign({ burn: t }, rig)); return { t, v: round(r.vf), p: round(r.pf) }; });

  function checkSpeed(raw, v, o = {}) {
    const x = parseNum(raw);
    if (x === null) return { retry: true, mistake: 'blank', msg: 'Read the speed sign and type the number.' };
    if (near(x, v, 0, 0.0051)) return { ok: true };
    if (v < 0 && near(x, -v, 0, 0.0051)) return { mistake: 'sign', msg: 'The size is right. Check the direction: moving left is negative.' };
    if (o.t !== undefined && near(x, o.t, 0, 0.001)) return { mistake: 'v_gave_t', msg: 'That is the burn time in seconds. The speed sign reads in m/s.' };
    if (o.m !== undefined && near(x, o.m, 0, 0.001)) return { mistake: 'v_gave_m', msg: 'That is the mass in kg. The speed sign reads in m/s.' };
    return { mistake: 'v_misread', msg: 'That does not match the speed sign. Copy every digit, with the decimal point.' };
  }

  // ---------- The graph: momentum against burn time ----------
  const PREDICT_T = 8;
  function graphSpec(tier, rig) {
    const F = force(rig.engines), top = F * PREDICT_T + rig.m * rig.v0, low = rig.m * rig.v0;
    const step = [5, 10, 20, 25, 50].find(s => (top - low) / s <= 10) || 50;
    return { xMax: 9, yMin: low < 0 ? -Math.ceil(-low / step) * step : 0, yMax: Math.ceil(top / step) * step, yStep: step };
  }
  function checkPlot(spec, row, p) {
    const dx = Math.abs(p.x - row.t) <= 0.2, dy = Math.abs(p.y - row.p) <= (spec.yMax - spec.yMin) * 0.03;
    if (dx && dy) return { ok: true };
    if (dx) return { mistake: 'plot_y', msg: 'The burn time is right. Now fix the height: find the momentum on the axis at the left.' };
    if (dy) return { mistake: 'plot_x', msg: 'The height is right. Now find the burn time on the axis across the bottom.' };
    return { mistake: 'plot_both', msg: 'Go across to the burn time first. Then go up to the momentum.' };
  }

  // ---------- Questions ----------
  // { sym, unit, ask, formula, hints, target, calc (needs the calculator), needs, own (their data: a miss keeps it), mistake, right }
  const kgms = 'kg·m/s';
  const pStack = (m, v, sub = '') => `p${sub} = ${fmt(m)} kg × ${neg(v)} m/s = ${fmt(m * v)} ${kgms}`;
  function momentumQ(m, v, o = {}) {
    return Object.assign({
      id: 'p_mv', sym: 'p', unit: kgms, calc: true, own: true, target: m * v, needs: { routes: [[m, v]], from: 'the mass and the speed' },
      ask: 'Calculate the momentum.', formula: 'p = m × v',
      hints: [`m is the mass, ${fmt(m)} kg. v is the speed you read, ${fmt(v)} m/s.`, `In the calculator: ${fmt(m)} × ${neg(v)}`],
      right: pStack(m, v),
      mistake: x => near(x, v / m) || near(x, m / v) ? ['p_divided', 'You divided. Momentum is mass TIMES speed.']
        : near(x, m + v) ? ['p_added', 'You added. Momentum is mass TIMES speed.']
          : v < 0 && near(x, -m * v) ? ['sign', 'The size is right. The cart moves left, so the momentum is negative too.'] : null
    }, o);
  }
  const Q = {
    momentumQ,
    // P1–3: how many times as big, straight from the table
    times(a, b, mult, nA, nB) {
      return {
        id: `times${mult}`, sym: 'It is', noEq: true, unit: 'times as big', own: true, target: mult, abs: 0.05,
        ask: `Trial ${nB} burned ${mult === 2 ? 'twice' : `${mult} times`} as long as Trial ${nA}. Its momentum is how many times as big?`,
        formula: `Trial ${nA} p × ? = Trial ${nB} p`,
        hints: [`Look at the momentum row. ${fmt(a.p)} times what number makes ${fmt(b.p)}?`, `Try it: ${fmt(a.p)} × 2 = ${fmt(2 * a.p)}. ${fmt(a.p)} × 3 = ${fmt(3 * a.p)}.`],
        right: '', mistake: x => near(x, b.p - a.p) ? ['subtracted', `That is how much MORE. Ask what you multiply ${fmt(a.p)} by.`] : null
      };
    },
    perSecond(a, b, F) {
      return {
        id: 'per_second', sym: 'It adds', noEq: true, unit: `${kgms} each second`, own: true, target: F, abs: 0.05,
        ask: 'From Trial 1 to Trial 2 the engines burned 1 more second. How much momentum did that second add?',
        formula: 'Trial 2 p − Trial 1 p',
        hints: ['Look at the momentum row. How far apart are Trial 1 and Trial 2?', `${fmt(b.p)} − ${fmt(a.p)}`],
        okMsg: `Your engines push with ${F} N, and each second adds ${F} ${kgms}. <b>The net force tells you how much momentum each second adds.</b>`,
        mistake: x => near(x, b.p) && !near(b.p, F) ? ['total', 'That is the whole momentum. How much of it is NEW since Trial 1?'] : null
      };
    },
    predictTwice(row4) {
      return {
        id: 'predict', sym: 'p', unit: kgms, own: true, calc: true, target: 2 * row4.p, needs: { routes: [[row4.p, 2], [row4.p, row4.p], [2 * row4.p / PREDICT_T, PREDICT_T]], from: 'the Trial 4 momentum' },
        ask: 'Next test: an <b>8 second</b> burn. That is twice as long as Trial 4. Predict the momentum.', formula: 'p = 2 × Trial 4 p',
        hints: ['Twice the burn time gives twice the momentum.', `In the calculator: 2 × ${fmt(row4.p)}`],
        mistake: x => near(x, row4.p) ? ['same', 'That is Trial 4. This burn is twice as long.'] : near(x, 4 * row4.p) ? ['four', 'Twice the time gives 2 times the momentum, not 4 times. Check Trials 1 and 2.'] : null
      };
    },
    slope(a, b) {
      const s = (b.p - a.p) / (b.t - a.t);
      return {
        id: 'slope', sym: 'slope', unit: `${kgms} each second`, own: true, calc: true, target: s, needs: { routes: [[b.p, a.p, b.t, a.t], [b.p - a.p, b.t - a.t]], from: 'both of your points (or the rise and the run)' },
        ask: 'Find the slope of your line: <b>rise ÷ run</b> between the two points you picked. The slope equation gives the same thing.', formula: 'slope = rise ÷ run<br>slope = (p_2 − p_1) ÷ (t_2 − t_1)',
        hints: ['Rise is how far UP between the two points. Run is how far ACROSS.', `In the calculator: ${fmt(b.p - a.p)} ÷ ${fmt(b.t - a.t)} (same as (${fmt(b.p)} − ${neg(a.p)}) ÷ (${fmt(b.t)} − ${fmt(a.t)}))`],
        okMsg: 'Rise divided by run and the slope equation give the <b>exact same answer</b>.',
        right: `slope = ${fmt(b.p - a.p)} ÷ ${fmt(b.t - a.t)} = ${fmt(s)} ${kgms} each second`,
        mistake: x => near(x, 1 / s, 0.02, 0.002) ? ['slope_flip', 'That is run ÷ rise. Momentum goes on top.'] : near(x, b.p - a.p) ? ['slope_rise', 'That is only the rise. Now divide by the run.'] : near(x, -s) ? ['slope_order', 'Subtract in the same order on the top and the bottom.'] : null
      };
    },
    thrust(engines) {
      const F = force(engines);
      const bridgeSvg = `<svg class="bridge-svg" viewBox="0 0 116 66" aria-hidden="true">`
        + `<line x1="16" y1="56" x2="108" y2="56" class="b-ax"/><line x1="16" y1="56" x2="16" y2="8" class="b-ax"/>`
        + `<line x1="16" y1="56" x2="102" y2="12" class="b-ln"/>`
        + `<polyline points="26,51 54,51 54,36" fill="none" class="b-step"/>`
        + `<polyline points="54,36 82,36 82,22" fill="none" class="b-step"/>`
        + `<text x="40" y="63" class="b-tx">+1s</text><text x="58" y="47" class="b-tx">+${F}</text>`
        + `<text x="68" y="48" class="b-tx">+1s</text><text x="86" y="32" class="b-tx">+${F}</text></svg>`;
      const okMsg = `<div class="bridge">`
        + `<div class="bridge-box"><span class="bridge-tag">Your graph slope</span>${bridgeSvg}<b>${F} ${kgms}</b><small>each second</small></div>`
        + `<span class="bridge-eq">=</span>`
        + `<div class="bridge-box"><span class="bridge-tag">Your cart’s push</span><div class="bridge-num">${engines} × 5 N</div><b>F_net = ${F} N</b><small>steady net force</small></div>`
        + `</div><p class="bridge-cap">Every <b>1 s</b>, a <b>${F} N</b> push adds <b>${F} ${kgms}</b> of momentum — so the slope of momentum against time <b>is</b> the net force.</p>`;
      return {
        id: 'thrust', sym: 'F_net', unit: 'N', own: true, calc: true, target: F, needs: { routes: [[engines, ENGINE_N]], from: 'the number of engines and 5 N' },
        ask: 'Count the engines on your cart. Find the net force.', formula: 'F_net = engines × 5 N',
        hints: ['Each engine pushes with 5 N. Nothing pushes back on this rail.', `In the calculator: ${engines} × 5`],
        okMsg, mistake: () => null
      };
    },
    predictLine(rig) {
      const F = force(rig.engines), p = F * PREDICT_T;
      return {
        id: 'predict', sym: 'p', unit: kgms, own: true, calc: true, target: p, needs: { routes: [[F, PREDICT_T]], from: 'your slope and 8 seconds' },
        ask: 'Next test: an <b>8 second</b> burn, longer than any trial. Predict the momentum.', formula: 'p = slope × t',
        hints: ['Your slope is how much momentum each second adds.', `In the calculator: ${F} × 8`],
        mistake: x => near(x, F / PREDICT_T) ? ['divided', 'You divided. Each second ADDS that much, so multiply by 8 seconds.'] : null
      };
    },
    speedFromP(rig) {
      const p = force(rig.engines) * PREDICT_T;
      return {
        id: 'speed_from_p', sym: 'v', unit: 'm/s', own: true, calc: true, target: p / rig.m, needs: { routes: [[p, rig.m]], from: 'your predicted momentum and the mass' },
        ask: 'Now turn that momentum into a speed.', formula: 'v = p ÷ m',
        hints: ['p = m × v, so divide the momentum by the mass.', `In the calculator: ${fmt(p)} ÷ ${rig.m}`],
        mistake: x => near(x, p * rig.m) ? ['multiplied', 'You multiplied. p = m × v, so v = p ÷ m.'] : near(x, rig.m / p, 0.01, 0.001) ? ['flipped', 'Flip it: the momentum goes on top.'] : null
      };
    },
    startMomentum(rig) {
      return momentumQ(rig.m, rig.v0, {
        id: 'p0', sym: 'p_0', formula: 'p_0 = m × v_0', ask: 'Your line does not start at zero. Calculate the momentum before the engines lit.', right: '',
        hints: ['Use the starting velocity shown on the picture. Moving left is negative.', `In the calculator: ${rig.m} × ${neg(rig.v0)}`],
        okMsg: 'That is where your line crosses the momentum axis. <b>The engines did not make all the momentum. They CHANGED it.</b>'
      });
    },
    stopTime(rig) {
      const F = force(rig.engines), p0 = rig.m * rig.v0;
      return {
        id: 'stop_time', sym: 't', unit: 's', own: true, calc: true, target: rig.stop, rel: 0.01, needs: { routes: [[p0, F]], from: 'the starting momentum and the net force' },
        ask: 'What burn time makes the cart <b>stop</b>? Find where your line reaches zero momentum.', formula: 't = (0 − p_0) ÷ F_net',
        hints: ['Stopped means p = 0. The change in momentum is 0 − p_0.', `In the calculator: ${fmt(-p0)} ÷ ${F}`],
        mistake: x => near(x, -rig.stop) ? ['sign', 'Time cannot be negative. The change is 0 − p_0, and p_0 is negative.'] : near(x, -rig.v0 / F, 0.01, 0.002) ? ['used_v', 'Use the momentum, not the velocity. The mass matters.'] : null
      };
    },
    // Their own trial again, now as F × t
    impulse(rig, row, n) {
      const F = force(rig.engines), h = rig.v0 !== 0;
      return {
        id: 'impulse', sym: 'F_net × t', unit: 'N·s', own: true, calc: true, target: F * row.t, needs: { routes: [[F, row.t]], from: `the net force and the Trial ${n} burn time` },
        ask: `Calculate the impulse for your <b>Trial ${n}</b>.`, formula: 'impulse = F_net × t',
        hints: [`Your engines push with ${F} N. Trial ${n} burned for ${fmt(row.t)} s.`, `In the calculator: ${F} × ${fmt(row.t)}`],
        okMsg: h ? `Your Trial ${n} momentum changed from ${fmt(rig.m * rig.v0)} to ${fmt(row.p)}. That is a change of ${fmt(F * row.t)} too. <b>Impulse = change in momentum.</b>`
          : `Look at your table. Trial ${n} ended with ${fmt(row.p)} ${kgms}, the same number. <b>Impulse = change in momentum.</b>`,
        mistake: x => near(x, F / row.t) || near(x, row.t / F, 0.01, 0.002) ? ['divided', 'You divided. Impulse is net force TIMES time.'] : near(x, rig.m * row.t) ? ['used_mass', 'That used the mass. Impulse is the net FORCE times the time.'] : null
      };
    }
  };

  // ---------- Missions: new numbers every time, saved as plain JSON ----------
  const whole2 = v => Math.abs(v * 100 - Math.round(v * 100)) < 1e-7;
  const until = make => { for (let i = 0; i < 5000; i++) { const r = make(); if (r) return r; } throw new Error('no numbers'); };
  const MAKE = {
    setP: tier => { const e = pick([2, 3, 4, 5]), t = tier === 'conceptual' ? pick([2, 3, 4, 5]) : pick([1.5, 2.5, 3.5, 4.5]); return { m: pick([2, 4, 5]), P: force(e) * t, e, t }; },
    setT: () => { const e = pick([2, 4]), t = pick([3, 4, 5, 6]); return { m: pick([2, 4, 5]), lockE: e, P: force(e) * t, e, t }; },
    same: () => { const d = pick(DUELS); return { m: d.mB, mA: d.mA, e: d.engines, t: d.burn }; },
    double: () => { const e = pick([2, 3, 4]), t = pick([1.5, 2, 3]); return { m: pick([2, 4, 5]), e1: e, t1: t, P: 2 * force(e) * t, e, t: 2 * t }; },
    setV: () => until(() => { const m = pick([2, 4, 5, 8]), v = pick([3, 4, 5, 6, 7, 8, 9, 10, 12]), e = pick([2, 3, 4, 5]), t = m * v / force(e); return t >= 1 && t <= 6 && t * 2 % 1 === 0 && { m, V: v, P: m * v, e, t }; }),
    findV: () => until(() => { const m = pick([2, 4, 5, 8]), e = pick([2, 3, 4, 5]), t = pick([2, 3, 4, 5, 6]), v = force(e) * t / m; return whole2(v) && v !== m && { m, e, t }; }),
    findF: () => until(() => { const m = pick([2, 4, 5, 8]), e = pick([2, 3, 4, 5]), t = pick([2, 3, 4, 5]), v = force(e) * t / m; return whole2(v) && { m, e, t, V: v }; }),
    stop: () => until(() => { const m = pick([2, 4, 5, 8, 10]), e = pick([2, 3, 4, 5]), t = pick([1.2, 1.5, 1.8, 2.2, 2.4, 2.6, 3.2, 3.4, 3.6]), v = force(e) * t / m; return whole2(v) && v <= 12 && { m, v0: -v, lockE: e, V: 0, e, t, fine: true }; }),
    reverse: () => until(() => { const m = pick([2, 4, 5]), a = pick([2, 3, 4, 5, 6]), b = pick([2, 3, 4, 5, 6]), e = pick([2, 3, 4, 5]), t = m * (a + b) / force(e); return a !== b && t >= 1 && t <= 6 && whole2(t * 10) && t * 10 % 1 === 0 && { m, v0: -a, V: b, lockE: e, e, t, fine: true }; }),
    findVf: () => until(() => { const m = pick([2, 4, 5, 8]), v0 = -pick([2, 3, 4, 5]), e = pick([2, 3, 4, 5]), t = pick([1.5, 2, 2.5, 3, 4]), v = v0 + force(e) * t / m; return whole2(v) && Math.abs(v) > 0.4 && { m, v0, e, t }; }),
    area: () => ({ m: pick([4, 5, 8]), peak: pick([10, 15, 20]), up: pick([1, 2]), hold: pick([1, 2, 3]), down: pick([1, 2]) }),
    areaV: () => until(() => { const s = MAKE.area(); s.v0 = -pick([2, 3, 4]); return whole2(areaOf(s) / s.m) && Math.abs(s.v0 + areaOf(s) / s.m) > 0.4 && s; })
  };
  const areaOf = s => s.peak * (s.up / 2 + s.hold + s.down / 2);
  const curveOf = s => [[0, 0], [s.up, s.peak], [s.up + s.hold, s.peak], [s.up + s.hold + s.down, 0]];
  const newMission = (kind, tier) => Object.assign({ kind }, MAKE[kind](tier));

  const SETUP = ['setP', 'setT', 'double', 'setV', 'stop', 'reverse'];
  const runOf = (s, e = s.e, t = s.t) => makeRun(s.peak ? { m: s.m, v0: s.v0, engines: Math.ceil(s.peak / ENGINE_N), curve: curveOf(s) } : { m: s.m, v0: s.v0 || 0, engines: e, burn: t });

  // Setup missions are answered by setting the cart and launching it
  function checkSetup(s, e, t) {
    const r = runOf(s, e, t), F = force(e), byV = s.V !== undefined;
    const ok = byV ? near(r.vf, s.V, 0, 0.0051) : near(r.pf, s.P, 0, 0.051);
    const did = `${F} N × ${fmt(t)} s = ${fmt(F * t)} N·s`;
    if (ok) return { ok, msg: `impulse = ${did}`, r };
    const needed = byV ? s.m * (s.V - (s.v0 || 0)) : s.P;
    const steps = byV ? `Δp = ${s.m} kg × (${fmt(s.V)} − ${neg(s.v0 || 0)}) m/s = ${fmt(needed)} ${kgms}` : '';
    let mistake = F * t > needed ? 'too_much' : 'too_little', why = `Your impulse was ${fmt(F * t)} N·s. This cart needed ${fmt(needed)}.`;
    if (byV && near(F * t, s.V - (s.v0 || 0))) { mistake = 'no_mass'; why = 'You used the speed as the impulse. Multiply by the mass first.'; }
    else if (s.v0 && near(F * t, s.m * s.V) && s.V) { mistake = 'no_start'; why = 'You left out the starting momentum. First the engines have to stop the cart, then speed it up.'; }
    else if (s.kind === 'double' && near(F * t, s.P / 2)) { mistake = 'not_doubled'; why = 'That is the same impulse as the first launch. It has to be twice as much.'; }
    else if (s.kind === 'double' && near(F * t, 2 * s.P)) { mistake = 'doubled_both'; why = 'You doubled the engines AND the time. That is 4 times the impulse. Double only one of them.'; }
    return { ok, mistake, why, steps, works: `impulse = ${force(s.e)} N × ${fmt(s.t)} s = ${fmt(force(s.e) * s.t)} N·s`, r };
  }

  // Number missions
  function missionQ(s) {
    const F = s.peak ? 0 : force(s.e), J = s.peak ? areaOf(s) : F * s.t, v0 = s.v0 || 0, vf = v0 + J / s.m;
    if (s.kind === 'same') return {
      id: 'same', sym: 'p', unit: kgms, target: J,
      ask: 'This heavy cart gets the <b>same engines</b> and the <b>same burn time</b> as the light cart. What will its momentum be?', formula: 'F_net × t = change in p',
      hints: ['Same push for the same time means the same impulse.', 'Think back to your first two carts.'], right: `p = ${F} N × ${fmt(s.t)} s = ${fmt(J)} ${kgms}`,
      mistake: x => near(x, J * s.m / s.mA) ? ['mass_times', 'More mass does not mean more momentum here. The heavy cart also ends up slower.'] : near(x, J * s.mA / s.m) ? ['mass_div', 'It ends up slower, but it has more mass. Those two balance out.'] : null
    };
    if (s.kind === 'findV') return {
      id: 'findV', sym: 'v', unit: 'm/s', calc: true, target: vf, needs: { routes: [[F, s.t, s.m], [J, s.m]], from: 'the net force, the time and the mass' },
      ask: 'How fast will this cart be going when the engines stop?', formula: 'v = (F_net × t) ÷ m',
      hints: ['Find the impulse first: F_net × t. That is the momentum. Then divide by the mass.', `In the calculator: ${F} × ${fmt(s.t)} ÷ ${s.m}`], right: `v = (${F} N × ${fmt(s.t)} s) ÷ ${s.m} kg = ${fmt(vf)} m/s`,
      mistake: x => near(x, J) ? ['stopped_at_p', 'That is the momentum. Divide it by the mass to get the speed.'] : near(x, J * s.m) ? ['times_m', 'You multiplied by the mass. p = m × v, so v = p ÷ m.'] : near(x, F / s.m) ? ['no_time', 'You left out the burn time.'] : null
    };
    if (s.kind === 'findF') return {
      id: 'findF', sym: 'F_net', unit: 'N', calc: true, target: F, needs: { routes: [[s.m, s.V, s.t], [s.m * s.V, s.t]], from: 'the mass, the speed and the time' },
      ask: 'The engines are covered. Use the cart’s final speed to find the net force.', formula: 'F_net = (m × v) ÷ t',
      hints: ['Find the momentum first: m × v. Then divide by the burn time.', `In the calculator: ${s.m} × ${fmt(s.V)} ÷ ${fmt(s.t)}`], right: `F_net = (${s.m} kg × ${fmt(s.V)} m/s) ÷ ${fmt(s.t)} s = ${F} N`,
      mistake: x => near(x, s.m * s.V) ? ['stopped_at_p', 'That is the momentum. Divide it by the burn time.'] : near(x, s.m * s.V * s.t) ? ['times_t', 'You multiplied by the time. F_net × t = p, so F_net = p ÷ t.'] : near(x, s.V / s.t) ? ['no_mass', 'You left out the mass.'] : null
    };
    if (s.kind === 'findVf') return {
      id: 'findVf', sym: 'v_f', unit: 'm/s', calc: true, target: vf, needs: { routes: [[F, s.t, s.m, v0], [J, s.m, v0], [J / s.m, v0], [s.m * v0, J, s.m], [s.m * v0 + J, s.m]], from: 'the starting velocity, the impulse and the mass' },
      ask: 'The cart is already rolling left. What is its velocity when the engines stop?', formula: 'v_f = v_0 + (F_net × t) ÷ m',
      hints: ['The impulse changes the momentum. It does not start from zero.', `In the calculator: ${fmt(v0)} + ${F} × ${fmt(s.t)} ÷ ${s.m}`], right: `v_f = ${fmt(v0)} m/s + (${F} N × ${fmt(s.t)} s) ÷ ${s.m} kg = ${fmt(vf)} m/s`,
      mistake: x => near(x, J / s.m) ? ['no_start', 'That is the CHANGE in velocity. Add it to the starting velocity.'] : near(x, -v0 + J / s.m) ? ['sign', 'The starting velocity is negative, because the cart moves left.'] : null
    };
    if (s.kind === 'area') return {
      id: 'area', sym: 'impulse', unit: 'N·s', calc: true, target: J, needs: { routes: [[s.peak]], from: 'the heights and times on the thrust graph' },
      ask: 'This engine does not push steadily. Find its impulse from the thrust graph.', formula: 'impulse = area under the F–t graph',
      hints: ['Split the shape into a triangle, a rectangle and a triangle. A triangle is ½ × base × height.', `In the calculator: 0.5 × ${s.up} × ${s.peak} + ${s.hold} × ${s.peak} + 0.5 × ${s.down} × ${s.peak}`],
      right: `impulse = ${fmt(s.up * s.peak / 2)} + ${s.hold * s.peak} + ${fmt(s.down * s.peak / 2)} = ${fmt(J)} N·s`,
      mistake: x => near(x, s.peak * (s.up + s.hold + s.down)) ? ['peak_all', 'That treats the peak thrust as if it lasted the whole burn. The corners are triangles.'] : near(x, s.peak * s.hold) ? ['only_flat', 'That is only the flat part. The ramps up and down count too.'] : null
    };
    return {
      id: 'areaV', sym: 'v_f', unit: 'm/s', calc: true, target: vf, needs: { routes: [[s.m, v0]], from: 'the starting velocity and the mass, with the area' },
      ask: 'The cart is rolling left when this engine lights. Find its final velocity.', formula: 'v_f = v_0 + area ÷ m',
      hints: ['Find the area under the graph first. That is the impulse.', `The area is ½ × ${s.up} × ${s.peak} + ${s.hold} × ${s.peak} + ½ × ${s.down} × ${s.peak}. Divide it by the mass, then add v_0.`],
      right: `v_f = ${fmt(v0)} m/s + ${fmt(J)} N·s ÷ ${s.m} kg = ${fmt(vf)} m/s`,
      mistake: x => near(x, J / s.m) ? ['no_start', 'That is the CHANGE in velocity. Add it to the starting velocity.'] : near(x, J) ? ['stopped_at_J', 'That is the impulse. Divide by the mass, then add the starting velocity.'] : near(x, -v0 + J / s.m) ? ['sign', 'The starting velocity is negative, because the cart moves left.'] : null
    };
  }

  function grade(q, raw) {
    const v = parseNum(raw);
    if (v === null) return { ok: false, retry: true, mistake: 'blank', msg: q.calc ? 'Do the calculation, then press “Use calculator answer”.' : 'Type your answer in the box.' };
    if (near(v, q.target, q.rel === undefined ? 0.005 : q.rel, q.abs === undefined ? 0.011 : q.abs)) return { ok: true, v };
    const hit = q.mistake && q.mistake(v);
    return { ok: false, retry: !!q.own, mistake: hit ? hit[0] : 'other', msg: hit ? hit[1] : 'Not quite. Check the numbers you used.' };
  }

  // ---------- Reading the calculator: the line has to be real work ----------
  function workProblem(work, needs = {}) {
    if (!work.fns.length && work.nums.length <= 1) return 'Type the whole calculation, not just the answer.';
    const has = n => work.nums.some(w => Math.abs(w - Math.abs(n)) <= Math.max(Math.abs(n) * 0.005, 0.0051)), routes = needs.routes || [];
    return routes.length && !routes.some(r => r.every(has)) ? `Your calculation needs to use ${needs.from}.` : null;
  }
  // An earlier line counts when its answer is carried into a later line that counts
  function chainWork(lines) {
    const ok = lines.filter(Boolean), last = ok[ok.length - 1], used = [last];
    for (let i = ok.length - 2; i >= 0; i--) if (used.some(u => u.nums.some(n => near(n, Math.abs(ok[i].value), 1e-6, 1e-9)))) used.push(ok[i]);
    return Object.assign({}, last, { nums: [].concat(...used.map(u => u.nums)), fns: [].concat(...used.map(u => u.fns)) });
  }

  // ---------- Mastery Check (new real-world contexts + 1 spiral question) ----------
  function buildQuiz(tier) {
    const items = [];
    if (tier === 'conceptual') {
      const m1 = pick([4, 5, 6]), v1 = pick([3, 4, 5]), p1 = m1 * v1;
      items.push({
        id: 'q_sled_p', skill: 'momentum', type: 'calc', title: 'Supply sled momentum',
        context: `A supply sled of mass <b>${m1} kg</b> slides across smooth ice at <b>${v1} m/s</b>.`,
        ask: 'Calculate the sled’s momentum.', formula: 'p = m × v', sym: 'p', unit: kgms, target: p1, calc: true,
        needs: { routes: [[m1, v1]], from: 'the mass and the speed' },
        right: `p = ${m1} kg × ${v1} m/s = ${p1} ${kgms}`,
        explain: 'Momentum is mass times speed.'
      });
      const f2 = pick([10, 15, 20]), t2 = pick([2, 3, 4]), j2 = f2 * t2;
      items.push({
        id: 'q_boat_J', skill: 'impulse', type: 'calc', title: 'Tugboat push',
        context: `A tugboat pushes a barge with a steady net force of <b>${f2} N</b> for <b>${t2} s</b>.`,
        ask: 'How much impulse does the tugboat give the barge?', formula: 'impulse = F_net × t', sym: 'impulse', unit: 'N·s', target: j2, calc: true,
        needs: { routes: [[f2, t2]], from: 'the net force and the time' },
        right: `impulse = ${f2} N × ${t2} s = ${j2} N·s`,
        explain: 'Impulse is net force times the time it pushes.'
      });
      items.push({
        id: 'q_equal_p', skill: 'same_impulse', type: 'choice', title: 'Two bumper boats',
        context: 'A light bumper boat and a heavy bumper boat get the <b>same push</b> for the <b>same amount of time</b> from rest.',
        ask: 'Which statement is true after the push stops?',
        options: [
          ['same_p', 'Both boats end up with the same momentum.'],
          ['heavy_p', 'The heavy boat ends up with more momentum.'],
          ['same_v', 'Both boats end up with the same speed.'],
          ['light_p', 'The light boat ends up with more momentum.']
        ],
        answer: 'same_p',
        explain: 'Same net force for the same time gives the same impulse, so both boats gain the same momentum. The light boat simply moves faster.'
      });
      const m4 = pick([2, 4, 5]), v4 = pick([3, 4, 5]), t4 = pick([2, 4]);
      items.push({
        id: 'q_spiral_d', skill: 'spiral_motion', type: 'calc', title: 'Coasting curling stone',
        context: `After the push stops, a <b>${m4} kg</b> curling stone coasts steadily at <b>${v4} m/s</b> for <b>${t4} s</b>.`,
        ask: 'How far does the curling stone slide? (From our motion unit)', formula: 'd = v × t', sym: 'd', unit: 'm', target: v4 * t4, calc: true,
        needs: { routes: [[v4, t4]], from: 'the speed and the time' },
        right: `d = ${v4} m/s × ${t4} s = ${v4 * t4} m`,
        explain: 'With zero net force, speed stays constant, so distance equals speed times time.'
      });
      const f5 = pick([10, 20]), t5 = pick([3, 4]);
      items.push({
        id: 'q_double_t', skill: 'ratio', type: 'calc', title: 'Longer ice push',
        context: `A skater pushes a crate with <b>${f5} N</b> for <b>${t5} s</b> and gives it ${f5 * t5} kg·m/s of momentum. Next time, the skater pushes with the same force for <b>twice as long</b> (${t5 * 2} s).`,
        ask: 'What is the crate’s new momentum?', formula: 'twice the time = twice the impulse', sym: 'p', unit: kgms, target: f5 * t5 * 2, calc: true,
        needs: { routes: [[f5 * t5, 2], [f5, t5 * 2]], from: 'the first momentum or the force and new time' },
        right: `p = 2 × ${f5 * t5} ${kgms} = ${f5 * t5 * 2} ${kgms}`,
        explain: 'Doubling the push time with the same force doubles the impulse and the momentum.'
      });
      return items;
    }

    if (tier === 'cp') {
      const m1 = pick([4, 5, 8]), f1 = pick([10, 20, 40]), t1 = pick([2, 3, 4]), vf1 = round((f1 * t1) / m1);
      items.push({
        id: 'q_rover_v', skill: 'find_v', type: 'calc', title: 'Lunar rover boost',
        context: `A <b>${m1} kg</b> lunar rover starts from rest. Its thruster fires with <b>${f1} N</b> of net force for <b>${t1} s</b>.`,
        ask: 'What is the rover’s speed when the thruster shuts off?', formula: 'v = (F_net × t) ÷ m', sym: 'v', unit: 'm/s', target: vf1, calc: true,
        needs: { routes: [[f1, t1, m1], [f1 * t1, m1]], from: 'the net force, the time, and the mass' },
        right: `v = (${f1} N × ${t1} s) ÷ ${m1} kg = ${fmt(vf1)} m/s`,
        explain: 'Find the impulse F_net × t, then divide by the mass to get the speed.'
      });
      const m2 = pick([5, 10]), v2 = pick([6, 8, 12]), t2 = pick([2, 3, 4]), f2 = round((m2 * v2) / t2);
      items.push({
        id: 'q_barge_F', skill: 'find_F', type: 'calc', title: 'Harbor launch force',
        context: `A <b>${m2} kg</b> cargo pod speeds up from rest to <b>${v2} m/s</b> in <b>${t2} s</b>.`,
        ask: 'What net force pushed the cargo pod?', formula: 'F_net = (m × v) ÷ t', sym: 'F_net', unit: 'N', target: f2, calc: true,
        needs: { routes: [[m2, v2, t2], [m2 * v2, t2]], from: 'the mass, the speed, and the time' },
        right: `F_net = (${m2} kg × ${v2} m/s) ÷ ${t2} s = ${fmt(f2)} N`,
        explain: 'On a momentum-versus-time graph, the slope Δp ÷ Δt equals the net force.'
      });
      items.push({
        id: 'q_slope_meaning', skill: 'graph_slope', type: 'choice', title: 'Slope of a momentum graph',
        context: 'A student graphs a cart’s momentum (vertical axis) against burn time (horizontal axis) and gets a straight line.',
        ask: 'What does the slope of that line represent?',
        options: [
          ['Fnet', 'The net force pushing the cart.'],
          ['mass', 'The mass of the cart.'],
          ['dist', 'The total distance traveled.'],
          ['speed', 'The final speed of the cart.']
        ],
        answer: 'Fnet',
        explain: 'Slope = Δp ÷ Δt, and impulse = F_net × Δt, so the slope is the net force.'
      });
      const m4 = pick([4, 5, 10]), f4 = pick([10, 20, 25]), a4 = round(f4 / m4);
      items.push({
        id: 'q_spiral_a', skill: 'spiral_fnet', type: 'calc', title: 'Newton’s 2nd Law link',
        context: `A <b>${m4} kg</b> sled feels a steady net force of <b>${f4} N</b> on smooth ice.`,
        ask: 'What is the sled’s acceleration? (From our forces unit)', formula: 'a = F_net ÷ m', sym: 'a', unit: 'm/s²', target: a4, calc: true,
        needs: { routes: [[f4, m4]], from: 'the net force and the mass' },
        right: `a = ${f4} N ÷ ${m4} kg = ${fmt(a4)} m/s²`,
        explain: 'Impulse = m × Δv = (m × a) × Δt connects directly back to F_net = m × a.'
      });
      const e5 = pick([2, 3, 4]), t5 = pick([2, 3, 5]);
      items.push({
        id: 'q_t_need', skill: 'find_t', type: 'calc', title: 'Reaching target momentum',
        context: `A probe needs <b>${force(e5) * t5} kg·m/s</b> of momentum. Its thruster produces <b>${force(e5)} N</b> of net force.`,
        ask: 'How many seconds must the thruster burn?', formula: 't = p ÷ F_net', sym: 't', unit: 's', target: t5, calc: true,
        needs: { routes: [[force(e5) * t5, force(e5)]], from: 'the target momentum and the net force' },
        right: `t = ${force(e5) * t5} ${kgms} ÷ ${force(e5)} N = ${t5} s`,
        explain: 'Divide the needed impulse by the net force to find the burn time.'
      });
      return items;
    }

    // honors
    const m1 = pick([4, 5, 8]), v01 = -pick([3, 4, 5]), f1 = pick([10, 20]), t1 = pick([2, 3, 4]);
    const vf1 = round(v01 + (f1 * t1) / m1);
    items.push({
      id: 'q_hon_vf', skill: 'signed_vf', type: 'calc', title: 'Reverse-thrust maneuver',
      context: `A <b>${m1} kg</b> space tug moves left at <b>${fmt(v01)} m/s</b>. A thruster pushes right with <b>+${f1} N</b> for <b>${t1} s</b>.`,
      ask: 'Find the tug’s final velocity, with its sign.', formula: 'v_f = v_0 + (F_net × t) ÷ m', sym: 'v_f', unit: 'm/s', target: vf1, calc: true,
      needs: { routes: [[f1, t1, m1, v01], [f1 * t1, m1, v01]], from: 'the starting velocity, net force, time, and mass' },
      right: `v_f = ${fmt(v01)} m/s + (${f1} N × ${t1} s) ÷ ${m1} kg = ${fmt(vf1)} m/s`,
      explain: 'Add the impulse-driven velocity change to the negative starting velocity.'
    });
    const m2 = pick([4, 5]), v02 = -pick([4, 6, 8]), f2 = pick([10, 20]), t2 = round((m2 * Math.abs(v02)) / f2);
    items.push({
      id: 'q_hon_stop', skill: 'stop_time', type: 'calc', title: 'Docking stop burn',
      context: `A <b>${m2} kg</b> supply craft drifts left at <b>${fmt(v02)} m/s</b>. A braking thruster pushes right with <b>+${f2} N</b>.`,
      ask: 'How long must it burn to bring the craft to a stop?', formula: 't = (0 − m × v_0) ÷ F_net', sym: 't', unit: 's', target: t2, calc: true,
      needs: { routes: [[m2, v02, f2], [m2 * Math.abs(v02), f2]], from: 'the mass, starting velocity, and net force' },
      right: `t = (0 − (${m2 * v02})) ${kgms} ÷ ${f2} N = ${fmt(t2)} s`,
      explain: 'To stop, the impulse must cancel the starting momentum completely.'
    });
    const peak = pick([10, 20]), up = pick([1, 2]), hold = pick([1, 2]), down = pick([1, 2]);
    const areaJ = peak * (up / 2 + hold + down / 2);
    items.push({
      id: 'q_hon_area', skill: 'ft_area', type: 'calc', title: 'Changing-force thruster pulse',
      context: `A booster ramps linearly from 0 N to <b>${peak} N</b> over <b>${up} s</b>, holds at <b>${peak} N</b> for <b>${hold} s</b>, then drops linearly back to 0 N over <b>${down} s</b>.`,
      ask: 'Find the total impulse from this Force–Time pulse.', formula: 'impulse = area under the F–t graph', sym: 'impulse', unit: 'N·s', target: areaJ, calc: true,
      needs: { routes: [[peak]], from: 'the peak force and time intervals' },
      right: `impulse = ${fmt(up * peak / 2)} + ${hold * peak} + ${fmt(down * peak / 2)} = ${fmt(areaJ)} N·s`,
      explain: 'Add the two triangular ramps (½ × base × height) and the rectangular middle.'
    });
    items.push({
      id: 'q_hon_intercept', skill: 'intercept', type: 'choice', title: 'Reading the y-intercept',
      context: 'A straight line on a momentum-versus-time graph crosses the vertical axis at p = −15 kg·m/s with a positive slope of +5 N.',
      ask: 'What does that vertical-axis intercept tell you about the object?',
      options: [
        ['p0', 'It started with momentum −15 kg·m/s, moving left before the push began.'],
        ['fneg', 'The net force pulled it to the left at −15 N.'],
        ['stop', 'It stopped moving at t = −15 s.'],
        ['loss', 'It lost 15 kg of mass during the burn.']
      ],
      answer: 'p0',
      explain: 'At t = 0, the momentum axis value is the initial momentum p_0 = m × v_0.'
    });
    const m5 = pick([2, 4, 5]), v5 = pick([3, 4, 5]), t5 = pick([2, 3, 4]);
    items.push({
      id: 'q_hon_spiral', skill: 'spiral_ke', type: 'calc', title: 'Energy check after the burn',
      context: `A <b>${m5} kg</b> test sled starts from rest and reaches <b>${v5} m/s</b> after its burn (ignore friction).`,
      ask: 'How much kinetic energy does it carry now? (From Unit 3)', formula: 'KE = ½ × m × v²', sym: 'KE', unit: 'J', target: 0.5 * m5 * v5 * v5, calc: true,
      needs: { routes: [[m5, v5]], from: 'the mass and the speed' },
      right: `KE = 0.5 × ${m5} kg × (${v5} m/s)² = ${fmt(0.5 * m5 * v5 * v5)} J`,
      explain: 'Momentum grows linearly with v, while kinetic energy grows with v².'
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

  window.RC = {
    pick, round, near, fmt, neg, parseNum, ENGINE_N, MAX_ENGINES, CART_KG, MAX_KG, force, makeRun, RIGS, DUELS, newRig, TRIALS, BURN, trialRule, sampleTable,
    checkSpeed, PREDICT_T, graphSpec, checkPlot, Q, SETUP, newMission, runOf, areaOf, checkSetup, missionQ, grade, workProblem, chainWork,
    buildQuiz, gradeQuiz
  };
})();
