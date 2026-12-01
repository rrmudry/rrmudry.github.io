// Rubber Band Stretch Lab — graph questions from the student's own data, plus the 5-question Mastery Check.
(function () {
  const C = window.HLcore;
  const { fmt, near, round, pick, shuffle, G } = C;

  const ratio = (f1, f2, fm, x1, x2, xm) => `<div class="ratio"><span class="r-lab hl-F-text">force</span><span class="r-val">${f1} N</span><span class="r-op">× ${fm} →</span><span class="r-val">${f2} N</span>`
    + `<span class="r-lab hl-x-text">stretch</span><span class="r-val">${x1} cm</span><span class="r-op ${xm === '?' ? 'r-ask' : ''}">× ${xm} →</span><span class="r-val ${x2 === '?' ? 'r-ask' : ''}">${x2}${x2 === '?' ? '' : ' cm'}</span></div>`;

  const Q = {
    // Conceptual (P1-3): compare 1 band at 1.0 N vs 2 bands at 2.0 N (same stretch) or 1 band vs 2 bands at 2.0 N
    ratio2(table1, table2) {
      const r1 = (table1 || []).find(r => Math.abs(r.F - 1.0) < 0.05) || table1[0];
      const r2 = (table2 || []).find(r => Math.abs(r.F - 2.0) < 0.05) || table2[Math.min(1, table2.length - 1)];
      const ratio = r2.F / r1.F;
      return {
        id: 'ratio2', sym: 'force ×', noEq: true, unit: '', own: true, target: ratio, rel: 0.1, abs: 0.45, skill: 'stiffness',
        ask: `Both setups stretched about ${fmt(r1.x_cm)} cm (${fmt(r1.x_m)} m): 1 band took ${fmt(r1.F)} N, and 2 bands side-by-side took ${fmt(r2.F)} N. About how many TIMES as much force did 2 bands take?`,
        formula: '2 bands side-by-side vs. 1 band at the same stretch',
        hints: [`Compare ${fmt(r1.F)} N and ${fmt(r2.F)} N. What do you multiply ${fmt(r1.F)} N by to get ${fmt(r2.F)} N?`],
        mistake: v => {
          if (near(v, r2.F, 0, 0.2) && Math.abs(r2.F - ratio) > 0.4) return ['ratio_gave_force', `That is the 2-band force itself. How many TIMES as big as ${fmt(r1.F)} N is ${fmt(r2.F)} N?`];
          if (near(v, r2.F - r1.F, 0, 0.2) && Math.abs((r2.F - r1.F) - ratio) > 0.4) return ['ratio_subtracted', `That is how much MORE force. "Times as much" asks what you multiply 1 band by.`];
          return ['ratio_other', `What number times ${fmt(r1.F)} N equals ${fmt(r2.F)} N?`];
        }
      };
    },
    readLine(x, slope, spec, intercept = 0) {
      const target = slope * x + intercept;
      return {
        id: 'readline', sym: 'F', unit: 'N', own: true, target, rel: 0.12, abs: Math.max(0.25, spec.y.max * 0.04), skill: 'graph',
        ask: `Your table has no trial at x = ${fmt(x)} m. Use your cyan 1-band line: about how much force does that stretch take?`,
        formula: 'up from x to the cyan line, then across to F',
        hints: [`Find ${fmt(x)} m on the bottom axis. Follow the amber dashed line up to the cyan line, then go straight left to the F axis.`],
        mistake: v => {
          if (near(v, x, 0, 0.005)) return ['read_gave_x', 'That is the stretch x. Go up to the cyan line, then left to the Force axis.'];
          if (near(v, slope, 0.08)) return ['read_gave_slope', 'That is the slope k. Read the Force value on the side axis where the line meets x.'];
          return ['read_other', 'Go straight up from the amber x line until you hit the cyan line, then go straight left to read F.'];
        }
      };
    },
    slope(p, q) {
      const k = (q.y - p.y) / (q.x - p.x);
      return {
        id: 'slope1', sym: 'k_1', unit: 'N/m', calc: true, own: true, target: k, rel: 0.03, abs: 0.25, skill: 'graph',
        ask: 'Find the stiffness k_1 (the slope) of your 1-band line from the two points you picked.',
        formula: 'k_1 = (F_2 − F_1) ÷ (x_2 − x_1)',
        hints: ['Slope is rise over run: change in force (N) divided by change in stretch (m).', `In the calculator: (${fmt(q.y)} − ${fmt(p.y)}) ÷ (${fmt(q.x)} − ${fmt(p.x)})`],
        needs: { routes: [[p.y, q.y, p.x, q.x], [round(q.y - p.y, 2), round(q.x - p.x, 3)]], from: 'your two points (or ΔF and Δx on the graph)' },
        mistake: v => {
          if (near(v, 1 / k, 0.04)) return ['slope_flip', 'That is run ÷ rise (m/N). Stiffness k is rise ÷ run: force on top, stretch on the bottom.'];
          if (near(v, q.y - p.y, 0.03)) return ['slope_rise', 'That is only ΔF (the rise). Divide it by Δx (the run).'];
          if (near(v, q.y / q.x, 0.03) || near(v, p.y / p.x, 0.03)) return ['slope_one_point', 'Use both points: subtract the two forces, subtract the two stretches, then divide.'];
          return ['slope_other', 'Subtract the two forces, subtract the two stretches in the same order, then divide.'];
        }
      };
    },
    slope2(table2) {
      const p = table2[0], q = table2[table2.length - 1];
      const k2 = (q.F - p.F) / (q.x_m - p.x_m);
      return {
        id: 'slope2', sym: 'k_2', unit: 'N/m', calc: true, own: true, target: k2, rel: 0.03, abs: 0.35, skill: 'graph',
        ask: 'Now find the stiffness k_2 (the slope) of your purple 2-band side-by-side line.',
        formula: 'k_2 = ΔF_2 ÷ Δx',
        hints: ['Use the purple ΔF_2 and Δx shown on the graph triangle.', `In the calculator: (${fmt(q.F)} − ${fmt(p.F)}) ÷ (${fmt(q.x_m)} − ${fmt(p.x_m)})`],
        needs: { routes: [[p.F, q.F, p.x_m, q.x_m], [round(q.F - p.F, 2), round(q.x_m - p.x_m, 3)]], from: 'the two purple points (or ΔF_2 and Δx)' },
        mistake: v => {
          if (near(v, 1 / k2, 0.04)) return ['slope_flip', 'That is run ÷ rise. Divide ΔF_2 by Δx.'];
          if (near(v, q.F - p.F, 0.03)) return ['slope_rise', 'That is only ΔF_2. Divide by Δx.'];
          return ['slope_other', 'Divide the purple rise ΔF_2 by the run Δx.'];
        }
      };
    },
    slopeSeries(series) {
      const p = series[0], q = series[series.length - 1];
      const ks = (q.F - p.F) / (q.x_m - p.x_m);
      return {
        id: 'slopeSeries', sym: 'k_s', unit: 'N/m', calc: true, own: true, target: ks, rel: 0.04, abs: 0.3, skill: 'graph',
        ask: 'Find the stiffness k_s of two identical bands looped end-to-end (series).',
        formula: 'k_s = ΔF_s ÷ Δx_s',
        hints: ['Use the emerald ΔF_s and Δx_s on the graph.', `In the calculator: (${fmt(q.F)} − ${fmt(p.F)}) ÷ (${fmt(q.x_m)} − ${fmt(p.x_m)})`],
        needs: { routes: [[p.F, q.F, p.x_m, q.x_m], [round(q.F - p.F, 2), round(q.x_m - p.x_m, 3)]], from: 'the two emerald series points' },
        mistake: v => {
          if (near(v, 1 / ks, 0.04)) return ['slope_flip', 'That is run ÷ rise. Divide ΔF_s by Δx_s.'];
          return ['slope_other', 'Divide the emerald ΔF_s by Δx_s.'];
        }
      };
    },
    area(table1, k1) {
      const last = table1[table1.length - 1];
      const xMax = last.x_m, fLine = round(k1 * xMax, 2);
      const target = 0.5 * xMax * fLine;
      return {
        id: 'area', sym: 'Area', unit: 'J', calc: true, own: true, target, rel: 0.08, abs: 0.04, skill: 'graph',
        ask: 'Preview of tomorrow: find the shaded triangle area under your 1-band line. (Notice 1 N·m = 1 J of stored elastic energy!)',
        formula: 'Area = ½ × x_max × F_max',
        hints: ['A triangle area is ½ × base × height.', `In the calculator: 0.5 × ${fmt(xMax)} × ${fmt(fLine)}`],
        needs: { routes: [[0.5, xMax, fLine], [0.5, xMax, last.F], [xMax, fLine, 2]], from: '0.5, base x_max, and height F_max' },
        mistake: v => {
          if (near(v, xMax * fLine, 0.08) || near(v, xMax * last.F, 0.08)) return ['forgot_half', 'That is a rectangle (base × height). A triangle is HALF of that: multiply by 0.5!'];
          return ['area_other', 'Use 0.5 × base (x_max) × height (F_max).'];
        }
      };
    },
    // Conceptual (P1-3): predict 1 band at 3 N (twice Trial 3 = 1.5 N), using a clean ratio card
    predictC(state) {
      const Ftest = C.testForceFor(state, 'conceptual');
      const r3 = (state.table1 || []).find(r => Math.abs(r.F - 1.5) < 0.05) || state.table1[2] || state.table1[0];
      const target = round(r3.x_cm * 2, 1);
      return {
        id: 'predict', sym: 'x', unit: 'cm', own: true, target, rel: 0.14, abs: 0.6, skill: 'predict',
        ask: `Predict how far 1 band will stretch at ${fmt(Ftest)} N.`,
        visual: ratio(fmt(r3.F), fmt(Ftest), 2, fmt(r3.x_cm), '?', 2),
        hints: [`Trial 3 pulled with ${fmt(r3.F)} N and stretched ${fmt(r3.x_cm)} cm. Twice the force stretches twice as far: ${fmt(r3.x_cm)} × 2.`],
        mistake: v => {
          if (near(v, target / 100, 0.1, 0.01)) return ['forgot_m_to_cm', 'This box asks for centimeters (cm), not meters!'];
          if (near(v, r3.x_cm, 0.08, 0.3)) return ['forgot_double', `That is the stretch at ${fmt(r3.F)} N. At ${fmt(Ftest)} N (twice the force), double it!`];
          return ['predict_other', `Multiply your ${fmt(r3.F)} N stretch (${fmt(r3.x_cm)} cm) by 2.`];
        }
      };
    },
    // CP (P4-6): predict 1 band at 3 N with one simple division (x = F ÷ k), zero parentheses
    predictCP(state) {
      const Ftest = C.testForceFor(state, 'cp');
      const k1 = (state.graph && state.graph.k1) || C.olsSlope(state.table1);
      const target = Ftest / k1;
      return {
        id: 'predict', sym: 'x', unit: 'm', calc: true, own: true, target, rel: 0.14, abs: 0.008, skill: 'predict',
        ask: `Predict how far 1 band will stretch at ${fmt(Ftest)} N.`,
        formula: 'x = F ÷ k',
        hints: ['Divide the test force by your stiffness k.', `In the calculator: ${fmt(Ftest)} ÷ ${fmt(k1)}`],
        needs: { routes: [[Ftest, k1]], from: `${fmt(Ftest)} N and your stiffness k (${fmt(k1)})` },
        mistake: x => {
          if (near(x, Ftest * k1, 0.08)) return ['predict_mult', 'You multiplied F × k. To find stretch x, divide F ÷ k.'];
          if (near(x, k1 / Ftest, 0.08)) return ['predict_flip', 'That is k ÷ F. Stretch is F ÷ k.'];
          if (near(x, target * 100, 0.08)) return ['predict_cm', 'Keep your answer in meters (m).'];
          return ['predict_other', `Divide ${fmt(Ftest)} ÷ ${fmt(k1)}.`];
        }
      };
    },
    // Honors (P0) Step 1: find 3-band stiffness k_3 = 3 × k (no parentheses)
    k3(state) {
      const k1 = (state.graph && state.graph.k1) || C.olsSlope(state.table1);
      const target = 3 * k1;
      return {
        id: 'k3', sym: 'k_3', unit: 'N/m', calc: true, own: true, target, rel: 0.05, abs: 0.5, skill: 'predict',
        ask: 'Step 1: Find the stiffness of 3 bands side-by-side.',
        formula: 'k_3 = 3 × k',
        hints: [`Three identical bands side-by-side are 3 times as stiff as 1 band (${fmt(k1)} N/m).`, `In the calculator: 3 × ${fmt(k1)}`],
        needs: { routes: [[3, k1]], from: `3 and your 1-band stiffness (${fmt(k1)})` },
        mistake: v => (near(v, k1 / 3, 0.05) ? ['divided_3', 'Side-by-side bands are stiffer, not softer — multiply by 3.'] : ['k3_other', `Multiply 3 × ${fmt(k1)}.`])
      };
    },
    // Honors (P0) Step 2: predict 3 bands at 3 N using x = F ÷ k_3 (one clean division, zero parentheses)
    predictH(state) {
      const Ftest = C.testForceFor(state, 'honors');
      const k1 = (state.graph && state.graph.k1) || C.olsSlope(state.table1);
      const k3 = state.predK3 || round(3 * k1, 2);
      const target = Ftest / k3;
      return {
        id: 'predict', sym: 'x', unit: 'm', calc: true, own: true, target, rel: 0.14, abs: 0.006, skill: 'predict',
        ask: `Step 2: Predict how far 3 bands side-by-side will stretch at ${fmt(Ftest)} N.`,
        formula: 'x = F ÷ k_3',
        hints: [`Divide the test force (${fmt(Ftest)} N) by your 3-band stiffness k_3 (${fmt(k3)} N/m).`, `In the calculator: ${fmt(Ftest)} ÷ ${fmt(k3)}`],
        needs: { routes: [[Ftest, k3]], from: `${fmt(Ftest)} N and your k_3 (${fmt(k3)})` },
        mistake: x => {
          if (near(x, Ftest / k1, 0.08)) return ['forgot_times3', 'That used 1-band stiffness. Divide by k_3 for 3 bands.'];
          if (near(x, target * 100, 0.08)) return ['predict_cm', 'Keep your answer in meters (m).'];
          return ['predict_other', `Divide ${fmt(Ftest)} ÷ ${fmt(k3)}.`];
        }
      };
    }
  };

  // ---------- Mastery Check (5 fresh situations, randomized each attempt) ----------
  const QUIZ_SKILLS = {
    stretch: 'Finding stretch x = L − L_0 in meters',
    stiffness: 'Comparing stiffness on an F vs. x graph',
    graph: 'Reading or finding k from an F vs. x graph',
    hooke: 'Using Hooke’s Law (F = k × x)',
    review: 'Connecting Hooke’s Law to Unit 3 work & energy'
  };

  function makeStretchItem() {
    const L0 = pick([8, 10, 12, 14, 15]);
    const xcm = pick([4, 5, 6, 8, 10, 12]);
    return { type: 'calc', skill: 'stretch', kind: 'stretch', L0, L: L0 + xcm, xcm, x: round(xcm / 100, 3) };
  }
  function makeStifferItem() {
    const steeper = pick(['A', 'B']);
    const kSteep = pick([30, 40, 50]), kFlat = pick([10, 15, 20]);
    return { type: 'choice', skill: 'stiffness', kind: 'stiffer', steeper, kA: steeper === 'A' ? kSteep : kFlat, kB: steeper === 'B' ? kSteep : kFlat };
  }
  function makeGraphItem(tier) {
    const k = pick(tier === 'conceptual' ? [20, 30, 40, 50] : [20, 25, 30, 40, 50, 60]);
    const readX = pick([0.10, 0.15, 0.20, 0.25]);
    return { type: 'graph', skill: 'graph', kind: 'graph_k', tier, k, readX, readF: round(k * readX, 2) };
  }
  function makeHookeItem(tier) {
    if (tier === 'conceptual') {
      const k = pick([10, 20, 30, 40, 50]), x = pick([0.2, 0.3, 0.4, 0.5]);
      return { type: 'calc', skill: 'hooke', kind: 'hooke_F', k, x, xcm: round(x * 100, 0), F: round(k * x, 2) };
    }
    if (tier === 'cp') {
      const k = pick([20, 25, 40, 50, 80]), xcm = pick([10, 15, 20, 25]);
      const x = round(xcm / 100, 2);
      return { type: 'calc', skill: 'hooke', kind: 'hooke_F_cm', k, xcm, x, F: round(k * x, 2) };
    }
    const k1 = pick([20, 25, 30, 40]), x = pick([0.15, 0.2, 0.25, 0.3]);
    const F = round(2 * k1 * x, 2);
    return { type: 'calc', skill: 'hooke', kind: 'hooke_par_x', k1, kEff: 2 * k1, F, x };
  }
  function makeReviewItem(tier) {
    if (tier === 'conceptual') {
      const F = pick([15, 20, 25, 30, 40]), d = pick([3, 4, 5, 6]);
      return { type: 'calc', skill: 'review', kind: 'rev_work', F, d, W: F * d };
    }
    if (tier === 'cp') {
      const m = pick([1, 2, 3, 4]), k = pick([40, 50, 80, 100]);
      const Fg = m * G, x = round(Fg / k, 3);
      return { type: 'calc', skill: 'review', kind: 'rev_hang', m, k, Fg, x };
    }
    const x = pick([0.2, 0.3, 0.4, 0.5]), F = pick([10, 12, 16, 20, 24]);
    return { type: 'calc', skill: 'review', kind: 'rev_area', x, F, area: round(0.5 * x * F, 2) };
  }

  function buildQuiz(tier) {
    return shuffle([
      makeStretchItem(),
      makeStifferItem(),
      makeGraphItem(tier),
      makeHookeItem(tier),
      makeReviewItem(tier)
    ]);
  }

  function quizQuestion(it) {
    if (it.kind === 'stretch') {
      return {
        id: 'q_stretch', sym: 'x', unit: 'm', calc: true, target: it.x, rel: 0.02, abs: 0.002, skill: 'stretch',
        ask: 'Find the stretch x in meters.',
        formula: 'x = (L − L_0) ÷ 100',
        note: '100 cm = 1 m: subtract L − L_0 first, then divide by 100 to get meters.',
        needs: { routes: [[it.L, it.L0, 100], [it.xcm, 100]], from: 'L, L_0, and 100' },
        mistake: v => {
          if (near(v, it.xcm, 0.02, 0.1)) return ['forgot_cm_to_m', 'You found stretch in cm. Divide by 100 to convert cm → m.'];
          if (near(v, it.L / 100, 0.02, 0.002)) return ['used_total_L', 'That is total length L in meters. Subtract L_0 first!'];
          if (near(v, (it.L + it.L0) / 100, 0.02, 0.002)) return ['added_L0', 'Subtract L_0 from L instead of adding.'];
          return null;
        },
        right: `x = (${it.L} cm − ${it.L0} cm) ÷ 100 = ${fmt(it.x)} m`
      };
    }
    if (it.kind === 'stiffer') {
      const other = it.steeper === 'A' ? 'B' : 'A';
      return {
        id: 'q_stiffer', skill: 'stiffness',
        ask: 'Which band is stiffer, and how does the graph show it?',
        options: [
          { id: 'steeper_A', label: 'Band A is stiffer because it takes more force for the same stretch.' },
          { id: 'steeper_B', label: 'Band B is stiffer because it takes more force for the same stretch.' },
          { id: 'flatter_A', label: 'Band A is stiffer because its line is lower on the graph.' },
          { id: 'flatter_B', label: 'Band B is stiffer because its line is lower on the graph.' }
        ],
        targetId: `steeper_${it.steeper}`,
        right: `Band ${it.steeper} is stiffer because its steeper line gives a larger force at every stretch (unlike Band ${other}).`
      };
    }
    if (it.kind === 'graph_k') {
      if (it.tier === 'conceptual') {
        return {
          id: 'q_graph_read', sym: 'F', unit: 'N', target: it.readF, rel: 0.05, abs: 0.2, skill: 'graph',
          ask: `Use the graph to find the force needed to stretch this band ${fmt(it.readX)} m.`,
          formula: 'up from x to the line, then across to F',
          mistake: v => (near(v, it.k, 0.05) ? ['read_gave_slope', 'Read the Force on the y-axis at the marked stretch.'] : null),
          right: `F = ${fmt(it.readF)} N (read at x = ${fmt(it.readX)} m)`
        };
      }
      return {
        id: 'q_graph_k', sym: 'k', unit: 'N/m', calc: true, target: it.k, rel: 0.03, abs: 0.5, skill: 'graph',
        ask: 'Find the stiffness k from the Force vs. Stretch graph.',
        formula: 'k = ΔF ÷ Δx',
        needs: { routes: [[it.readF, it.readX], [it.k * 0.2, 0.2], [it.k * 0.1, 0.1]], from: 'the force and stretch at a grid point on the line' },
        mistake: v => (near(v, 1 / it.k, 0.05) ? ['slope_flip', 'Slope is rise ÷ run (F ÷ x), not x ÷ F.'] : null),
        right: `k = ${fmt(it.readF)} N ÷ ${fmt(it.readX)} m = ${fmt(it.k)} N/m`
      };
    }
    if (it.kind === 'hooke_F') {
      return {
        id: 'q_hooke_F', sym: 'F', unit: 'N', calc: true, target: it.F, rel: 0.02, abs: 0.05, skill: 'hooke',
        ask: 'Find the pulling force needed to stretch this band.',
        formula: 'F = k × x',
        needs: { routes: [[it.k, it.x]], from: 'stiffness k and stretch x' },
        mistake: v => (near(v, it.k / it.x, 0.04) ? ['predict_divide', 'Multiply k × x instead of dividing.'] : null),
        right: `F = ${it.k} N/m × ${fmt(it.x)} m = ${fmt(it.F)} N`
      };
    }
    if (it.kind === 'hooke_F_cm') {
      return {
        id: 'q_hooke_F_cm', sym: 'F', unit: 'N', calc: true, target: it.F, rel: 0.02, abs: 0.05, skill: 'hooke',
        ask: 'Find the force needed to stretch this band (convert cm to m first!).',
        formula: 'F = k × x',
        note: 'Convert cm → m first: divide cm by 100 (100 cm = 1 m, e.g. 15 cm = 0.15 m)',
        needs: { routes: [[it.k, it.x], [it.k, it.xcm, 100]], from: 'k and stretch in meters' },
        mistake: v => (near(v, it.k * it.xcm, 0.03) ? ['forgot_cm_to_m', 'Convert stretch from cm to meters (÷ 100) before multiplying by k.'] : null),
        right: `F = ${it.k} N/m × ${fmt(it.x)} m = ${fmt(it.F)} N`
      };
    }
    if (it.kind === 'hooke_par_x') {
      return {
        id: 'q_hooke_par_x', sym: 'x', unit: 'm', calc: true, target: it.x, rel: 0.02, abs: 0.005, skill: 'hooke',
        ask: 'Two identical bands are hooked side-by-side. Find how far they stretch under this force.',
        formula: 'x = F ÷ (2 × k_1)',
        needs: { routes: [[it.F, 2, it.k1], [it.F, it.kEff]], from: 'the force F and combined stiffness 2 × k_1' },
        mistake: v => (near(v, it.F / it.k1, 0.03) ? ['forgot_parallel_2', 'Two identical bands side-by-side double the stiffness to 2 × k_1.'] : null),
        right: `x = ${fmt(it.F)} N ÷ (2 × ${it.k1} N/m) = ${fmt(it.x)} m`
      };
    }
    if (it.kind === 'rev_work') {
      return {
        id: 'q_rev_work', sym: 'W', unit: 'J', calc: true, target: it.W, rel: 0.02, abs: 0.1, skill: 'review',
        ask: 'From Day 2: find the mechanical work done pulling this cart.',
        formula: 'W = F × d',
        needs: { routes: [[it.F, it.d]], from: 'the force and distance' },
        mistake: v => (near(v, it.F / it.d, 0.03) ? ['predict_divide', 'Work is F × d, not F ÷ d.'] : null),
        right: `W = ${it.F} N × ${it.d} m = ${fmt(it.W)} J`
      };
    }
    if (it.kind === 'rev_hang') {
      return {
        id: 'q_rev_hang', sym: 'x', unit: 'm', calc: true, target: it.x, rel: 0.02, abs: 0.003, skill: 'review',
        ask: 'Hang this mass on a vertical spring (g = 10 m/s²). How far does the spring stretch?',
        formula: 'x = (m × g) ÷ k',
        needs: { routes: [[it.m, G, it.k], [it.Fg, it.k]], from: 'mass m, g = 10, and k' },
        mistake: v => (near(v, it.m / it.k, 0.03) ? ['forgot_g', 'First find weight F_g = m × 10 m/s², then divide by k.'] : null),
        right: `x = (${it.m} kg × 10 m/s²) ÷ ${it.k} N/m = ${fmt(it.x)} m`
      };
    }
    return {
      id: 'q_rev_area', sym: 'PE_s', unit: 'J', calc: true, target: it.area, rel: 0.02, abs: 0.02, skill: 'review',
      ask: 'Find the elastic energy stored (the shaded triangle area under the Force vs. Stretch line).',
      formula: 'PE_s = ½ × x × F',
      needs: { routes: [[0.5, it.x, it.F], [it.x, it.F, 2]], from: '0.5, stretch x, and force F' },
      mistake: v => (near(v, it.x * it.F, 0.03) ? ['forgot_half', 'A triangle area is ½ × base × height, not base × height.'] : null),
      right: `PE_s = 0.5 × ${fmt(it.x)} m × ${it.F} N = ${fmt(it.area)} J`
    };
  }

  function quizGraph(it) {
    if (it.kind === 'stiffer') {
      const yMax = Math.max(it.kA, it.kB) * 0.2 >= 10 ? 15 : 10;
      return {
        spec: C.specFor(0.25, yMax),
        lineA: { slope: it.kA, label: 'Band A' },
        lineB: { slope: it.kB, label: 'Band B' }
      };
    }
    const yMax = it.k * 0.25 > 12 ? 15 : it.k * 0.25 > 8 ? 12 : 10;
    const pts = [0.05, 0.10, 0.15, 0.20].filter(x => x * it.k <= yMax).map(x => ({ x, y: round(x * it.k, 2) }));
    return {
      spec: C.specFor(0.25, yMax),
      points: pts,
      line: { slope: it.k },
      readX: it.tier === 'conceptual' ? it.readX : undefined
    };
  }

  function gradeQuiz(items, answers) {
    const skills = {}, mistakes = [];
    let correct = 0;
    const results = items.map((it, i) => {
      const ans = answers[i] || {};
      const q = quizQuestion(it);
      skills[it.skill] = skills[it.skill] || { right: 0, total: 0 };
      skills[it.skill].total++;
      let ok = false, msg = q.right;
      if (it.type === 'choice') {
        ok = ans.choice === q.targetId;
        if (!ok) mistakes.push('stiffer_choice');
      } else {
        const res = C.grade(q, ans.value === undefined ? '' : String(ans.value));
        ok = res.ok;
        if (!ok) {
          if (res.mistake) mistakes.push(res.mistake);
          msg = res.msg;
        }
      }
      if (ok) { correct++; skills[it.skill].right++; }
      return { skill: it.skill, ok, msg };
    });
    return {
      score: correct,
      total: items.length,
      percent: Math.round((100 * correct) / items.length),
      skills,
      mistakes,
      results
    };
  }

  window.HL = Object.assign({}, C, { Q, QUIZ_SKILLS, buildQuiz, quizQuestion, quizGraph, gradeQuiz });
})();
