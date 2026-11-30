// Gravitational Potential Energy Studio — every number question, built from the student's own table or from a new problem.
// Each question: { id, sym, unit, calc (needs Desmos), own (student's own data: a miss keeps the numbers), ask, formula,
//                  hints, target, rel, abs, needs → { routes, fn }, mistake(v) → [id, msg, retry?], right }.

(function () {
  const C = window.PEcore;
  const { fmt, near, round, pick, G, WORLDS } = C;

  // A ratio table from the student's own numbers: the height row shows the jump, the PE_g row has the blank.
  const ratio = (h1, h2, hm, pe1, pe2, pem) => `<div class="ratio"><span class="r-lab pe-h-text">height</span><span class="r-val">${h1} m</span><span class="r-op">× ${hm} →</span><span class="r-val">${h2} m</span>`
    + `<span class="r-lab pe-pe-text">PE_g</span><span class="r-val">${pe1} J</span><span class="r-op ${pem === '?' ? 'r-ask' : ''}">× ${pem} →</span><span class="r-val ${pe2 === '?' ? 'r-ask' : ''}">${pe2}${pe2 === '?' ? '' : ' J'}</span></div>`;

  // ---------- Questions about the student's own data ----------
  const Q = {
    // Periods 1–3: how many times as much PE_g, straight from two rows of the table
    factor(table, a, b, mult) {
      const lo = table[a - 1], hi = table[b - 1];
      return {
        id: `factor_${a}_${b}`, sym: 'PE_g ×', noEq: true, unit: '', own: true, target: mult, rel: 0, abs: 0.25, skill: 'pattern',
        ask: `Trial ${b} lifted ${mult === 2 ? 'twice' : `${mult} times`} as high as Trial ${a}. What was the potential energy multiplied by?`,
        visual: ratio(fmt(lo.h), fmt(hi.h), mult, fmt(lo.PE), fmt(hi.PE), '?'),
        hints: [`Try it on the calculator: ${fmt(lo.PE)} × 2, then ${fmt(lo.PE)} × 3. Which one lands on ${fmt(hi.PE)}?`],
        mistake: v => {
          if (near(v, mult * mult, 0, 0.01) && mult > 1) return ['factor_squared', `Check your table. ${fmt(lo.PE)} J × ${mult * mult} is ${fmt(lo.PE * mult * mult)} J. That is more than your Trial ${b} potential energy.`];
          if (near(v, hi.PE, 0, 0.6)) return ['factor_gave_pe', `That is the potential energy itself. The question is how many TIMES as much as Trial ${a}.`];
          if (near(v, hi.PE - lo.PE, 0, 0.6)) return ['factor_subtracted', `That is how much MORE energy. "Times as much" asks what you multiply Trial ${a} by.`];
          return ['factor_other', `Not yet. What do you multiply ${fmt(lo.PE)} J by to get about ${fmt(hi.PE)} J?`];
        }
      };
    },
    // Periods 1–3: the pattern carried to a height that was never tested
    pfactor(table) {
      return {
        id: 'pfactor', sym: 'PE_g ×', noEq: true, unit: '', own: true, target: 2, rel: 0, abs: 0.01, skill: 'pattern',
        ask: `You never tested ${C.TEST_H.conceptual} m. It is twice as high as Trial 4. What will the potential energy be multiplied by?`,
        visual: ratio(4, C.TEST_H.conceptual, 2, fmt(table[3].PE), '?', '?'),
        hints: ['You already found this pattern going from Trial 1 to Trial 2.'],
        mistake: v => (near(v, 4, 0, 0.01)
          ? ['factor_squared', 'Potential energy did not grow that fast in your table. Look at Trial 1 and Trial 2 again.']
          : ['factor_other', 'Use the pattern from your table: Trial 2 went twice as high as Trial 1.'])
      };
    },
    predictC(table) {
      const PE4 = table[3].PE, H = C.TEST_H.conceptual;
      return {
        id: 'predict', sym: 'PE_g', unit: 'J', calc: true, own: true, target: PE4 * 2, skill: 'predict',
        ask: `Predict the potential energy at h = ${H} m.`,
        visual: ratio(4, H, 2, fmt(PE4), '?', 2),
        hints: ['Your Trial 4 potential energy is in your table.', `In the calculator: ${fmt(PE4)} × 2`],
        needs: { routes: [[PE4, 2], [table[1].PE, 4], [table[0].PE, 8]], from: 'your own potential energy numbers' },
        mistake: v => (near(v, PE4 * 4)
          ? ['predict_squared', 'Twice the height needs twice the potential energy, not 4 times.']
          : near(v, PE4 + 2) ? ['predict_added', 'You added 2. "Twice as much" means multiply by 2.']
            : ['predict_other', 'Multiply your Trial 4 potential energy by how many times as much it will be.'])
      };
    },
    // Read a value off the line, at a height that is not in the table
    readLine(x, slope, spec) {
      const PE = slope * x;
      return {
        id: 'readline', sym: 'PE_g', unit: 'J', own: true, target: PE, rel: 0, abs: Math.max(2, spec.y.max * 0.03), skill: 'graph',
        ask: `Your table has no trial at h = ${fmt(x)} m. Use the line on your graph: about how much potential energy would a ${fmt(x)} m lift store?`,
        formula: 'up from h to the line, then across to PE_g',
        hints: [`Find ${fmt(x)} m on the bottom axis. Go straight up to the line, then straight across to the PE_g axis.`, `Each small square up the side is ${fmt(spec.y.minor)} J.`],
        mistake: v => {
          if (near(v, x, 0, 0.01)) return ['read_gave_h', 'That is the height. Go up from that height to the line, then across to the potential energy.'];
          if (near(v, slope, 0.05)) return ['read_gave_slope', 'That is the slope (the weight in N). Read the PE_g axis where the line is at this height.'];
          return ['read_other', 'Not quite. Go straight up from the height to the line, then straight across to the PE_g axis and read it.'];
        }
      };
    },
    // Slope from two of the student's own plotted points
    slope(p, q) {
      const s = (q.y - p.y) / (q.x - p.x);
      return {
        id: 'slope', sym: 'slope', unit: 'J per m', calc: true, own: true, target: s, rel: 0.02, abs: 0.02, skill: 'graph',
        ask: 'Find the slope of your line from the two points you picked.',
        formula: 'slope = (PE_2 − PE_1) ÷ (h_2 − h_1)',
        hints: ['Rise over run: how far up, divided by how far across.', `In the calculator: (${fmt(q.y)} − ${fmt(p.y)}) ÷ (${fmt(q.x)} − ${fmt(p.x)})`],
        needs: { routes: [[p.y, q.y, p.x, q.x], [round(q.y - p.y, 1), round(q.x - p.x, 2)]], from: 'your two points, or the ΔPE_g and Δh on the graph' },
        mistake: v => {
          if (near(v, 1 / s, 0.03)) return ['slope_flip', 'That is run ÷ rise. Slope is rise ÷ run: the PE_g numbers go on top.'];
          if (near(v, q.y - p.y, 0.02)) return ['slope_rise', 'That is only the rise. Divide it by the run.'];
          if (near(v, q.y / q.x, 0.02) || near(v, p.y / p.x, 0.02)) return ['slope_one_point', 'Use both points: subtract the two PE_g values, subtract the two h values, then divide.'];
          return ['slope_other', 'Not quite. Subtract the two PE_g values. Subtract the two h values in the same order. Then divide.'];
        }
      };
    },
    // Periods 4–6: convert slope (weight = mass × g) into mass = slope ÷ 10 (avoid bare "m" next to "slope")
    slopeMass(slope) {
      const m = slope / G;
      return {
        id: 'slope_mass', sym: 'mass', unit: 'kg', calc: true, own: true, target: m, rel: 0.03, abs: 0.15, skill: 'graph',
        ask: 'The slope of your PE_g vs. h graph equals the crate\'s weight (mass × g). Divide your slope by g = 10 m/s² to calculate the crate\'s mass.',
        formula: 'mass = slope ÷ g',
        hints: ['Your slope is shown on the graph. Divide it by g = 10 m/s².', `In the calculator: ${fmt(round(slope, 2))} ÷ 10`],
        needs: { routes: [[round(slope, 2), G], [round(slope, 1), G]], from: 'your slope and g = 10' },
        mistake: v => {
          if (near(v, slope * G, 0.03)) return ['slope_times_g', 'You multiplied by 10. Since slope = mass × g, divide the slope by 10.'];
          if (near(v, slope, 0.03)) return ['slope_kept', 'That is the slope (the weight in newtons). Divide by g = 10 m/s² to get kilograms.'];
          if (near(v, slope / 9.8, 0.015) && !near(v, m, 0.015)) return ['g98', 'In this class, g = 10 m/s². Divide by 10.'];
          return ['slope_mass_other', 'Divide your slope by g = 10 m/s².'];
        }
      };
    },
    // Period 0: slope is mass × g on a mystery world, so g = slope ÷ mass
    gravity(slope, rig) {
      const gFound = slope / rig.m;
      return {
        id: 'gravity', sym: 'g', unit: 'm/s²', calc: true, own: true, target: gFound, rel: 0.035, abs: 0.15, skill: 'graph',
        ask: 'The mass on the dial does not match Earth! Since slope equals weight (mass × g), divide your slope by the crate\'s mass to find the gravity g in this test bay.',
        formula: 'g = slope ÷ mass',
        hints: ['Read the crate\'s mass on the scale dial and your slope from the graph.', `In the calculator: ${fmt(round(slope, 2))} ÷ ${fmt(rig.m)}`],
        needs: { routes: [[round(slope, 2), rig.m], [round(slope, 1), rig.m]], from: 'your slope and the mass' },
        mistake: v => {
          if (near(v, slope * rig.m, 0.03)) return ['grav_times_m', 'You multiplied. Since slope = mass × g, divide the slope by the mass.'];
          if (near(v, slope, 0.03)) return ['grav_kept_slope', 'That is the slope (mass × g). Divide it by the mass to isolate g.'];
          if (near(v, rig.m / slope, 0.03)) return ['grav_flip', 'That is mass ÷ slope. Divide the slope by the mass: g = slope ÷ mass.'];
          return ['grav_other', 'Divide your slope by the mass on the dial.'];
        }
      };
    },
    // Periods 4–6 and 0: potential energy at a height that was never tested, from the student's own slope
    predict(slope, rig, tier) {
      const H = C.TEST_H[tier], realSlope = rig.m * rig.g;
      const rel = Math.max(0.03, Math.abs(slope - realSlope) / realSlope + 0.01);
      const target = slope * H;
      return {
        id: 'predict', sym: 'PE_g', unit: 'J', calc: true, own: true, target, rel, abs: 0.5, skill: 'predict',
        ask: `You never lifted to ${H} m. Predict what the energy meter will show.`,
        formula: tier === 'honors' ? 'PE_g = slope × h' : 'PE_g = m × g × h',
        hints: [tier === 'honors' ? 'Your slope is the energy gained per meter of height (m × g). Multiply it by the new height.' : 'Your slope is m × g. Multiply it by the new height.', `In the calculator: ${fmt(round(slope, 2))} × ${H}`],
        needs: { routes: [[round(slope, 2), H], [round(slope, 1), H], [rig.m, rig.g, H], [rig.m, round(slope / rig.m, 2), H], [rig.m, round(slope / rig.m, 1), H]], from: 'your slope (or m × g) and the new height' },
        mistake: x => {
          if (near(x, slope + H, 0.02)) return ['predict_added', 'You added. Potential energy is slope TIMES height.'];
          if (tier === 'honors' && near(x, rig.m * G * H, 0.02)) return ['used_earth_g', 'This test bay is not on Earth (g is not 10 m/s²). Use your own slope × height!'];
          if (near(x, slope / H, 0.03) || near(x, H / slope, 0.03)) return ['predict_divide', 'Multiply your slope by the height. Do not divide.'];
          return ['predict_other', 'Not quite. Multiply your slope by the new height.'];
        }
      };
    }
  };

  // ---------- New problems (How Much? and Mastery Check). Plain JSON so they resume with the same numbers. ----------
  function peProblem(two) {
    const m = pick([2, 3, 4, 5, 6, 8, 10, 12]), h = pick([1, 1.5, 2, 2.5, 3, 4, 5]);
    return { kind: two ? 'peC' : 'peDirect', m, h, Fg: m * G, PE: round(m * G * h, 2) };
  }
  function zeroHProblem() {
    const m = pick([3, 4, 5, 6, 8, 10]), altH = pick([1.5, 2, 2.5, 3, 4]);
    return { kind: 'zeroH', m, altH };
  }
  function refChoiceProblem() {
    const m = pick([2, 3, 4, 5, 6, 8]), hBench = pick([1, 1.5, 2]), hAbove = pick([1, 1.5, 2, 2.5, 3]);
    return { kind: 'refChoice', m, hBench, hAbove, hTotal: round(hBench + hAbove, 2), PE: round(m * G * hAbove, 2) };
  }
  function deltaUpProblem(two) {
    const m = pick([2, 3, 4, 5, 6, 8]), h1 = pick([1, 1.5, 2]), dh = pick([1.5, 2, 2.5, 3, 4]);
    const h2 = round(h1 + dh, 2);
    return { kind: two ? 'deltaUpC' : 'deltaUp', m, h1, h2, dh, dPE: round(m * G * dh, 2) };
  }
  function deltaDownProblem() {
    const m = pick([2, 3, 4, 5, 6, 8]), h2 = pick([0.5, 1, 1.5, 2]), drop = pick([1.5, 2, 2.5, 3, 4]);
    const h1 = round(h2 + drop, 2), dh = -drop;
    return { kind: 'deltaDown', m, h1, h2, dh, dPE: round(m * G * dh, 2) };
  }
  function deltaCrossProblem() {
    const m = pick([2, 3, 4, 5, 6]), h1 = pick([2, 3, 4]), h2 = -pick([1, 2, 3]);
    const dh = h2 - h1;
    return { kind: 'deltaDown', m, h1, h2, dh, dPE: round(m * G * dh, 2) };
  }
  function revHProblem() {
    const m = pick([2, 4, 5, 8, 10]), h = pick([1.5, 2, 2.5, 3, 4, 5, 6]);
    return { kind: 'revH', m, h, Fg: m * G, PE: round(m * G * h, 2) };
  }
  function revMProblem() {
    const m = pick([2, 3, 4, 5, 6, 8, 10, 12]), h = pick([1.5, 2, 2.5, 3, 4, 5]);
    return { kind: 'revM', m, h, PE: round(m * G * h, 2) };
  }
  function workLinkProblem() {
    const m = pick([3, 4, 5, 6, 8, 10]), h = pick([1.5, 2, 2.5, 3, 4]);
    return { kind: 'workLink', m, h, Fg: m * G, PE: round(m * G * h, 2) };
  }
  function negDatumProblem() {
    const m = pick([2, 4, 5, 6, 8]), depth = pick([2, 2.5, 3, 4, 5]);
    return { kind: 'negDatum', m, depth, h: -depth, PE: round(-m * G * depth, 2) };
  }
  function planetPEProblem() {
    const w = pick(WORLDS), m = pick(w.masses), h = pick([2, 2.5, 3, 4, 5]);
    return { kind: 'planetPE', world: w.name, g: w.g, m, h, PE: round(m * w.g * h, 2) };
  }
  function invarianceProblem() {
    const m = pick([2, 3, 4, 5, 6]), h1s = pick([1, 2]), dh = pick([2, 3, 4]), base = pick([2, 3, 4]);
    return { kind: 'invariance', m, h1s, h2s: h1s + dh, base, h1b: h1s + base, h2b: h1s + dh + base, dh, dPE: round(m * G * dh, 2) };
  }

  const P = {
    // Periods 1–3, Box 1 of 2
    weight(sc) {
      return {
        id: 'weight', sym: 'F_g', unit: 'N', calc: true, target: sc.Fg, skill: 'calc',
        ask: 'Box 1: To lift the crate, first find its weight.',
        formula: 'F_g = m × g',
        hints: ['The mass is on the crate. On Earth, g = 10 m/s².', `In the calculator: ${fmt(sc.m)} × 10`],
        needs: { routes: [[sc.m, G]] },
        mistake: x => {
          if (near(x, sc.m * 9.8)) return ['g98', 'In this class, g = 10 m/s². Multiply the mass by 10.'];
          if (near(x, sc.m + G)) return ['added', 'You added. Weight is mass TIMES 10.'];
          return null;
        },
        right: `F_g = m × g = ${fmt(sc.m)} kg × 10 m/s² = ${fmt(sc.Fg)} N`
      };
    },
    // Periods 1–3, Box 2 of 2
    peFromWeight(sc) {
      return {
        id: 'peFromWeight', sym: 'PE_g', unit: 'J', calc: true, target: sc.PE, skill: 'calc',
        ask: 'Box 2: Now find the gravitational potential energy stored at this height.',
        formula: 'PE_g = F_g × h',
        hints: ['Use the weight from Box 1 and the height above h = 0 on the picture.', `In the calculator: ${fmt(sc.Fg)} × ${fmt(sc.h)}`],
        needs: { routes: [[sc.Fg, sc.h], [sc.m, G, sc.h]] },
        mistake: x => {
          if (near(x, sc.m * sc.h)) return ['forgot_g', 'That used the mass. Multiply the weight (from Box 1) by the height.'];
          if (near(x, sc.Fg + sc.h)) return ['added', 'You added. Potential energy is weight TIMES height.'];
          return null;
        },
        right: `PE_g = F_g × h = ${fmt(sc.Fg)} N × ${fmt(sc.h)} m = ${fmt(sc.PE)} J`
      };
    },
    peDirect(sc) {
      return {
        id: 'peDirect', sym: 'PE_g', unit: 'J', calc: true, target: sc.PE, skill: 'calc',
        ask: 'How much gravitational potential energy does the crate store above h = 0?',
        formula: 'PE_g = m × g × h',
        hints: ['On Earth, g = 10 m/s². Multiply mass, gravity, and height.', `In the calculator: ${fmt(sc.m)} × 10 × ${fmt(sc.h)}`],
        needs: { routes: [[sc.m, G, sc.h], [sc.Fg || sc.m * G, sc.h]] },
        mistake: x => {
          if (near(x, sc.m * sc.h)) return ['forgot_g', 'That is m × h. Do not forget gravity: multiply by g = 10 m/s².'];
          if (near(x, sc.m * 9.8 * sc.h)) return ['g98', 'In this class, g = 10 m/s².'];
          if (near(x, sc.m * G)) return ['weight_only', 'That is the weight (m × g). Multiply by the height too.'];
          return null;
        },
        right: `PE_g = m × g × h = ${fmt(sc.m)} kg × 10 m/s² × ${fmt(sc.h)} m = ${fmt(sc.PE)} J`
      };
    },
    zeroH(sc) {
      return {
        id: 'zeroH', sym: 'PE_g', unit: 'J', target: 0, rel: 0, abs: 0.01, skill: 'calc',
        ask: 'Notice where the purple h = 0 line is set. How much gravitational potential energy does this crate have right now?',
        formula: 'PE_g = m × g × h',
        hints: ['Look at the crate: it sits right on the purple h = 0 line, so h = 0 m.'],
        mistake: x => {
          if (near(x, sc.m * G * sc.altH) || near(x, sc.m * sc.altH)) return ['used_other_h', 'That shelf height is where there is no crate. The crate itself is sitting at h = 0 m.'];
          if (near(x, sc.m * G)) return ['weight_only', 'That is the weight. Multiply by h = 0 m!'];
          return null;
        },
        right: `PE_g = m × g × h = ${fmt(sc.m)} kg × 10 m/s² × 0 m = 0 J`
      };
    },
    refChoice(sc) {
      return {
        id: 'refChoice', sym: 'PE_g', unit: 'J', calc: true, target: sc.PE, skill: 'calc',
        ask: 'Using the purple h = 0 line shown on the picture, how much gravitational potential energy does the crate have?',
        formula: 'PE_g = m × g × h  (measure h from the h = 0 line)',
        hints: ['Look closely at where the purple h = 0 line sits: measure from that line up to the crate.', `In the calculator: ${fmt(sc.m)} × 10 × ${fmt(sc.hAbove)}`],
        needs: { routes: [[sc.m, G, sc.hAbove], [sc.m * G, sc.hAbove]] },
        mistake: x => {
          if (near(x, sc.m * G * sc.hTotal)) return ['wrong_ref_floor', `That measured all the way from the floor (${fmt(sc.hTotal)} m). Here h = 0 is set on the bench!`];
          if (near(x, sc.m * sc.hAbove)) return ['forgot_g', 'Multiply by g = 10 m/s² too.'];
          if (near(x, sc.m * 9.8 * sc.hAbove)) return ['g98', 'In this class, g = 10 m/s².'];
          if (near(x, sc.m * G)) return ['weight_only', 'That is the weight. Multiply by the height above h = 0.'];
          return null;
        },
        right: `PE_g = m × g × h = ${fmt(sc.m)} kg × 10 m/s² × ${fmt(sc.hAbove)} m = ${fmt(sc.PE)} J`
      };
    },
    // Periods 1–3, 2-box deltaUp
    dh(sc) {
      return {
        id: 'dh', sym: 'Δh', unit: 'm', calc: true, target: sc.dh, skill: 'delta',
        ask: 'Box 1: Find how many meters higher the crate went.',
        formula: 'Δh = h_2 − h_1',
        hints: ['Subtract the starting height from the ending height.', `In the calculator: ${fmt(sc.h2)} − ${fmt(sc.h1)}`],
        needs: { routes: [[sc.h2, sc.h1]] },
        mistake: x => (near(x, sc.h1 + sc.h2) ? ['added', 'Subtract the starting height from the ending height. Do not add them.'] : null),
        right: `Δh = h_2 − h_1 = ${fmt(sc.h2)} m − ${fmt(sc.h1)} m = ${fmt(sc.dh)} m`
      };
    },
    dpeFromDh(sc) {
      return {
        id: 'dpeFromDh', sym: 'ΔPE_g', unit: 'J', calc: true, target: sc.dPE, skill: 'delta',
        ask: 'Box 2: Now find how much the potential energy changed.',
        formula: 'ΔPE_g = m × g × Δh',
        hints: ['Use the mass, g = 10 m/s², and Δh from Box 1.', `In the calculator: ${fmt(sc.m)} × 10 × ${fmt(sc.dh)}`],
        needs: { routes: [[sc.m, G, sc.dh], [sc.m, G, sc.h2, sc.h1]] },
        mistake: x => {
          if (near(x, sc.m * G * sc.h2) || near(x, sc.m * G * sc.h1)) return ['wrong_ref_floor', 'Use the change in height Δh from Box 1, not the full height from the floor.'];
          if (near(x, sc.m * sc.dh)) return ['forgot_g', 'Do not forget g = 10 m/s².'];
          return null;
        },
        right: `ΔPE_g = m × g × Δh = ${fmt(sc.m)} kg × 10 m/s² × ${fmt(sc.dh)} m = ${fmt(sc.dPE)} J`
      };
    },
    deltaUp(sc) {
      return {
        id: 'deltaUp', sym: 'ΔPE_g', unit: 'J', calc: true, target: sc.dPE, skill: 'delta',
        ask: 'The crate is lifted from h_1 up to h_2. How much did its gravitational potential energy change?',
        formula: 'ΔPE_g = m × g × (h_2 − h_1)',
        hints: ['First find how much the height changed (h_2 − h_1), then multiply by m × 10.', `In the calculator: ${fmt(sc.m)} × 10 × (${fmt(sc.h2)} − ${fmt(sc.h1)})`],
        needs: { routes: [[sc.m, G, sc.h2, sc.h1], [sc.m, G, sc.dh]] },
        mistake: x => {
          if (near(x, sc.m * G * sc.h2)) return ['wrong_ref_floor', 'That is the final PE_g from h = 0. The question asks for the CHANGE ΔPE_g from h_1 to h_2.'];
          if (near(x, sc.m * sc.dh)) return ['forgot_g', 'Multiply by g = 10 m/s² too.'];
          return null;
        },
        right: `ΔPE_g = m × g × (h_2 − h_1) = ${fmt(sc.m)} kg × 10 m/s² × (${fmt(sc.h2)} m − ${fmt(sc.h1)} m) = ${fmt(sc.dPE)} J`
      };
    },
    deltaDown(sc) {
      return {
        id: 'deltaDown', sym: 'ΔPE_g', unit: 'J', calc: true, target: sc.dPE, skill: 'delta',
        ask: 'The crate is lowered from h_1 down to h_2. Find the change in potential energy, keeping its sign.',
        formula: 'ΔPE_g = m × g × (h_2 − h_1)',
        hints: ['Lowering takes energy away, so Δh and ΔPE_g are negative.', `In the calculator: ${fmt(sc.m)} × 10 × (${fmt(sc.h2)} − ${fmt(sc.h1)})`],
        needs: { routes: [[sc.m, G, sc.h2, sc.h1], [sc.m, G, Math.abs(sc.dh)]] },
        mistake: x => {
          if (near(x, -sc.dPE)) return ['sign', 'The crate moved DOWN, so it lost potential energy. Keep the minus sign.', true];
          if (sc.h2 < 0 && near(x, -(sc.m * G * (sc.h1 + sc.h2)))) return ['cross_subtract', 'Check the minus sign on h_2: going from +h_1 to −|h_2| drops by h_1 + |h_2|.'];
          if (near(x, sc.m * G * sc.h1) || near(x, -sc.m * G * sc.h1)) return ['wrong_ref_floor', 'Use both heights: Δh = h_2 − h_1.'];
          if (near(x, sc.m * sc.dh) || near(x, -sc.m * sc.dh)) return ['forgot_g', 'Multiply by g = 10 m/s² too.'];
          return null;
        },
        right: `ΔPE_g = m × g × (h_2 − h_1) = ${fmt(sc.m)} kg × 10 m/s² × (${fmt(sc.h2)} m − ${fmt(sc.h1)} m) = ${fmt(sc.dPE)} J`
      };
    },
    revH(sc) {
      return {
        id: 'revH', sym: 'h', unit: 'm', calc: true, target: sc.h, skill: 'delta',
        ask: 'The energy meter shows how much PE_g the crate stores above h = 0. How high is it?',
        formula: 'h = PE_g ÷ (m × g)',
        hints: ['First find the weight (m × 10). Then divide the potential energy by the weight.', `In the calculator: ${fmt(sc.PE)} ÷ (${fmt(sc.m)} × 10)`],
        needs: { routes: [[sc.PE, sc.m, G], [sc.PE, sc.Fg]] },
        mistake: x => {
          if (near(x, sc.PE / sc.m)) return ['forgot_g', 'That divided by the mass. Divide by the weight, m × g.'];
          if (near(x, sc.PE * sc.Fg) || near(x, sc.PE * sc.m * G)) return ['times_h', 'Divide the potential energy by the weight. Do not multiply.'];
          return null;
        },
        right: `h = PE_g ÷ (m × g) = ${fmt(sc.PE)} J ÷ (${fmt(sc.m)} kg × 10 m/s²) = ${fmt(sc.h)} m`
      };
    },
    revM(sc) {
      return {
        id: 'revM', sym: 'm', unit: 'kg', calc: true, target: sc.m, skill: 'calc',
        ask: 'The energy meter shows the stored PE_g at this height. What is the mass of the crate?',
        formula: 'm = PE_g ÷ (g × h)',
        hints: ['Divide the potential energy by (10 × h).', `In the calculator: ${fmt(sc.PE)} ÷ (10 × ${fmt(sc.h)})`],
        needs: { routes: [[sc.PE, G, sc.h], [sc.PE, G * sc.h]] },
        mistake: x => {
          if (near(x, sc.PE / sc.h)) return ['forgot_g', 'That gave the weight in newtons. Divide by g = 10 m/s² as well to get mass in kg.'];
          if (near(x, sc.PE * G * sc.h)) return ['times_h', 'Divide the potential energy by (g × h). Do not multiply.'];
          return null;
        },
        right: `m = PE_g ÷ (g × h) = ${fmt(sc.PE)} J ÷ (10 m/s² × ${fmt(sc.h)} m) = ${fmt(sc.m)} kg`
      };
    },
    workLink(sc) {
      return {
        id: 'workLink', sym: 'W', unit: 'J', calc: true, target: sc.PE, skill: 'calc',
        ask: 'A hoist lifts this crate from h = 0 at a steady speed. How much lifting work W must the hoist do to store that PE_g?',
        formula: 'W = ΔPE_g = m × g × h',
        hints: ['Remember from Day 2: lifting work equals weight times height, which becomes stored PE_g!', `In the calculator: ${fmt(sc.m)} × 10 × ${fmt(sc.h)}`],
        needs: { routes: [[sc.m, G, sc.h], [sc.Fg, sc.h]] },
        mistake: x => (near(x, sc.m * sc.h) ? ['forgot_g', 'Multiply by g = 10 m/s² too: the lifting force is m × g.'] : near(x, sc.Fg) ? ['weight_only', 'That is the lifting force (weight). Multiply by the height!'] : null),
        right: `W = m × g × h = ${fmt(sc.m)} kg × 10 m/s² × ${fmt(sc.h)} m = ${fmt(sc.PE)} J`
      };
    },
    negDatum(sc) {
      return {
        id: 'negDatum', sym: 'PE_g', unit: 'J', calc: true, target: sc.PE, skill: 'calc',
        ask: 'Ground level is set as h = 0, and this crate rests below ground in a shaft. What is its PE_g? Keep its sign.',
        formula: 'PE_g = m × g × h  (h is negative below h = 0)',
        hints: ['Heights below the h = 0 line are negative, so PE_g is negative.', `In the calculator: ${fmt(sc.m)} × 10 × (−${fmt(sc.depth)})`],
        needs: { routes: [[sc.m, G, sc.depth]] },
        mistake: x => {
          if (near(x, -sc.PE)) return ['sign', 'The crate is BELOW the h = 0 line, so its height and PE_g are negative. Keep the minus sign.', true];
          if (near(x, sc.m * sc.depth) || near(x, -sc.m * sc.depth)) return ['forgot_g', 'Multiply by g = 10 m/s² too.'];
          return null;
        },
        right: `PE_g = m × g × h = ${fmt(sc.m)} kg × 10 m/s² × (−${fmt(sc.depth)} m) = ${fmt(sc.PE)} J`
      };
    },
    planetPE(sc) {
      return {
        id: 'planetPE', sym: 'PE_g', unit: 'J', calc: true, target: sc.PE, skill: 'calc',
        ask: `This rover probe is on ${sc.world}, not Earth. Use the gravity shown on the picture to find its PE_g.`,
        formula: 'PE_g = m × g × h',
        hints: [`Use g = ${fmt(sc.g)} m/s² for ${sc.world}, not 10.`, `In the calculator: ${fmt(sc.m)} × ${fmt(sc.g)} × ${fmt(sc.h)}`],
        needs: { routes: [[sc.m, sc.g, sc.h]] },
        mistake: x => {
          if (near(x, sc.m * G * sc.h)) return ['used_earth_g', `That used Earth's g = 10 m/s². Look at the picture: on ${sc.world}, g = ${fmt(sc.g)} m/s².`];
          if (near(x, sc.m * sc.h)) return ['forgot_g', 'Multiply by the gravity g shown on the picture too.'];
          return null;
        },
        right: `PE_g = m × g × h = ${fmt(sc.m)} kg × ${fmt(sc.g)} m/s² × ${fmt(sc.h)} m = ${fmt(sc.PE)} J`
      };
    },
    invStreet(sc) {
      return {
        id: 'invStreet', sym: 'ΔPE_g', unit: 'J', calc: true, target: sc.dPE, skill: 'delta',
        ask: 'Box 1: With h = 0 at street level, find ΔPE_g as the crate moves from h_1 to h_2.',
        formula: 'ΔPE_g = m × g × (h_2 − h_1)',
        hints: ['Use the street-level heights shown on the picture.', `In the calculator: ${fmt(sc.m)} × 10 × (${fmt(sc.h2s)} − ${fmt(sc.h1s)})`],
        needs: { routes: [[sc.m, G, sc.h2s, sc.h1s], [sc.m, G, sc.dh]] },
        mistake: x => (near(x, sc.m * G * sc.h2s) ? ['wrong_ref_floor', 'Subtract the starting height h_1 from h_2 first.'] : null),
        right: `ΔPE_g = m × g × (h_2 − h_1) = ${fmt(sc.m)} kg × 10 m/s² × (${fmt(sc.h2s)} m − ${fmt(sc.h1s)} m) = ${fmt(sc.dPE)} J`
      };
    },
    invBase(sc) {
      return {
        id: 'invBase', sym: 'ΔPE_g', unit: 'J', calc: true, target: sc.dPE, skill: 'delta',
        ask: `Box 2: Now move h = 0 down to the basement floor (${fmt(sc.base)} m lower). Using the NEW heights h_1 and h_2, find ΔPE_g again.`,
        formula: 'ΔPE_g = m × g × (h_2 − h_1)',
        hints: ['Plug the new basement heights into the calculator to prove ΔPE_g stays the same.', `In the calculator: ${fmt(sc.m)} × 10 × (${fmt(sc.h2b)} − ${fmt(sc.h1b)})`],
        needs: { routes: [[sc.m, G, sc.h2b, sc.h1b]], from: 'the new basement heights h_1 and h_2' },
        mistake: x => (near(x, sc.m * G * sc.h2b) ? ['wrong_ref_floor', 'Subtract the starting height h_1 from h_2. Both shifted by the same amount!'] : null),
        right: `ΔPE_g = m × g × (h_2 − h_1) = ${fmt(sc.m)} kg × 10 m/s² × (${fmt(sc.h2b)} m − ${fmt(sc.h1b)} m) = ${fmt(sc.dPE)} J`
      };
    }
  };

  const STEPS = {
    peC: ['weight', 'peFromWeight'],
    peDirect: ['peDirect'],
    zeroH: ['zeroH'],
    refChoice: ['refChoice'],
    deltaUpC: ['dh', 'dpeFromDh'],
    deltaUp: ['deltaUp'],
    deltaDown: ['deltaDown'],
    revH: ['revH'],
    revM: ['revM'],
    workLink: ['workLink'],
    negDatum: ['negDatum'],
    planetPE: ['planetPE'],
    invariance: ['invStreet', 'invBase']
  };
  const stepsOf = sc => STEPS[sc.kind].map(k => P[k](sc));
  const GEN = {
    peC: () => peProblem(true),
    peDirect: () => peProblem(false),
    zeroH: zeroHProblem,
    refChoice: refChoiceProblem,
    deltaUpC: () => deltaUpProblem(true),
    deltaUp: () => deltaUpProblem(false),
    deltaDown: deltaDownProblem,
    deltaCross: deltaCrossProblem,
    revH: revHProblem,
    revM: revMProblem,
    workLink: workLinkProblem,
    negDatum: negDatumProblem,
    planetPE: planetPEProblem,
    invariance: invarianceProblem
  };

  window.PEq = {
    Q, P, STEPS, stepsOf, GEN,
    peProblem, zeroHProblem, refChoiceProblem, deltaUpProblem, deltaDownProblem, deltaCrossProblem,
    revHProblem, revMProblem, workLinkProblem, negDatumProblem, planetPEProblem, invarianceProblem
  };
})();
