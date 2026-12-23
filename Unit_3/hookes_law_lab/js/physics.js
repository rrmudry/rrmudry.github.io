// Rubber Band Stretch Lab — physics, force-first real-data audits, graphing, and Desmos work checks.
// Students pull Size #18 rubber bands to safe target forces (N) and measure total length L (cm) and stretch x = L - L_0.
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

  function fmt(v) {
    if (v === null || v === undefined || !isFinite(Number(v))) return '';
    const n = Number(v);
    const s = Math.abs(n - Math.round(n)) < 1e-9 ? String(Math.round(n))
      : Math.abs(n) < 1 ? String(round(n, 3))
      : Math.abs(n) < 10 ? String(round(n, 2))
      : String(round(n, 1));
    return s.replace(/^-/, '−');
  }
  const near = (v, target, rel = 0.025, abs = 0.05) => Math.abs(v - target) <= Math.max(Math.abs(target) * rel, abs);

  function parseNum(raw) {
    const v = parseFloat(String(raw).replace(',', '.').replace(/[−–]/g, '-').replace(/[^0-9.\-eE]/g, ''));
    return isFinite(v) ? v : null;
  }

  const G = 10;   // m/s², on Earth, in this class

  // Safe low target forces (in N) so Size #18 rubber bands never snap or leave a 30 cm ruler
  const SCALE_TARGETS = {
    5:  { one: [0.5, 1.0, 1.5, 2.0, 2.5], two: [1.0, 2.0, 3.0], series: [0.5, 1.0], test1: 3.0, test3: 3.0 },
    10: { one: [0.5, 1.0, 1.5, 2.0, 2.5], two: [1.0, 2.0, 3.0], series: [0.5, 1.0], test1: 3.0, test3: 3.0 },
    20: { one: [0.5, 1.0, 1.5, 2.0, 2.5], two: [1.0, 2.0, 3.0], series: [0.5, 1.0], test1: 3.0, test3: 3.0 },
    30: { one: [0.5, 1.0, 1.5, 2.0, 2.5], two: [1.0, 2.0, 3.0], series: [0.5, 1.0], test1: 3.0, test3: 3.0 }
  };
  const targetsFor = scaleMax => SCALE_TARGETS[scaleMax] || SCALE_TARGETS[10];
  const testForceFor = (state, tier) => {
    const tg = targetsFor((state && state.setup && state.setup.scaleMax) || 10);
    return tier === 'honors' ? tg.test3 : tg.test1;
  };

  // ---------- Real physical measurement audits ----------
  function checkL0(raw) {
    const v = parseNum(raw);
    if (v === null) return { ok: false, mistake: 'blank', msg: 'Measure the unstretched rubber band on your ruler and type L_0 in cm.' };
    if (v <= 0) return { ok: false, mistake: 'l0_range', msg: 'Length must be greater than 0 cm.' };
    if (v < 0.25) return { ok: false, mistake: 'l0_meters', msg: 'That looks like meters. Read centimeters (cm) straight off your ruler (a #18 band is about 7 to 9 cm).' };
    if (v > 15) return { ok: false, mistake: 'l0_mm_or_stretched', msg: 'That is too long for an unstretched #18 band. Make sure the scale reads 0 N and you are reading cm, not mm.' };
    if (v < 5.0 || v > 12.0) return { ok: false, mistake: 'l0_range', msg: 'Check your ruler. A resting Size #18 rubber band is normally between 6 cm and 10 cm long.' };
    return { ok: true, val: round(v, 2) };
  }

  function checkStretchInputs(raw, { L0, prev }) {
    const L = parseNum(raw.L), xcm = parseNum(raw.x_cm), xm = parseNum(raw.x_m);
    if (L === null || xcm === null || xm === null) {
      return { ok: false, mistake: 'blank', msg: 'Fill in all three boxes (total length L, stretch x in cm, and stretch x in m) before recording.' };
    }
    if (L > 60) return { ok: false, mistake: 'L_mm', msg: 'That length looks like millimeters! Read centimeters (cm) off your ruler.' };
    if (L <= L0 + 0.1) return { ok: false, mistake: 'L_too_small', msg: `Total length L must be bigger than resting length L_0 (${fmt(L0)} cm).` };
    if (L > L0 + 35) return { ok: false, mistake: 'L_too_big', msg: 'That is too far for a Size #18 rubber band — check your ruler in cm.' };
    if (prev && L <= prev.L + 0.1) return { ok: false, mistake: 'L_not_increasing', msg: `Pulling harder should stretch farther than the previous trial (which was L = ${fmt(prev.L)} cm).` };

    const expXcm = L - L0;
    if (Math.abs(xcm - expXcm) > 0.25) {
      if (Math.abs(xcm - L) <= 0.35) return { ok: false, mistake: 'used_total_L', msg: `You typed total length L. Subtract resting length L_0 (${fmt(L0)} cm): x = L − L_0.` };
      if (Math.abs(xcm - (L + L0)) <= 0.4) return { ok: false, mistake: 'added_L0', msg: `Subtract L_0 instead of adding it: x = L − L_0.` };
      return { ok: false, mistake: 'x_cm_math', msg: `Check your subtraction: x = L − L_0 (using your L_0 = ${fmt(L0)} cm).` };
    }

    const expXm = xcm / 100;
    if (Math.abs(xm - expXm) > 0.003) {
      if (Math.abs(xm - xcm) <= 0.3) return { ok: false, mistake: 'forgot_cm_to_m', msg: 'That stretch is still in centimeters! Divide by 100 to convert cm → m (for example, 5 cm = 0.05 m).' };
      if (Math.abs(xm - xcm / 10) <= 0.03) return { ok: false, mistake: 'div_10_not_100', msg: 'There are 100 cm in 1 m, not 10. Divide by 100 (move the decimal 2 places left).' };
      if (Math.abs(xm - L / 100) <= 0.005) return { ok: false, mistake: 'converted_L_not_x', msg: 'That is total length L in meters. Convert your stretch x (cm) to meters instead.' };
      return { ok: false, mistake: 'x_m_math', msg: 'Check your cm → m conversion: divide x (cm) by 100.' };
    }

    return { ok: true, L: round(L, 2), x_cm: round(xcm, 2), x_m: round(xm, 3), expXm };
  }

  function checkTrial1(raw, ctx) {
    const base = checkStretchInputs(raw, ctx);
    if (!base.ok) return base;
    const { F } = ctx;
    const kt = F / base.expXm;
    if (kt < 4) return { ok: false, mistake: 'stretch_too_large', msg: `That stretch is unusually large for ${fmt(F)} N. Check that you pulled to ${fmt(F)} N on the Newtons (N) side (not grams) and read cm, not mm.` };
    if (kt > 220) return { ok: false, mistake: 'stretch_too_small', msg: `That stretch is very small for ${fmt(F)} N. Check that your scale reached ${fmt(F)} N and that you subtracted L_0.` };
    return { ok: true, row: { L: base.L, x_cm: base.x_cm, x_m: base.x_m, F: round(F, 2) } };
  }

  function checkTrial2(raw, ctx) {
    const base = checkStretchInputs(raw, ctx);
    if (!base.ok) return base;
    const { F, k1 = 20 } = ctx;
    const k2t = F / base.expXm;
    if (k2t < k1 * 1.05) {
      return { ok: false, mistake: 'x2_too_big', msg: `Two bands side-by-side should stretch LESS than 1 band would at ${fmt(F)} N. Make sure both bands are hooked evenly on the anchor and scale.` };
    }
    if (k2t > Math.max(k1 * 6.5, 250)) {
      return { ok: false, mistake: 'x2_too_small', msg: `That stretch is much too small for 2 bands at ${fmt(F)} N. Re-check your ruler and Newtons scale reading.` };
    }
    return { ok: true, row: { L: base.L, x_cm: base.x_cm, x_m: base.x_m, F: round(F, 2) } };
  }

  function checkSeriesL0(raw, L0) {
    const v = parseNum(raw);
    if (v === null) return { ok: false, mistake: 'blank', msg: 'Measure the resting length of the 2-band chain and type L_0,series in cm.' };
    if (v < L0 * 1.4) return { ok: false, mistake: 'ls0_too_short', msg: `Two #18 bands looped end-to-end should be nearly twice as long as 1 band (your L_0 = ${fmt(L0)} cm).` };
    if (v > L0 * 2.4) return { ok: false, mistake: 'ls0_too_long', msg: 'That looks too long for two #18 bands end-to-end at 0 N. Check cm vs. mm.' };
    return { ok: true, val: round(v, 2) };
  }

  function checkSeriesTrial(raw, ctx) {
    const { L0s, F, k1 = 20, prev } = ctx;
    const L = parseNum(raw.L), xm = parseNum(raw.x_m);
    if (L === null || xm === null) {
      return { ok: false, mistake: 'blank', msg: 'Fill in total length L_s (cm) and stretch x_s (m).' };
    }
    if (L > 80) return { ok: false, mistake: 'L_mm', msg: 'Read centimeters (cm), not millimeters!' };
    if (L <= L0s + 0.3) return { ok: false, mistake: 'L_too_small', msg: `Total length must be bigger than resting chain length (${fmt(L0s)} cm).` };
    if (prev && L <= prev.L + 0.3) return { ok: false, mistake: 'L_not_increasing', msg: `Pulling harder should stretch farther than the previous series trial (${fmt(prev.L)} cm).` };

    const expXcm = L - L0s, expXm = expXcm / 100;
    if (Math.abs(xm - expXm) > 0.004) {
      if (Math.abs(xm - expXcm) <= 0.4) return { ok: false, mistake: 'forgot_cm_to_m', msg: 'Convert stretch to meters: divide (L_s − L_0,series) by 100.' };
      if (Math.abs(xm - expXcm / 10) <= 0.04) return { ok: false, mistake: 'div_10_not_100', msg: 'Divide by 100 (not 10) to convert cm → m.' };
      if (Math.abs(xm - L / 100) <= 0.006) return { ok: false, mistake: 'converted_L_not_x', msg: 'Subtract the chain resting length first before converting to meters.' };
      return { ok: false, mistake: 'x_m_math', msg: `Compute x_s = (L_s − ${fmt(L0s)} cm) ÷ 100.` };
    }

    const kst = F / expXm;
    if (kst >= k1 * 0.85) {
      return { ok: false, mistake: 'xs_too_small', msg: `Two bands looped end-to-end should stretch MORE (feel softer) than 1 band at ${fmt(F)} N. Check that they are linked in a chain, not side-by-side.` };
    }
    if (kst < k1 * 0.15) return { ok: false, mistake: 'xs_too_large', msg: 'That stretch is unusually large for this force — check your ruler reading.' };
    return { ok: true, row: { L: round(L, 2), x_cm: round(expXcm, 2), x_m: round(xm, 3), F: round(F, 2) } };
  }

  // ---------- Fitting, graph bounds, plotting ----------
  function olsSlope(rows) {
    if (!rows || !rows.length) return 20;
    const num = rows.reduce((s, r) => s + r.x_m * r.F, 0);
    const den = rows.reduce((s, r) => s + r.x_m * r.x_m, 0);
    return den > 0 ? round(num / den, 2) : 20;
  }

  function linFit(rows) {
    if (!rows || rows.length < 2) return { slope: olsSlope(rows), intercept: 0 };
    const n = rows.length;
    const mx = rows.reduce((s, r) => s + r.x_m, 0) / n;
    const my = rows.reduce((s, r) => s + r.F, 0) / n;
    let num = 0, den = 0;
    for (const r of rows) {
      const dx = r.x_m - mx;
      num += dx * (r.F - my);
      den += dx * dx;
    }
    if (den <= 1e-12) return { slope: olsSlope(rows), intercept: 0 };
    const m = num / den;
    const b = my - m * mx;
    return { slope: round(m, 2), intercept: round(b, 3) };
  }

  const BOX = { x0: 96, x1: 724, y0: 436, y1: 36 };
  function graphSpec(state) {
    const t1 = (state && state.table1) || [];
    const t2 = (state && state.table2) || [];
    const ts = (state && state.series) || [];
    const all = t1.concat(t2, ts);
    const maxX = Math.max(0.12, ...all.map(r => r.x_m || 0));
    const maxF = Math.max(2.5, ...all.map(r => r.F || 0));
    const xMax = [0.15, 0.20, 0.25, 0.30, 0.35].find(m => m >= maxX * 1.15) || 0.40;
    const yMax = [3, 4, 5, 6, 8, 10, 12, 15, 20].find(m => m >= maxF * 1.15) || 20;
    const yStep = yMax <= 4 ? 1 : yMax <= 6 ? 1 : yMax <= 12 ? 2 : yMax <= 15 ? 3 : 4;
    return {
      x: { sym: 'x', label: 'stretch, x (m)', max: xMax, step: 0.05, minor: 0.01 },
      y: { sym: 'F', label: 'force, F (N)', max: yMax, step: yStep, minor: yStep / 2 },
      box: BOX
    };
  }
  const specFor = (xMax, yMax) => {
    const yStep = yMax <= 6 ? 1 : yMax <= 12 ? 2 : yMax <= 15 ? 3 : 5;
    return {
      x: { sym: 'x', label: 'stretch, x (m)', max: xMax, step: 0.05, minor: 0.01 },
      y: { sym: 'F', label: 'force, F (N)', max: yMax, step: yStep, minor: yStep / 2 },
      box: BOX
    };
  };
  const toPx = (spec, x, y) => ({
    x: spec.box.x0 + (x / spec.x.max) * (spec.box.x1 - spec.box.x0),
    y: spec.box.y0 - (y / spec.y.max) * (spec.box.y0 - spec.box.y1)
  });
  const fromPx = (spec, px, py) => ({
    x: ((px - spec.box.x0) / (spec.box.x1 - spec.box.x0)) * spec.x.max,
    y: ((spec.box.y0 - py) / (spec.box.y0 - spec.box.y1)) * spec.y.max
  });
  const PLOT_TOL = 16;
  function checkPlot(spec, click, target) {
    const t = toPx(spec, target.x, target.y);
    const dx = Math.abs(click.x - t.x), dy = Math.abs(click.y - t.y);
    if (Math.hypot(dx, dy) <= PLOT_TOL) return { ok: true };
    if (dx <= PLOT_TOL) return { ok: false, mistake: 'plot_y', msg: `You are above the right spot on the bottom axis. Now move up or down to F = ${fmt(target.y)} N.` };
    if (dy <= PLOT_TOL) return { ok: false, mistake: 'plot_x', msg: `The height is right. Now slide sideways to x = ${fmt(target.x)} m on the bottom axis.` };
    return { ok: false, mistake: 'plot_off', msg: `Find x = ${fmt(target.x)} m on the bottom axis, then go straight up to F = ${fmt(target.y)} N.` };
  }
  const farApart = (spec, p, q) => Math.abs(p.x - q.x) >= spec.x.max * 0.25;

  function readSpot(table) {
    if (!table || table.length < 3) return 0.09;
    const mid = (table[1].x_m + table[3].x_m) / 2;
    const used = table.map(r => r.x_m);
    const candidates = [0.04, 0.06, 0.07, 0.08, 0.09, 0.11, 0.12, 0.13, 0.14].filter(x =>
      x > table[0].x_m && x < table[table.length - 1].x_m && used.every(u => Math.abs(u - x) >= 0.012)
    );
    if (candidates.length) {
      return candidates.reduce((best, c) => (Math.abs(c - mid) < Math.abs(best - mid) ? c : best), candidates[0]);
    }
    return round(mid, 3);
  }

  // Realistic Size #18 rubber band force-first sample dataset (for Teacher Sample Data & tests)
  function sampleData(tier = 'cp', scaleMax = 10) {
    const L0 = 7.6, k = 20;
    const tg = targetsFor(scaleMax);
    const noise1 = [0.001, -0.002, 0.002, -0.001, 0.002];
    const table1 = tg.one.map((F, i) => {
      const xm = round(F / k + (tier === 'conceptual' ? 0 : noise1[i]), 3);
      const xcm = round(xm * 100, 1);
      return { L: round(L0 + xcm, 1), x_cm: xcm, x_m: xm, F };
    });
    const table2 = tg.two.map((F, i) => {
      const xm = round(F / (2 * k) + (tier === 'conceptual' ? 0 : (i === 1 ? 0.001 : -0.001)), 3);
      const xcm = round(xm * 100, 1);
      return { L: round(L0 + xcm, 1), x_cm: xcm, x_m: xm, F };
    });
    const L0s = 14.8;
    const series = tier === 'honors' ? tg.series.map((F, i) => {
      const xm = round(F / (0.5 * k) + (i === 0 ? 0.002 : -0.002), 3);
      const xcm = round(xm * 100, 1);
      return { L: round(L0s + xcm, 1), x_cm: xcm, x_m: xm, F };
    }) : [];
    return { L0, scaleMax, table1, table2, L0s, series, test3: tg.test3 };
  }

  // ---------- Desmos work verification & stacked math grading ----------
  function workProblem(work, needs = {}) {
    if (!work.fns.length && work.nums.length <= 1 && !/\\pi/.test(work.latex || '')) {
      return 'Type the whole calculation into the calculator, not just the answer.';
    }
    if (needs.fn && !work.fns.includes(needs.fn)) {
      return `Your calculation needs to use the ${needs.label || needs.fn} button.`;
    }
    const has = n => work.nums.some(w => Math.abs(w - Math.abs(n)) <= Math.max(Math.abs(n) * 0.015, 0.0051));
    const routes = needs.routes || [];
    if (routes.length && !routes.some(r => r.every(has))) {
      return `Your calculation needs to use ${needs.from || 'the numbers from this problem'}. Look for ${routes[0].map(n => fmt(Math.abs(n))).join(' and ')}.`;
    }
    return null;
  }

  function stack(calc) {
    const [sym, ...steps] = calc.split(' = ');
    if (!steps.length) return `<span class="formula">${calc}</span>`;
    return `<span class="calc-stack">${steps.map(s => `<span class="calc-sym">${sym}</span><span>=</span><span>${s}</span>`).join('')}</span>`;
  }

  function grade(q, raw) {
    const v = parseNum(raw);
    const worked = q.right ? `<br><span class="worked">The right way: ${stack(q.right)}</span>` : '';
    if (v === null) return { ok: false, retry: true, mistake: 'blank', msg: q.calc && window.Desmos ? 'Use the calculator, then press "Use calculator answer".' : 'Type your answer in the box.' };
    if (near(v, q.target, q.rel === undefined ? 0.025 : q.rel, q.abs === undefined ? 0.05 : q.abs)) {
      return { ok: true, msg: q.right ? stack(q.right) : '' };
    }
    const hit = q.mistake ? q.mistake(v) : null;
    if (q.own || (hit && hit[2])) {
      return { ok: false, retry: true, mistake: hit ? hit[0] : 'other', msg: hit ? hit[1] : 'Not quite. Check the numbers you used.' };
    }
    return { ok: false, mistake: hit ? hit[0] : 'other', msg: (hit ? hit[1] : 'Not quite.') + worked };
  }

  window.HLcore = {
    pick, shuffle, round, fmt, near, parseNum, G, SCALE_TARGETS, targetsFor, testForceFor,
    checkL0, checkTrial1, checkTrial2, checkSeriesL0, checkSeriesTrial,
    olsSlope, linFit, BOX, graphSpec, specFor, toPx, fromPx, PLOT_TOL, checkPlot, farApart,
    readSpot, sampleData, workProblem, stack, grade
  };
})();
