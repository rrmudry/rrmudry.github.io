// Kinetic Energy Crash Lab — every number question, built from the student's own table or from a new problem.
// Each question: { id, sym, unit, calc (needs Desmos), own (student's own data: a miss keeps the numbers), ask, formula,
//                  hints, target, rel, abs, needs → { routes, fn }, mistake(v) → [id, msg], right, skill }.

(function () {
  const C = window.FLcore;
  const { fmt, near, round, pick, VEH, CRATE, massOf, ke, G } = C;
  const word = C.word;

  // ---------- Questions about the student's own data ----------
  const Q = {
    // How many times as big, read from two rows of the table. No division needed: what do you multiply by?
    factor(a, b, mult, what) {
      const want = b.KE / a.KE, sq = what === 'speed';
      return {
        id: `factor_${what}${mult}`, sym: 'KE is', noEq: true, unit: 'times as big', own: true, target: want, rel: 0, abs: 0.2, skill: 'pattern', pair: [a, b],
        ask: `Trial ${b.n} had ${word(mult)} the ${what} of Trial ${a.n}. Its kinetic energy is how many times as big?`,
        formula: `Trial ${a.n} KE × ? = Trial ${b.n} KE`,
        hints: [`Use the KE row of your table. Try it: ${fmt(a.KE)} × 2, then ${fmt(a.KE)} × 3, then ${fmt(a.KE)} × 4. Which lands on ${fmt(b.KE)}?`],
        mistake: v => {
          if (sq && near(v, mult, 0, 0.05)) return ['no_square', `Check your table. ${fmt(a.KE)} J × ${mult} is only ${fmt(a.KE * mult)} J. Trial ${b.n} has more than that.`];
          if (near(v, b.KE - a.KE, 0.01, 1)) return ['subtracted', 'That is how many joules MORE. "How many times as big" asks what you multiply by.'];
          if (!sq && near(v, mult * mult, 0, 0.05) && mult > 1) return ['mass_squared', `Check your table. ${fmt(a.KE)} J × ${mult * mult} would be ${fmt(a.KE * mult * mult)} J. Mass is not squared.`];
          return ['factor_other', `Not yet. What do you multiply ${fmt(a.KE)} J by to get ${fmt(b.KE)} J?`];
        }
      };
    },
    // Slope from two of the student's own points
    slope(p, q, kind) {
      const s = (q.y - p.y) / (q.x - p.x), xs = kind === 'mass' ? 'm' : 'v²', unit = kind === 'mass' ? 'J/kg' : 'kg';
      return {
        id: `slope_${kind}`, sym: 'slope', unit, calc: true, own: true, target: s, rel: 0.02, abs: 0.05, skill: 'graph',
        ask: 'Find the slope of your line from the two points you picked.',
        formula: `slope = (KE_2 − KE_1) ÷ (${xs}₂ − ${xs}₁)`,
        hints: ['Rise over run: how far up, divided by how far across.', `In the calculator: (${fmt(q.y)} − ${fmt(p.y)}) ÷ (${fmt(q.x)} − ${fmt(p.x)})`],
        needs: { routes: [[p.y, q.y, p.x, q.x]], from: 'both of your points' },
        mistake: v => {
          if (near(v, 1 / s, 0.03)) return ['slope_flip', 'That is run ÷ rise. Slope is rise ÷ run: the KE numbers go on top.'];
          if (near(v, q.y - p.y, 0.02)) return ['slope_rise', 'That is only the rise. Divide it by the run.'];
          return ['slope_other', `Subtract the two KE values. Subtract the two ${xs} values in the same order. Then divide.`];
        }
      };
    },
    // Honors, Mass Test: the slope of KE against m is ½ × v²
    halfV2(v0) {
      return {
        id: 'halfv2', sym: '½ × v²', unit: 'm²/s²', calc: true, own: true, target: 0.5 * v0 * v0, rel: 0.005, skill: 'graph',
        ask: `Your locked speed was ${fmt(v0)} m/s. Calculate ½ × v² and compare it with your slope.`,
        formula: '½ × v² = 0.5 × v × v',
        hints: [`In the calculator: 0.5 × ${fmt(v0)}²`],
        needs: { routes: [[0.5, v0], [v0, 2]], from: 'your locked speed' },
        mistake: v => (near(v, v0 * v0) ? ['no_half', 'That is v². Now take half of it.'] : near(v, v0 / 2) ? ['half_not_sq', 'Square the speed first: v × v. Then take half.'] : ['halfv2_other', 'Square your speed, then multiply by 0.5.'])
      };
    },
    // CP: KE = ½ × m × v² checked against one of their own meter readings
    formulaRow(row) {
      const K = ke(row.m, row.v);
      return {
        id: 'formula_row', sym: 'KE', unit: 'J', calc: true, own: true, target: K, rel: 0.003, skill: 'calc',
        ask: `Use Trial ${row.n} from your table: m = ${fmt(row.m)} kg and v = ${fmt(row.v)} m/s. Calculate ½ × m × v².`,
        formula: 'KE = ½ × m × v²',
        hints: ['Square the speed first. ½ means multiply by 0.5.', `In the calculator: 0.5 × ${fmt(row.m)} × ${fmt(row.v)}²`],
        needs: { routes: [[0.5, row.m, row.v], [row.m, row.v, 2]], from: 'the mass and speed from your table' },
        mistake: kinetic(row.m, row.v)
      };
    },
    // Periods 1–3: 24 m/s is 3 times Trial 2's 8 m/s
    predictC(t2) {
      const want = 9 * t2.KE;
      return {
        id: 'predict', sym: 'KE', unit: 'J', calc: true, own: true, target: want, rel: 0.005, skill: 'predict',
        ask: `Next test: 24 m/s. That is 3 times as fast as Trial 2. Predict its kinetic energy.`,
        formula: 'Trial 2 KE × ? = new KE',
        hints: ['3 times as fast gave how many times the energy? Look back at Trials 1 and 3.', `In the calculator: ${fmt(t2.KE)} × 9`],
        needs: { routes: [[t2.KE, 9], [t2.KE, 3]], from: 'Trial 2 from your table' },
        mistake: v => (near(v, 3 * t2.KE, 0.005) ? ['no_square', '3 times as fast does not give 3 times the energy. Look at your Trials 1 and 3: how many times as big was the KE?'] : ['predict_other', `Start from Trial 2: ${fmt(t2.KE)} J. 3 times as fast multiplies the KE by 3 × 3.`])
      };
    },
    // CP and Honors: a speed nobody tested, from the formula (Honors may use slope × v²)
    predictF(m, v, slope) {
      const want = ke(m, v), routes = [[0.5, m, v], [m, v, 2]];
      if (slope) routes.push([round(slope, 1), v], [round(slope, 0), v]);
      return {
        id: 'predict', sym: 'KE', unit: 'J', calc: true, own: true, target: want, rel: 0.012, skill: 'predict',
        ask: `Next test: ${fmt(v)} m/s, a speed you never tried. Predict the kinetic energy.`,
        formula: slope ? 'KE = ½ × m × v²   or   KE = slope × v²' : 'KE = ½ × m × v²',
        hints: ['The mass is on the scale in the picture.', `In the calculator: 0.5 × ${fmt(m)} × ${fmt(v)}²`],
        needs: { routes, from: 'the mass and the new speed' },
        mistake: kinetic(m, v)
      };
    },
    // Honors: slope = ½ × m, so the mass is twice the slope
    massFromSlope(slope) {
      return {
        id: 'mass_slope', sym: 'm', unit: 'kg', calc: true, own: true, target: 2 * slope, rel: 0.02, skill: 'graph',
        ask: 'KE = (½ × m) × v², so your slope is ½ × m. Find the mass from your slope.',
        formula: 'm = 2 × slope',
        hints: ['Half of the mass is the slope, so the whole mass is twice the slope.', `In the calculator: 2 × ${fmt(round(slope, 1))}`],
        needs: { routes: [[2, round(slope, 1)], [2, round(slope, 0)], [round(slope, 1), 0.5], [round(slope, 0), 0.5]], from: 'your slope' },
        mistake: v => (near(v, slope / 2, 0.03) ? ['mass_half', 'The slope is HALF the mass. Double it, do not halve it.'] : ['mass_slope_other', 'Multiply your slope by 2.'])
      };
    },
    // Honors: v² for one trial
    vsq(row) {
      return {
        id: 'vsq', sym: 'v²', unit: 'm²/s²', calc: true, own: true, target: row.v * row.v, rel: 0.001, abs: 0.06, skill: 'calc',
        ask: 'Now square the speed for this trial.',
        formula: 'v² = v × v',
        hints: [`In the calculator: ${fmt(row.v)}²`],
        needs: { routes: [[row.v]], from: 'this trial’s speed' },
        mistake: x => (near(x, 2 * row.v) ? ['doubled', 'That is 2 × v. Squared means v × v.'] : ['vsq_other', 'Multiply the speed by itself.'])
      };
    }
  };

  // Common slips on KE = ½ × m × v²
  function kinetic(m, v) {
    return x => {
      if (near(x, m * v * v, 0.005)) return ['no_half', 'That is m × v². Kinetic energy is HALF of that: multiply by 0.5.'];
      if (near(x, 0.5 * m * v, 0.005)) return ['no_square', 'The speed has to be squared: v × v.'];
      if (near(x, (0.5 * m * v) ** 2, 0.005)) return ['squared_all', 'Only the speed is squared. Square v first, then multiply by 0.5 and by m.'];
      if (near(x, m * v, 0.005)) return ['mv_only', 'Square the speed and take half: ½ × m × v².'];
      if (near(x, (m * v * v) / 4, 0.005)) return ['half_twice', 'Take half only once: 0.5 × m × v².'];
      return ['ke_other', 'Square the speed, multiply by the mass, then take half.'];
    };
  }

  // ---------- New problems: plain JSON so they resume with the same numbers ----------
  const LOADS = [['car', 0], ['car', 1], ['car', 2], ['van', 0], ['van', 1], ['van', 2], ['truck', 0], ['truck', 1], ['truck', 2]];
  const load = () => { const [veh, crates] = pick(LOADS); return { veh, crates, m: massOf(veh, crates) }; };
  const P = {
    // Periods 1–3: v² in one box, then ½ × m × v² in the next
    keSplit: () => Object.assign(load(), { kind: 'keSplit', v: pick([4, 5, 6, 8, 10, 12, 15, 20]) }),
    ke: () => Object.assign(load(), { kind: 'ke', v: pick([5, 6, 8, 9, 11, 12, 14, 15, 18, 22]) }),
    speedFactor: () => { const L = load(), v = pick([4, 5, 6]), mult = pick([2, 3]); return Object.assign(L, { kind: 'speedFactor', v, mult, K1: ke(L.m, v) }); },
    massFactor: () => { const v = pick([6, 8, 10]), mult = pick([2, 3]); return { kind: 'massFactor', veh: 'car', crates: 0, m: 1000, mult, v, K1: ke(1000, v) }; },
    revM: () => Object.assign(load(), { kind: 'revM', v: pick([6, 8, 10, 12, 15, 20]) }),
    revV: () => Object.assign(load(), { kind: 'revV', v: pick([6, 8, 10, 12, 14, 16, 18, 20]) })
  };
  const veh = sc => `${VEH[sc.veh].icon} ${VEH[sc.veh].name}${sc.crates ? ` + ${sc.crates} crate${sc.crates > 1 ? 's' : ''}` : ''}`;

  // A problem's question. step picks the box for split problems (0, then 1).
  function problemQ(sc, step = 0) {
    const { m, v } = sc, K = ke(m, v);
    if (sc.kind === 'keSplit' && step === 0) {
      return {
        id: 'p_vsq', sym: 'v²', unit: 'm²/s²', calc: true, target: v * v, rel: 0.001, skill: 'calc',
        ask: 'First box: square the speed on the picture.', formula: 'v² = v × v',
        hints: [`In the calculator: ${fmt(v)} × ${fmt(v)}`], needs: { routes: [[v]], from: 'the speed' },
        mistake: x => (near(x, 2 * v) ? ['doubled', 'That is 2 × v. Squared means v × v.'] : null), right: `v² = ${fmt(v)} m/s × ${fmt(v)} m/s = ${fmt(v * v)} m²/s²`
      };
    }
    if (sc.kind === 'keSplit' || sc.kind === 'ke') {
      const split = sc.kind === 'keSplit';
      return {
        id: 'p_ke', sym: 'KE', unit: 'J', calc: true, target: K, rel: 0.003, skill: 'calc',
        ask: split ? `Second box: KE = ½ × m × v². Use your v² = ${fmt(v * v)} m²/s².` : 'How much kinetic energy does it carry? The mass and speed are on the picture.',
        formula: 'KE = ½ × m × v²',
        hints: split ? [`In the calculator: 0.5 × ${fmt(m)} × ${fmt(v * v)}`] : ['Square the speed first. ½ means multiply by 0.5.', `In the calculator: 0.5 × ${fmt(m)} × ${fmt(v)}²`],
        needs: { routes: [[0.5, m, v], [m, v, 2], [0.5, m, v * v], [m, v * v, 2]], from: 'the mass and the speed' },
        mistake: kinetic(m, v),
        right: `KE = ½ × m × v² = 0.5 × ${fmt(m)} kg × (${fmt(v)} m/s)² = ${fmt(K)} J`
      };
    }
    if (sc.kind === 'speedFactor') {
      const f = sc.mult * sc.mult, K2 = sc.K1 * f;
      return {
        id: 'p_speedf', sym: 'new KE', unit: 'J', calc: true, target: K2, rel: 0.003, skill: 'pattern',
        ask: `Same vehicle, now ${word(sc.mult)} as fast. How much kinetic energy now?`,
        formula: `new KE = old KE × ${sc.mult} × ${sc.mult}`,
        hints: [`${word(sc.mult)} the speed gives ${sc.mult} × ${sc.mult} = ${f} times the energy.`, `In the calculator: ${fmt(sc.K1)} × ${f}`],
        needs: { routes: [[sc.K1, f], [sc.K1, sc.mult]], from: 'the old KE' },
        mistake: x => (near(x, sc.K1 * sc.mult, 0.003) ? ['no_square', `Speed counts twice. ${cap(word(sc.mult))} as fast multiplies the energy by ${sc.mult} × ${sc.mult} = ${f}.`] : null),
        right: `new KE = ${fmt(sc.K1)} J × ${f} = ${fmt(K2)} J`
      };
    }
    if (sc.kind === 'massFactor') {
      const K2 = sc.K1 * sc.mult;
      return {
        id: 'p_massf', sym: 'new KE', unit: 'J', calc: true, target: K2, rel: 0.003, skill: 'pattern',
        ask: `Same speed, but crates make it ${word(sc.mult)} as heavy. How much kinetic energy now?`,
        formula: `new KE = old KE × ${sc.mult}`,
        hints: [`${cap(word(sc.mult))} the mass gives ${word(sc.mult)} the energy.`, `In the calculator: ${fmt(sc.K1)} × ${sc.mult}`],
        needs: { routes: [[sc.K1, sc.mult]], from: 'the old KE' },
        mistake: x => (near(x, sc.K1 * sc.mult * sc.mult, 0.003) ? ['mass_squared', 'Mass is not squared. Twice the mass gives twice the energy.'] : null),
        right: `new KE = ${fmt(sc.K1)} J × ${sc.mult} = ${fmt(K2)} J`
      };
    }
    if (sc.kind === 'revM') {
      return {
        id: 'p_revm', sym: 'm', unit: 'kg', calc: true, target: m, rel: 0.005, skill: 'calc',
        ask: 'The scale is broken. Find the mass from the energy meter and the radar.',
        formula: 'm = 2 × KE ÷ v²',
        hints: ['KE = ½ × m × v², so undo it: double KE, then divide by v².', `In the calculator: 2 × ${fmt(K)} ÷ ${fmt(v)}²`],
        needs: { routes: [[2, K, v], [K, 0.5, v]], from: 'the KE and the speed' },
        mistake: x => (near(x, K / (v * v), 0.005) ? ['revm_no2', 'That is half the mass. KE has a ½ in it, so double the KE first.'] : near(x, (2 * K) / v, 0.005) ? ['revm_no_sq', 'Divide by v², not by v.'] : null),
        right: `m = 2 × ${fmt(K)} J ÷ (${fmt(v)} m/s)² = ${fmt(m)} kg`
      };
    }
    // revV
    return {
      id: 'p_revv', sym: 'v', unit: 'm/s', calc: true, target: v, rel: 0.005, skill: 'calc',
      ask: 'The radar is broken. Find the speed from the energy meter and the scale.',
      formula: 'v = √(2 × KE ÷ m)',
      hints: ['Undo KE = ½ × m × v²: double KE, divide by m, then take the square root.', `In the calculator: √(2 × ${fmt(K)} ÷ ${fmt(m)})`],
      needs: { fn: 'sqrt', label: 'square root (√)', routes: [[2, K, m]], from: 'the KE and the mass' },
      mistake: x => (near(x, v * v, 0.005) ? ['revv_no_root', 'That is v². Take the square root.'] : near(x, v / Math.SQRT2, 0.005) ? ['revv_no2', 'Double the KE before dividing by the mass.'] : null),
      right: `v = √(2 × ${fmt(K)} J ÷ ${fmt(m)} kg) = ${fmt(v)} m/s`
    };
  }
  const cap = C.cap;
  // What the picture shows for a problem: the numbers live there, not in the question words
  function problemPlates(sc, step = 0) {
    const K = ke(sc.m, sc.v);
    if (sc.kind === 'speedFactor') return [{ label: 'vehicle', value: veh(sc) }, { label: 'before', value: `${fmt(sc.v)} m/s · KE = ${fmt(sc.K1)} J` }, { label: 'now', value: `${fmt(sc.v * sc.mult)} m/s · KE = ?` }];
    if (sc.kind === 'massFactor') return [{ label: 'before', value: `${fmt(sc.m)} kg · KE = ${fmt(sc.K1)} J` }, { label: 'now', value: `${fmt(sc.m * sc.mult)} kg · same ${fmt(sc.v)} m/s` }, { label: 'KE now', value: '?' }];
    if (sc.kind === 'revM') return [{ label: 'vehicle', value: `${veh(sc)} · scale broken` }, { label: 'radar', value: `${fmt(sc.v)} m/s` }, { label: 'energy meter', value: `${fmt(K)} J` }];
    if (sc.kind === 'revV') return [{ label: 'vehicle', value: veh(sc) }, { label: 'scale', value: `${fmt(sc.m)} kg` }, { label: 'energy meter', value: `${fmt(K)} J` }];
    const plates = [{ label: 'vehicle', value: veh(sc) }, { label: 'scale', value: `${fmt(sc.m)} kg` }, { label: 'radar', value: `${fmt(sc.v)} m/s` }];
    if (sc.kind === 'keSplit' && step === 1) plates.push({ label: 'your v²', value: `${fmt(sc.v * sc.v)} m²/s²` });
    return plates;
  }

  window.FLq = { Q, P, problemQ, problemPlates, kinetic, LOADS, G };
})();
