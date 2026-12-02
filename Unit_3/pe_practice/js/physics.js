// Potential Energy Practice — Physics, low-reading scenario/graph generators, Desmos checking, diagnostics, Mastery Check.
// Uses g = 10 m/s² on Earth (Moon 1.6, Mars 3.7 for Honors off-world). Prompts stay short; numbers live on picture/graph.
(function (root) {
  'use strict';

  const gEarth = 10;
  const WORLDS = [
    { name: 'Moon', g: 1.6, icon: '🌕' },
    { name: 'Mars', g: 3.7, icon: '🔴' }
  ];

  const pick = a => a[Math.floor(Math.random() * a.length)];
  const near = (v, target, rel = 0.025, abs = 0.05) => Math.abs(v - target) <= Math.max(Math.abs(target) * rel, abs);

  function fmt(v, d = null) {
    if (v === null || v === undefined || !isFinite(Number(v))) return '';
    const n = Number(v);
    if (d !== null) {
      const s = n.toFixed(d);
      return /^-0\.?0*$/.test(s) ? s.slice(1) : s;
    }
    const r = Math.round(n * 1000) / 1000;
    return String(Object.is(r, -0) ? 0 : r);
  }

  function parseNum(raw) {
    if (raw === null || raw === undefined || typeof raw === 'boolean') return null;
    const s = String(raw).trim();
    if (!s) return null;
    const v = parseFloat(s.replace(',', '.').replace(/[−–]/g, '-').replace(/[^0-9.\-eE]/g, ''));
    return isFinite(v) ? v : null;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function stack(lines) {
    return `<div class="calc-stack">${lines.map(line => {
      const [sym, rest] = line.split(' = ');
      return `<span class="calc-sym">${sym}</span><span>=</span><span>${rest}</span>`;
    }).join('')}</div>`;
  }

  // ---------- Desmos Work Verification ----------
  function hasNum(nums, n) {
    return nums.some(w => Math.abs(w - Math.abs(n)) < 1e-5);
  }

  function workProblem(work, needs = {}) {
    if (!work || work.empty) return 'Type your calculation into the calculator first.';
    if (work.unreadable) return 'Finish typing the calculation in the calculator.';
    if (!work.fns.length && work.nums.length <= 1) {
      return 'Type the whole calculation into the calculator, not just the answer.';
    }
    if (needs.sqrt) {
      const hasSqrt = (work.fns && work.fns.includes('sqrt')) || /\^\{?(?:0\.5|1\/2)\}?/.test(work.latex || '');
      if (!hasSqrt) return 'Use the √ button in the calculator for the square root.';
    }
    if (needs.half) {
      const hasHalf = hasNum(work.nums, 0.5) || (hasNum(work.nums, 1) && hasNum(work.nums, 2));
      if (!hasHalf) return 'Include 0.5 (or 1 ÷ 2) from PE_s = 0.5 × k × x².';
    }
    if (needs.twice) {
      const hasTwo = hasNum(work.nums, 2) || hasNum(work.nums, 0.5);
      if (!hasTwo) return 'Remember the factor of 2 from PE_s = 0.5 × k × x².';
    }
    if (needs.sq !== undefined) {
      const n = Number(needs.sq);
      const count = work.nums.filter(w => Math.abs(w - Math.abs(n)) < 1e-5).length;
      const squaredVal = Math.round(n * n * 1e6) / 1e6;
      const hasPow2 = /\^\{?2\}?/.test(work.latex || '') && hasNum(work.nums, n);
      if (count < 2 && !hasPow2 && !hasNum(work.nums, squaredVal)) {
        return `Don't forget to square ${fmt(n)} (${fmt(n)}² = ${fmt(n)} × ${fmt(n)}).`;
      }
    }
    const missing = (needs.nums || []).filter(n => !hasNum(work.nums, n));
    if (missing.length) {
      return `Use the numbers from the picture/graph. Missing: ${missing.map(x => fmt(x)).join(' and ')}.`;
    }
    return null;
  }

  // ---------- Randomized Scenario Generators (numbers live on scene/graph) ----------
  const GEN = {
    e_bar_g() {
      const h1 = pick([2, 3, 4]);
      const m = pick([2, 3, 4, 5]);
      const e1 = m * gEarth * h1;
      const yStep = e1 >= 120 ? (e1 % 40 === 0 ? 40 : 30) : (e1 % 20 === 0 ? 20 : 30);
      return { gen: 'e_bar_g', kind: 'grav', m, h1, h2: h1 * 2, e1, e2: e1 * 2, yMax: e1 * 3, yStep };
    },
    e_bar_s() {
      const cases = [
        { k: 100, x1: 0.2, x2: 0.4, e1: 2, e2: 8, yMax: 10, yStep: 2 },
        { k: 200, x1: 0.2, x2: 0.4, e1: 4, e2: 16, yMax: 20, yStep: 4 },
        { k: 150, x1: 0.2, x2: 0.4, e1: 3, e2: 12, yMax: 15, yStep: 3 },
        { k: 250, x1: 0.2, x2: 0.4, e1: 5, e2: 20, yMax: 25, yStep: 5 }
      ];
      return { gen: 'e_bar_s', kind: 'elastic', ...pick(cases) };
    },
    g_eq_basic_c() {
      const m = pick([3, 4, 5, 6, 7, 8]);
      const h = pick([2, 3, 4, 5, 6]);
      return { gen: 'g_eq_basic_c', scene: 'crane', m, h, g: gEarth, fg: m * gEarth, pe: m * gEarth * h };
    },
    g_eq_basic() {
      const m = pick([4, 5, 6, 8, 9, 12, 15]);
      const h = pick([2.5, 3, 3.5, 4, 4.5, 6, 7]);
      return { gen: 'g_eq_basic', scene: 'crane', m, h, g: gEarth, pe: Math.round(m * gEarth * h) };
    },
    g_eq_offworld() {
      const w = pick(WORLDS);
      const m = pick([10, 15, 20, 25, 30]);
      const h = pick([2, 3, 4, 5, 6]);
      return { gen: 'g_eq_offworld', scene: 'lander', world: w.name, icon: w.icon, m, h, g: w.g, pe: Math.round(m * w.g * h * 10) / 10 };
    },
    g_line_read() {
      const m = pick([2, 3, 4, 5]);
      const hMax = 5;
      const targetH = pick([3, 4, 5]);
      const slope = m * gEarth;
      return { gen: 'g_line_read', m, g: gEarth, slope, hMax, targetH, targetPE: slope * targetH };
    },
    g_line_slope() {
      const m = pick([2, 3, 4, 5, 6, 8]);
      const hMax = 5;
      const slope = m * gEarth;
      return { gen: 'g_line_slope', m, g: gEarth, slope, hMax };
    },
    g_line_planet() {
      const pairs = [
        { world: 'Moon', icon: '🌕', g: 1.6, m: 10, slope: 16, yMax: 80, yStep: 16 },
        { world: 'Mars', icon: '🔴', g: 3.7, m: 10, slope: 37, yMax: 185, yStep: 37 },
        { world: 'Jupiter', icon: '🪐', g: 24.8, m: 5, slope: 124, yMax: 620, yStep: 124 }
      ];
      return { gen: 'g_line_planet', hMax: 5, ...pick(pairs) };
    },
    g_bar_compare() {
      const pool = shuffle([
        { id: 'A', m: 2, h: 4, pe: 80 },
        { id: 'B', m: 4, h: 3, pe: 120 },
        { id: 'C', m: 6, h: 4, pe: 240 },
        { id: 'D', m: 3, h: 2, pe: 60 },
        { id: 'E', m: 5, h: 3, pe: 150 }
      ]).slice(0, 4);
      const cols = pool.map((c, idx) => ({ ...c, label: ['A', 'B', 'C', 'D'][idx] }));
      const maxCol = cols.reduce((best, c) => (c.pe > best.pe ? c : best), cols[0]);
      return { gen: 'g_bar_compare', cols, answer: maxCol.label, targetPE: maxCol.pe };
    },
    g_scatter_plot() {
      const h = pick([2, 3, 4, 5]);
      const knownM = [2, 4, 6, 8];
      const m5 = 10;
      const pe5 = m5 * gEarth * h;
      return {
        gen: 'g_scatter_plot',
        h, g: gEarth, m5, pe5,
        mMax: 12, mStep: 2,
        yMax: 12 * gEarth * h,
        yStep: 2 * gEarth * h,
        pts: knownM.map(m => ({ m, pe: m * gEarth * h }))
      };
    },
    g_eq_change_c() {
      const m = pick([40, 50, 60, 80]);
      const h1 = pick([2, 3, 4]);
      const dh = pick([4, 5, 6, 7]);
      const h2 = h1 + dh;
      return { gen: 'g_eq_change_c', scene: 'elevator', m, h1, h2, dh, g: gEarth, dpe: m * gEarth * dh };
    },
    g_eq_find_h() {
      const m = pick([4, 5, 6, 8, 10]);
      const h = pick([3, 4, 5, 6, 7, 8]);
      return { gen: 'g_eq_find_h', scene: 'coaster', m, h, g: gEarth, pe: m * gEarth * h };
    },
    g_eq_find_m() {
      const m = pick([3, 4, 5, 6, 8, 12]);
      const h = pick([2, 3, 4, 5, 6]);
      return { gen: 'g_eq_find_m', scene: 'crane', m, h, g: gEarth, pe: m * gEarth * h };
    },
    g_eq_datum_h() {
      const m = pick([50, 60, 70]);
      const h1 = pick([-2, -3, -4]);
      const h2 = pick([3, 4, 5, 6]);
      const dh = h2 - h1;
      return { gen: 'g_eq_datum_h', scene: 'diver', m, h1, h2, dh, g: gEarth, dpe: m * gEarth * dh };
    },

    // Elastic Practice
    s_curve_read() {
      const cases = [
        { k: 100, targetX: 0.4, targetPE: 8, yMax: 12.5, yStep: 2.5 },
        { k: 200, targetX: 0.3, targetPE: 9, yMax: 25, yStep: 5 },
        { k: 200, targetX: 0.4, targetPE: 16, yMax: 25, yStep: 5 },
        { k: 400, targetX: 0.3, targetPE: 18, yMax: 50, yStep: 10 }
      ];
      return { gen: 's_curve_read', xMax: 0.5, xStep: 0.1, ...pick(cases) };
    },
    s_curve_compare() {
      const cases = [
        { kA: 100, kB: 400, targetX: 0.3, peA: 4.5, peB: 18, yMax: 32, yStep: 8 },
        { kA: 200, kB: 500, targetX: 0.4, peA: 16, peB: 40, yMax: 45, yStep: 5 },
        { kA: 100, kB: 300, targetX: 0.4, peA: 8, peB: 24, yMax: 36, yStep: 6 }
      ];
      const swap = Math.random() < 0.5;
      const c = pick(cases);
      return {
        gen: 's_curve_compare', xMax: 0.4, xStep: 0.1,
        kA: swap ? c.kB : c.kA,
        kB: swap ? c.kA : c.kB,
        targetX: c.targetX,
        peA: swap ? c.peB : c.peA,
        peB: swap ? c.peA : c.peB,
        stiffCurve: swap ? 'A' : 'B',
        stiffPE: c.peB,
        yMax: c.yMax, yStep: c.yStep
      };
    },
    s_eq_basic_c() {
      const k = pick([100, 200, 300, 400]);
      const x = pick([0.2, 0.3, 0.4, 0.5]);
      return { gen: 's_eq_basic_c', scene: 'slingshot_m', k, x, x2: Math.round(x * x * 1000) / 1000, pe: Math.round(0.5 * k * x * x * 100) / 100 };
    },
    s_bar_scale() {
      const cases = [
        { mult: 2, x1: 0.1, x2: 0.2, e1: 3, e2: 12, yMax: 15, yStep: 3 },
        { mult: 2, x1: 0.1, x2: 0.2, e1: 5, e2: 20, yMax: 25, yStep: 5 },
        { mult: 3, x1: 0.1, x2: 0.3, e1: 2, e2: 18, yMax: 20, yStep: 2 },
        { mult: 3, x1: 0.1, x2: 0.3, e1: 3, e2: 27, yMax: 30, yStep: 3 }
      ];
      return { gen: 's_bar_scale', kind: 'elastic', ...pick(cases) };
    },
    s_cm_eq_c() {
      const k = pick([100, 200, 400]);
      const xCm = pick([20, 30, 40, 50]);
      const x = xCm / 100;
      return { gen: 's_cm_eq_c', scene: 'slingshot_cm', k, xCm, x, pe: Math.round(0.5 * k * x * x * 100) / 100 };
    },
    s_eq_basic() {
      const k = pick([80, 120, 160, 200, 250]);
      const x = pick([0.2, 0.3, 0.4, 0.5]);
      return { gen: 's_eq_basic', scene: 'slingshot_m', k, x, pe: Math.round(0.5 * k * x * x * 100) / 100 };
    },
    s_cm_eq() {
      const k = pick([80, 120, 160, 200, 300]);
      const xCm = pick([15, 25, 30, 35, 40, 45]);
      const x = xCm / 100;
      return { gen: 's_cm_eq', scene: 'bungee_cm', k, xCm, x, pe: Math.round(0.5 * k * x * x * 100) / 100 };
    },
    s_fx_area() {
      const k = pick([20, 30, 40, 50]);
      const targetX = pick([0.3, 0.4, 0.5]);
      const fAtTarget = Math.round(k * targetX * 10) / 10;
      return {
        gen: 's_fx_area', k, targetX, fAtTarget,
        pe: Math.round(0.5 * targetX * fAtTarget * 100) / 100,
        xMax: 0.5, xStep: 0.1,
        fMax: k * 0.5, fStep: k * 0.1
      };
    },
    s_eq_find_k() {
      const k = pick([80, 100, 150, 200, 240]);
      const x = pick([0.2, 0.4, 0.5]);
      return { gen: 's_eq_find_k', scene: 'slingshot_m', k, x, pe: Math.round(0.5 * k * x * x * 100) / 100 };
    },
    s_eq_find_x_h() {
      const k = pick([50, 80, 100, 200]);
      const x = pick([0.2, 0.3, 0.4, 0.5, 0.6]);
      return { gen: 's_eq_find_x_h', scene: 'slingshot_solve_x', k, x, pe: Math.round(0.5 * k * x * x * 100) / 100 };
    },

    // Mix & Graphs
    m_bar_both() {
      const snaps = [
        { id: 'A', title: 'High in the air', hint: 'Top height: big PE_g, zero stretch PE_s = 0', gVal: 80, sVal: 0 },
        { id: 'B', title: 'Falling halfway down', hint: 'Mid height: half PE_g, spring not touching yet', gVal: 40, sVal: 0 },
        { id: 'C', title: 'Spring squished at bottom', hint: 'Bottom height = 0 (PE_g = 0), max spring PE_s', gVal: 0, sVal: 80 },
        { id: 'D', title: 'Spring halfway bouncing', hint: 'Low height + medium squeeze: small PE_g and medium PE_s', gVal: 20, sVal: 40 }
      ];
      const order = shuffle(snaps).map((s, idx) => ({ ...s, label: ['A', 'B', 'C', 'D'][idx] }));
      const target = pick(order);
      return { gen: 'm_bar_both', cols: order, targetId: target.id, targetTitle: target.title, answer: target.label };
    },
    m_scatter_stiff() {
      const pool = shuffle([
        { k: 10, x: 0.4, f: 4 },
        { k: 20, x: 0.5, f: 10 },
        { k: 40, x: 0.3, f: 12 },
        { k: 60, x: 0.3, f: 18 }
      ]);
      const dots = pool.map((d, idx) => ({ ...d, label: ['A', 'B', 'C', 'D'][idx] }));
      const stiff = dots.reduce((b, d) => (d.k > b.k ? d : b), dots[0]);
      return { gen: 'm_scatter_stiff', dots, answer: stiff.label, maxK: stiff.k, xMax: 0.6, xStep: 0.1, fMax: 20, fStep: 4 };
    },
    m_scatter_k() {
      const pool = shuffle([
        { k: 100, x: 0.4, pe: 8 },
        { k: 200, x: 0.3, pe: 9 },
        { k: 250, x: 0.4, pe: 20 },
        { k: 400, x: 0.3, pe: 18 }
      ]);
      const dots = pool.map((d, idx) => ({ ...d, label: ['A', 'B', 'C', 'D'][idx] }));
      const stiff = dots.reduce((b, d) => (d.k > b.k ? d : b), dots[0]);
      return { gen: 'm_scatter_k', dots, answer: stiff.label, targetX: stiff.x, targetPE: stiff.pe, k: stiff.k, xMax: 0.5, xStep: 0.1, yMax: 24, yStep: 4 };
    },
    m_linearize_h() {
      const k = pick([100, 150, 200, 300]);
      const slope = k / 2;
      const x2Vals = [0, 0.04, 0.09, 0.16, 0.25];
      return {
        gen: 'm_linearize_h', k, slope, x2Vals,
        pts: x2Vals.map(x2 => ({ x2, pe: Math.round(slope * x2 * 100) / 100 })),
        x2Max: 0.25, yMax: Math.round(slope * 0.25), yStep: Math.round(slope * 0.05 * 100) / 100
      };
    },
    m_shape_pick() {
      const askElastic = Math.random() < 0.5;
      return {
        gen: 'm_shape_pick',
        askElastic,
        targetId: askElastic ? 'curve' : 'line',
        title: askElastic ? 'Stretching a rubber band: PE_s vs stretch x' : 'Lifting a crate higher: PE_g vs height h',
        cards: shuffle([
          { id: 'line', kind: 'line', caption: 'Straight line up' },
          { id: 'curve', kind: 'curve', caption: 'Curves upward' },
          { id: 'flat', kind: 'flat', caption: 'Flat line' }
        ])
      };
    },
    m_curve_plot() {
      const cfg = pick([
        { k: 100, yMax: 16, yStep: 4 },
        { k: 200, yMax: 32, yStep: 4 },
        { k: 250, yMax: 35, yStep: 5 },
        { k: 300, yMax: 36, yStep: 6 }
      ]);
      const knownX = [0.1, 0.2, 0.3];
      const targetX = 0.4;
      const targetPE = Math.round(0.5 * cfg.k * targetX * targetX * 10) / 10;
      return {
        gen: 'm_curve_plot', k: cfg.k, targetX, targetPE,
        xMax: 0.5, xStep: 0.1,
        yMax: cfg.yMax, yStep: cfg.yStep,
        pts: knownX.map(x => ({ x, pe: Math.round(0.5 * cfg.k * x * x * 100) / 100 }))
      };
    },
    m_transfer_bar() {
      const e = pick([8, 12, 16, 20]);
      return { gen: 'm_transfer_bar', kind: 'transfer', e, yMax: e + 8, yStep: e / 4 };
    },
    m_transfer_eq() {
      const pairs = [
        { k: 160, x: 0.5, pe: 20, m: 2, h: 1 },
        { k: 200, x: 0.4, pe: 16, m: 0.8, h: 2 },
        { k: 150, x: 0.4, pe: 12, m: 1.5, h: 0.8 },
        { k: 250, x: 0.4, pe: 20, m: 1, h: 2 }
      ];
      return { gen: 'm_transfer_eq', scene: 'popup', g: gEarth, ...pick(pairs) };
    },
    m_transfer_h() {
      const cases = [
        { m: 0.2, h: 4, pe: 8, k: 100, x: 0.4 },
        { m: 0.5, h: 3.6, pe: 18, k: 400, x: 0.3 },
        { m: 0.4, h: 4, pe: 16, k: 200, x: 0.4 },
        { m: 0.5, h: 2.5, pe: 12.5, k: 100, x: 0.5 }
      ];
      return { gen: 'm_transfer_h', scene: 'popup_h', g: gEarth, ...pick(cases) };
    },

    // Fresh Mastery Check Generators
    q_grav_eq(tier) {
      if (tier === 'honors') {
        const w = pick(WORLDS);
        const m = pick([12, 16, 20, 25]);
        const h = pick([3, 4, 5, 6]);
        return { gen: 'q_grav_eq', scene: 'lander', world: w.name, icon: w.icon, m, h, g: w.g, pe: Math.round(m * w.g * h * 10) / 10 };
      }
      const m = pick([6, 8, 9, 12, 14]);
      const h = pick([3, 4, 5, 6]);
      return { gen: 'q_grav_eq', scene: 'zipline', m, h, g: gEarth, pe: m * gEarth * h };
    },
    q_grav_graph(tier) {
      if (tier === 'conceptual') {
        const m = pick([3, 4, 6]);
        const slope = m * gEarth;
        return { gen: 'q_grav_graph', mode: 'read', m, g: gEarth, slope, hMax: 5, targetH: 4, targetPE: slope * 4 };
      }
      const m = pick([3, 5, 7, 9]);
      const slope = m * gEarth;
      return { gen: 'q_grav_graph', mode: 'slope', m, g: gEarth, slope, hMax: 5 };
    },
    q_elas_eq(tier) {
      if (tier === 'honors') {
        const k = pick([80, 125, 200, 400]);
        const x = pick([0.2, 0.3, 0.4, 0.5]);
        return { gen: 'q_elas_eq', solveX: true, scene: 'bungee_solve_x', k, x, pe: Math.round(0.5 * k * x * x * 100) / 100 };
      }
      const k = pick([100, 150, 200, 300]);
      const xCm = pick([20, 30, 40, 50]);
      const x = xCm / 100;
      return { gen: 'q_elas_eq', solveX: false, scene: 'trampoline_cm', k, xCm, x, pe: Math.round(0.5 * k * x * x * 100) / 100 };
    },
    q_elas_graph(tier) {
      if (tier === 'conceptual') {
        const e1 = pick([4, 6, 8]);
        return { gen: 'q_elas_graph', mode: 'bar_drag', kind: 'elastic', x1: 0.1, x2: 0.2, e1, e2: e1 * 4, yMax: e1 * 5, yStep: e1 };
      }
      if (tier === 'honors') {
        const k = pick([120, 160, 240]);
        const slope = k / 2;
        const x2Vals = [0, 0.04, 0.09, 0.16, 0.25];
        return {
          gen: 'q_elas_graph', mode: 'linear', k, slope, x2Vals,
          pts: x2Vals.map(x2 => ({ x2, pe: Math.round(slope * x2 * 100) / 100 })),
          x2Max: 0.25, yMax: Math.round(slope * 0.25), yStep: Math.round(slope * 0.05 * 100) / 100
        };
      }
      const k = pick([20, 40, 60]);
      const targetX = pick([0.3, 0.4]);
      const fAtTarget = Math.round(k * targetX * 10) / 10;
      return {
        gen: 'q_elas_graph', mode: 'fx_area', k, targetX, fAtTarget,
        pe: Math.round(0.5 * targetX * fAtTarget * 100) / 100,
        xMax: 0.5, xStep: 0.1, fMax: k * 0.5, fStep: k * 0.1
      };
    },
    q_callback(tier) {
      // Day 7 Hooke's Law callback: Force vs Stretch graph
      const k1 = pick([20, 25, 30]);
      const k2 = k1 * 2;
      const targetX = pick([0.2, 0.3, 0.4]);
      if (tier === 'conceptual') {
        return { gen: 'q_callback', mode: 'pick_stiff', k1, k2, x: targetX, f1: Math.round(k1 * targetX * 10) / 10, f2: Math.round(k2 * targetX * 10) / 10, xMax: 0.5, xStep: 0.1, fMax: k2 * 0.5, fStep: k1 * 0.2 };
      }
      return { gen: 'q_callback', mode: 'calc_f', scene: 'day7_band', k: k2, xCm: Math.round(targetX * 100), x: targetX, f: Math.round(k2 * targetX * 10) / 10 };
    }
  };

  // ---------- Step Definitions for Numeric/Desmos Problem Pages ----------
  function stepsOf(sc, tier = 'cp') {
    const g = sc.g || gEarth;
    switch (sc.gen) {
      case 'g_eq_basic_c':
        return [
          {
            id: 'fg', sym: 'F_g', unit: 'N', ans: sc.fg, calc: true,
            ask: 'First find weight force F_g.',
            formula: 'F_g = m × g',
            needs: { nums: [sc.m, 10] },
            right: `F_g = ${fmt(sc.m)} kg × 10 m/s² = ${fmt(sc.fg)} N`,
            hints: ['Multiply mass (kg) by g = 10 m/s².'],
            explain: (v) => near(v, sc.m + 10) ? 'Multiply instead of adding.' : `Multiply ${fmt(sc.m)} × 10.`
          },
          {
            id: 'pe', sym: 'PE_g', unit: 'J', ans: sc.pe, calc: true,
            ask: 'Now find gravitational energy PE_g.',
            formula: 'PE_g = F_g × h',
            needs: { nums: [sc.fg, sc.h] },
            right: `PE_g = ${fmt(sc.fg)} N × ${fmt(sc.h)} m = ${fmt(sc.pe)} J`,
            hints: ['Multiply your weight F_g by height h.'],
            explain: (v) => near(v, sc.fg / sc.h) ? 'Multiply F_g × h, do not divide.' : `Multiply ${fmt(sc.fg)} × ${fmt(sc.h)}.`
          }
        ];
      case 'g_eq_basic':
        return [{
          id: 'pe', sym: 'PE_g', unit: 'J', ans: sc.pe, calc: true,
          ask: 'Find gravitational energy PE_g.',
          formula: 'PE_g = m × g × h',
          needs: { nums: [sc.m, 10, sc.h] },
          right: `PE_g = ${fmt(sc.m)} kg × 10 m/s² × ${fmt(sc.h)} m = ${fmt(sc.pe)} J`,
          hints: ['Multiply mass × 10 m/s² × height h.'],
          explain: (v) => near(v, sc.m * sc.h) ? 'Remember to multiply by g = 10 m/s².' : `Multiply ${fmt(sc.m)} × 10 × ${fmt(sc.h)}.`
        }];
      case 'g_eq_offworld':
        return [{
          id: 'pe', sym: 'PE_g', unit: 'J', ans: sc.pe, calc: true,
          ask: `Find PE_g on ${sc.world}.`,
          formula: 'PE_g = m × g × h',
          needs: { nums: [sc.m, sc.g, sc.h] },
          right: `PE_g = ${fmt(sc.m)} kg × ${fmt(sc.g)} m/s² × ${fmt(sc.h)} m = ${fmt(sc.pe)} J`,
          hints: [`Use ${sc.world}'s gravity g = ${fmt(sc.g)} m/s², not 10.`],
          explain: (v) => near(v, sc.m * 10 * sc.h) ? `This is ${sc.world} (g = ${fmt(sc.g)} m/s²), not Earth.` : `Multiply ${fmt(sc.m)} × ${fmt(sc.g)} × ${fmt(sc.h)}.`
        }];
      case 'g_eq_change_c':
        return [
          {
            id: 'dh', sym: 'Δh', unit: 'm', ans: sc.dh, calc: true,
            ask: 'First find how far height changed (Δh).',
            formula: 'Δh = h_f − h_i',
            needs: { nums: [sc.h2, sc.h1] },
            right: `Δh = ${fmt(sc.h2)} m − ${fmt(sc.h1)} m = ${fmt(sc.dh)} m`,
            hints: [`Subtract start height from end height: ${fmt(sc.h2)} − ${fmt(sc.h1)}.`],
            explain: (v) => near(v, sc.h2 + sc.h1) ? 'Subtract the two heights, do not add.' : `Δh = ${fmt(sc.h2)} − ${fmt(sc.h1)}.`
          },
          {
            id: 'dpe', sym: 'ΔPE_g', unit: 'J', ans: sc.dpe, calc: true,
            ask: 'Find the change in energy ΔPE_g.',
            formula: 'ΔPE_g = m × g × Δh',
            needs: { nums: [sc.m, 10, sc.dh] },
            right: `ΔPE_g = ${fmt(sc.m)} kg × 10 m/s² × ${fmt(sc.dh)} m = ${fmt(sc.dpe)} J`,
            hints: ['Use Δh (not end height alone): m × 10 × Δh.'],
            explain: (v) => near(v, sc.m * 10 * sc.h2) ? 'Use change in height Δh, not final height.' : `Multiply ${fmt(sc.m)} × 10 × ${fmt(sc.dh)}.`
          }
        ];
      case 'g_eq_find_h':
        return [{
          id: 'h', sym: 'h', unit: 'm', ans: sc.h, calc: true,
          ask: 'Find the coaster hill height h.',
          formula: 'h = PE_g ÷ (m × g)',
          needs: { nums: [sc.pe, sc.m, 10] },
          right: `h = ${fmt(sc.pe)} J ÷ (${fmt(sc.m)} kg × 10 m/s²) = ${fmt(sc.h)} m`,
          hints: [`Divide PE_g by weight (${fmt(sc.m * 10)} N): ${fmt(sc.pe)} ÷ (${fmt(sc.m)} × 10).`],
          explain: (v) => near(v, sc.pe * sc.m * 10) ? 'Divide PE_g by (m × g), do not multiply.' : near(v, sc.pe / sc.m) ? 'Remember to include g = 10 m/s² in the denominator.' : `Calculate ${fmt(sc.pe)} ÷ (${fmt(sc.m)} × 10).`
        }];
      case 'g_eq_find_m':
        return [{
          id: 'm', sym: 'm', unit: 'kg', ans: sc.m, calc: true,
          ask: 'Find the crate mass m.',
          formula: 'm = PE_g ÷ (g × h)',
          needs: { nums: [sc.pe, 10, sc.h] },
          right: `m = ${fmt(sc.pe)} J ÷ (10 m/s² × ${fmt(sc.h)} m) = ${fmt(sc.m)} kg`,
          hints: [`Divide PE_g by (10 × ${fmt(sc.h)}).`],
          explain: (v) => near(v, sc.pe / sc.h) ? 'You divided by h only; also divide by g = 10.' : `Calculate ${fmt(sc.pe)} ÷ (10 × ${fmt(sc.h)}).`
        }];
      case 'g_eq_datum_h':
        return [
          {
            id: 'dh', sym: 'Δh', unit: 'm', ans: sc.dh, calc: true,
            ask: 'Find total climb Δh from underwater to deck.',
            formula: 'Δh = h_f − h_i',
            needs: { nums: [sc.h2, sc.h1] },
            right: `Δh = ${fmt(sc.h2)} m − (${fmt(sc.h1)} m) = ${fmt(sc.dh)} m`,
            hints: [`Minus a negative adds: ${fmt(sc.h2)} − (${fmt(sc.h1)}) = ${fmt(sc.h2)} + ${fmt(-sc.h1)}.`],
            explain: (v) => near(v, sc.h2 + sc.h1) ? 'Moving from below 0 to above 0 travels a bigger distance: subtract (−).' : `Δh = ${fmt(sc.h2)} − (${fmt(sc.h1)}).`
          },
          {
            id: 'dpe', sym: 'ΔPE_g', unit: 'J', ans: sc.dpe, calc: true,
            ask: 'Find energy gained ΔPE_g.',
            formula: 'ΔPE_g = m × g × Δh',
            needs: { nums: [sc.m, 10, sc.dh] },
            right: `ΔPE_g = ${fmt(sc.m)} kg × 10 m/s² × ${fmt(sc.dh)} m = ${fmt(sc.dpe)} J`,
            hints: ['Multiply m × 10 × Δh.'],
            explain: () => `Multiply ${fmt(sc.m)} × 10 × ${fmt(sc.dh)}.`
          }
        ];
      case 's_eq_basic_c':
        return [
          {
            id: 'x2', sym: 'x²', unit: 'm²', ans: sc.x2, calc: true,
            ask: 'Step 1: Square the stretch x.',
            formula: 'x² = x × x',
            needs: { sq: sc.x },
            right: `x² = ${fmt(sc.x)} m × ${fmt(sc.x)} m = ${fmt(sc.x2)} m²`,
            hints: [`Multiply ${fmt(sc.x)} × ${fmt(sc.x)} (NOT × 2).`],
            explain: (v) => near(v, sc.x * 2) ? 'Squaring means multiply by itself (x × x), not × 2.' : `Compute ${fmt(sc.x)} × ${fmt(sc.x)}.`
          },
          {
            id: 'pe', sym: 'PE_s', unit: 'J', ans: sc.pe, calc: true,
            ask: 'Step 2: Find elastic potential energy PE_s.',
            formula: 'PE_s = 0.5 × k × x²',
            needs: { half: true, nums: [sc.k, sc.x2] },
            right: `PE_s = 0.5 × ${fmt(sc.k)} N/m × ${fmt(sc.x2)} m² = ${fmt(sc.pe)} J`,
            hints: [`In calculator: 0.5 × ${fmt(sc.k)} × ${fmt(sc.x2)}.`],
            explain: () => `Multiply 0.5 × ${fmt(sc.k)} × ${fmt(sc.x2)}.`
          }
        ];
      case 's_cm_eq_c':
      case 's_cm_eq':
        return [
          {
            id: 'xm', sym: 'x', unit: 'm', ans: sc.x, calc: true, convCm: true,
            ask: 'Step 1: Convert stretch from cm to meters.',
            formula: 'x (m) = x (cm) ÷ 100',
            needs: { nums: [sc.xCm, 100] },
            right: `x = ${fmt(sc.xCm)} cm ÷ 100 = ${fmt(sc.x)} m`,
            hints: [`100 cm = 1 m → divide ${fmt(sc.xCm)} by 100.`],
            explain: (v) => near(v, sc.xCm) ? 'Convert cm to m first by dividing by 100.' : near(v, sc.xCm / 10) ? 'Divide by 100 (two decimal places), not 10.' : `Divide ${fmt(sc.xCm)} ÷ 100.`
          },
          {
            id: 'pe', sym: 'PE_s', unit: 'J', ans: sc.pe, calc: true,
            ask: 'Step 2: Find elastic energy PE_s.',
            formula: 'PE_s = 0.5 × k × x²',
            needs: { half: true, nums: [sc.k], sq: sc.x },
            right: `PE_s = 0.5 × ${fmt(sc.k)} N/m × (${fmt(sc.x)} m)² = ${fmt(sc.pe)} J`,
            hints: [`Use x in meters (${fmt(sc.x)} m) and square it: 0.5 × ${fmt(sc.k)} × ${fmt(sc.x)}².`],
            explain: (v) => near(v, 0.5 * sc.k * sc.x) ? 'Remember to square x (x²).' : near(v, sc.k * sc.x * sc.x) ? 'Remember the 0.5 in PE_s = 0.5 × k × x².' : `Compute 0.5 × ${fmt(sc.k)} × (${fmt(sc.x)})².`
          }
        ];
      case 's_eq_basic':
        return [{
          id: 'pe', sym: 'PE_s', unit: 'J', ans: sc.pe, calc: true,
          ask: 'Find stored elastic energy PE_s.',
          formula: 'PE_s = 0.5 × k × x²',
          needs: { half: true, nums: [sc.k], sq: sc.x },
          right: `PE_s = 0.5 × ${fmt(sc.k)} N/m × (${fmt(sc.x)} m)² = ${fmt(sc.pe)} J`,
          hints: [`In calculator: 0.5 × ${fmt(sc.k)} × ${fmt(sc.x)}^2.`],
          explain: (v) => near(v, 0.5 * sc.k * sc.x) ? 'Square x first (x²), do not forget the exponent 2.' : near(v, sc.k * sc.x * sc.x) ? 'Multiply by 0.5 (½) for elastic energy.' : `Compute 0.5 × ${fmt(sc.k)} × ${fmt(sc.x)}².`
        }];
      case 's_eq_find_k':
        return [{
          id: 'k', sym: 'k', unit: 'N/m', ans: sc.k, calc: true,
          ask: 'Find spring stiffness k.',
          formula: 'k = (2 × PE_s) ÷ x²',
          needs: { twice: true, nums: [sc.pe], sq: sc.x },
          right: `k = (2 × ${fmt(sc.pe)} J) ÷ (${fmt(sc.x)} m)² = ${fmt(sc.k)} N/m`,
          hints: [`Type (2 × ${fmt(sc.pe)}) ÷ (${fmt(sc.x)}^2) in the calculator.`],
          explain: (v) => near(v, sc.pe / (sc.x * sc.x)) ? 'Multiply PE_s by 2 first because PE_s = ½ × k × x².' : near(v, (2 * sc.pe) / sc.x) ? 'Divide by x², not x.' : `Compute (2 × ${fmt(sc.pe)}) ÷ ${fmt(sc.x)}².`
        }];
      case 's_eq_find_x_h':
        return [{
          id: 'x', sym: 'x', unit: 'm', ans: sc.x, calc: true,
          ask: 'Solve for spring stretch x.',
          formula: 'x = √((2 × PE_s) ÷ k)',
          needs: { sqrt: true, twice: true, nums: [sc.pe, sc.k] },
          right: `x = √((2 × ${fmt(sc.pe)} J) ÷ ${fmt(sc.k)} N/m) = ${fmt(sc.x)} m`,
          hints: [`Use the √ button: √(2 × ${fmt(sc.pe)} ÷ ${fmt(sc.k)}).`],
          explain: (v) => near(v, sc.x * sc.x) ? 'Take the square root at the end to go from x² to x.' : near(v, Math.sqrt(sc.pe / sc.k)) ? 'Include the factor of 2 inside the square root.' : `Compute √(2 × ${fmt(sc.pe)} ÷ ${fmt(sc.k)}).`
        }];
      case 'm_transfer_eq':
        return [
          {
            id: 'pe', sym: 'PE_s', unit: 'J', ans: sc.pe, calc: true,
            ask: 'Step 1: Find elastic energy PE_s before launch.',
            formula: 'PE_s = 0.5 × k × x²',
            needs: { half: true, nums: [sc.k], sq: sc.x },
            right: `PE_s = 0.5 × ${fmt(sc.k)} N/m × (${fmt(sc.x)} m)² = ${fmt(sc.pe)} J`,
            hints: [`0.5 × ${fmt(sc.k)} × ${fmt(sc.x)}^2.`],
            explain: () => `Compute 0.5 × ${fmt(sc.k)} × ${fmt(sc.x)}².`
          },
          {
            id: 'h', sym: 'h', unit: 'm', ans: sc.h, calc: true,
            ask: 'Step 2: All PE_s turns into PE_g. Find max height h.',
            formula: 'h = PE_g ÷ (m × g)',
            needs: { nums: [sc.pe, sc.m, 10] },
            right: `h = ${fmt(sc.pe)} J ÷ (${fmt(sc.m)} kg × 10 m/s²) = ${fmt(sc.h)} m`,
            hints: [`Divide ${fmt(sc.pe)} J by (${fmt(sc.m)} × 10).`],
            explain: (v) => near(v, sc.pe / sc.m) ? 'Also divide by g = 10 m/s².' : `Compute ${fmt(sc.pe)} ÷ (${fmt(sc.m)} × 10).`
          }
        ];
      case 'm_transfer_h':
        return [
          {
            id: 'pe', sym: 'PE_g', unit: 'J', ans: sc.pe, calc: true,
            ask: 'Step 1: Find PE_g needed at the target shelf.',
            formula: 'PE_g = m × g × h',
            needs: { nums: [sc.m, 10, sc.h] },
            right: `PE_g = ${fmt(sc.m)} kg × 10 m/s² × ${fmt(sc.h)} m = ${fmt(sc.pe)} J`,
            hints: [`Multiply ${fmt(sc.m)} × 10 × ${fmt(sc.h)}.`],
            explain: () => `Compute ${fmt(sc.m)} × 10 × ${fmt(sc.h)}.`
          },
          {
            id: 'x', sym: 'x', unit: 'm', ans: sc.x, calc: true,
            ask: 'Step 2: Match PE_s = PE_g to solve spring squeeze x.',
            formula: 'x = √((2 × PE_s) ÷ k)',
            needs: { sqrt: true, twice: true, nums: [sc.pe, sc.k] },
            right: `x = √((2 × ${fmt(sc.pe)} J) ÷ ${fmt(sc.k)} N/m) = ${fmt(sc.x)} m`,
            hints: [`√(2 × ${fmt(sc.pe)} ÷ ${fmt(sc.k)}).`],
            explain: (v) => near(v, sc.x * sc.x) ? 'Remember the square root √ to find x.' : `Compute √(2 × ${fmt(sc.pe)} ÷ ${fmt(sc.k)}).`
          }
        ];
      default:
        return [];
    }
  }

  function grade(q, raw) {
    const v = parseNum(raw);
    if (v === null) {
      return { ok: false, mistake: 'blank', msg: q.calc ? 'Use the calculator, then press "Use calculator answer".' : 'Type a number first.' };
    }
    if (near(v, q.ans)) {
      return { ok: true, msg: stack([q.right]) };
    }
    const why = q.explain ? q.explain(v) : `Target: ${fmt(q.ans)} ${q.unit}`;
    return {
      ok: false,
      mistake: `${q.id}_wrong`,
      msg: `${why}<br><span class="worked">The right way:${stack([q.right])}</span>`
    };
  }

  // ---------- Mastery Check (5 fresh situations, supports equations AND interactive graphs) ----------
  const QUIZ_SKILLS = {
    grav_eq: 'Calculate gravitational PE_g',
    grav_graph: 'Read or analyze a PE_g graph',
    elas_eq: 'Calculate elastic PE_s (with cm → m)',
    elas_graph: 'Elastic energy graph / triangle area',
    callback: 'Day 7 Hooke\'s Law (F = k × x)'
  };

  function buildQuiz(tier = 'cp') {
    const t = ['conceptual', 'cp', 'honors'].includes(tier) ? tier : 'cp';
    return [
      { slot: 'grav_eq', tier: t, sc: GEN.q_grav_eq(t) },
      { slot: 'grav_graph', tier: t, sc: GEN.q_grav_graph(t) },
      { slot: 'elas_eq', tier: t, sc: GEN.q_elas_eq(t) },
      { slot: 'elas_graph', tier: t, sc: GEN.q_elas_graph(t) },
      { slot: 'callback', tier: t, sc: GEN.q_callback(t) }
    ];
  }

  function quizSpec(item) {
    const sc = item.sc, t = item.tier || 'cp';
    if (item.slot === 'grav_eq') {
      if (t === 'honors') {
        return {
          mode: 'num', skill: 'grav_eq', calc: true, sym: 'PE_g', unit: 'J', ans: sc.pe,
          ask: `Find lander PE_g on ${sc.world}.`,
          formula: 'PE_g = m × g × h',
          needs: { nums: [sc.m, sc.g, sc.h] },
          right: `PE_g = ${fmt(sc.m)} kg × ${fmt(sc.g)} m/s² × ${fmt(sc.h)} m = ${fmt(sc.pe)} J`
        };
      }
      return {
        mode: 'num', skill: 'grav_eq', calc: true, sym: 'PE_g', unit: 'J', ans: sc.pe,
        ask: 'Find zip-line tower PE_g.',
        formula: 'PE_g = m × g × h',
        needs: { nums: [sc.m, 10, sc.h] },
        right: `PE_g = ${fmt(sc.m)} kg × 10 m/s² × ${fmt(sc.h)} m = ${fmt(sc.pe)} J`
      };
    }

    if (item.slot === 'grav_graph') {
      if (sc.mode === 'read') {
        return {
          mode: 'line_read', skill: 'grav_graph', calc: false, sym: 'PE_g', unit: 'J',
          ans: sc.targetPE, targetX: sc.targetH,
          ask: `Click h = ${fmt(sc.targetH)} m on the line, then enter PE_g.`,
          formula: 'Read up from h to the line, then across to PE_g',
          right: `At h = ${fmt(sc.targetH)} m, PE_g = ${fmt(sc.targetPE)} J`
        };
      }
      return {
        mode: 'line_slope', skill: 'grav_graph', calc: true, sym: 'm', unit: 'kg',
        ans: sc.m, slope: sc.slope,
        ask: 'Click 2 points on the line, then find mass m.',
        formula: 'm = (ΔPE_g ÷ Δh) ÷ 10',
        needs: { nums: [10] },
        right: `Slope = ${fmt(sc.slope)} J/m, m = ${fmt(sc.slope)} ÷ 10 = ${fmt(sc.m)} kg`
      };
    }

    if (item.slot === 'elas_eq') {
      if (sc.solveX) {
        return {
          mode: 'num', skill: 'elas_eq', calc: true, sym: 'x', unit: 'm', ans: sc.x,
          ask: 'Solve bungee stretch x.',
          formula: 'x = √((2 × PE_s) ÷ k)',
          needs: { sqrt: true, twice: true, nums: [sc.pe, sc.k] },
          right: `x = √((2 × ${fmt(sc.pe)} J) ÷ ${fmt(sc.k)} N/m) = ${fmt(sc.x)} m`
        };
      }
      return {
        mode: 'num', skill: 'elas_eq', calc: true, sym: 'PE_s', unit: 'J', ans: sc.pe, convCm: true,
        ask: 'Convert cm to m, then find trampoline PE_s.',
        formula: 'PE_s = 0.5 × k × x²',
        needs: { half: true, nums: [sc.k], sq: sc.x },
        right: `x = ${fmt(sc.x)} m; PE_s = 0.5 × ${fmt(sc.k)} × (${fmt(sc.x)})² = ${fmt(sc.pe)} J`
      };
    }

    if (item.slot === 'elas_graph') {
      if (sc.mode === 'bar_drag') {
        return {
          mode: 'bar_drag', skill: 'elas_graph', calc: false, sym: 'PE_s', unit: 'J',
          ans: sc.e2, yMax: sc.yMax, yStep: sc.yStep,
          ask: 'Stretch doubled (0.1 m → 0.2 m). Drag Bar B to match PE_s.',
          formula: '2× stretch → 4× elastic energy',
          right: `4 × ${fmt(sc.e1)} J = ${fmt(sc.e2)} J`
        };
      }
      if (sc.mode === 'linear') {
        return {
          mode: 'linear_slope', skill: 'elas_graph', calc: true, sym: 'k', unit: 'N/m',
          ans: sc.k, slope: sc.slope,
          ask: 'Click 2 points on the PE_s vs x² line, then solve stiffness k.',
          formula: 'k = 2 × (ΔPE_s ÷ Δx²)',
          needs: { twice: true },
          right: `Slope = ${fmt(sc.slope)} N/m, k = 2 × ${fmt(sc.slope)} = ${fmt(sc.k)} N/m`
        };
      }
      return {
        mode: 'fx_area', skill: 'elas_graph', calc: true, sym: 'PE_s', unit: 'J',
        ans: sc.pe, targetX: sc.targetX, fAtTarget: sc.fAtTarget,
        ask: `Click x = ${fmt(sc.targetX)} m to shade triangle, then find PE_s.`,
        formula: 'PE_s = 0.5 × x × F',
        needs: { half: true, nums: [sc.targetX, sc.fAtTarget] },
        right: `PE_s = 0.5 × ${fmt(sc.targetX)} m × ${fmt(sc.fAtTarget)} N = ${fmt(sc.pe)} J`
      };
    }

    // slot === 'callback'
    if (sc.mode === 'pick_stiff') {
      return {
        mode: 'pick_dot', skill: 'callback', calc: false, ansChoice: 'B',
        ask: 'Day 7 callback: Tap the stiffer rubber-band line.',
        right: `Line B rises steeper (${fmt(sc.f2)} N at ${fmt(sc.x)} m vs ${fmt(sc.f1)} N).`
      };
    }
    return {
      mode: 'num', skill: 'callback', calc: true, sym: 'F', unit: 'N', ans: sc.f, convCm: true,
      ask: 'Day 7 callback: Convert cm to m, then find pull force F.',
      formula: 'F = k × x',
      needs: { nums: [sc.k, sc.x] },
      right: `x = ${fmt(sc.x)} m; F = ${fmt(sc.k)} N/m × ${fmt(sc.x)} m = ${fmt(sc.f)} N`
    };
  }

  function gradeQuiz(items, answers, tier) {
    const results = items.map((it, i) => {
      const q = quizSpec(it);
      const a = answers[i] || {};
      if (q.mode === 'pick_dot') {
        const ok = a.choice === q.ansChoice;
        return { skill: q.skill, ok, mistake: ok ? null : 'callback_stiff', msg: ok ? q.right : `Not quite. ${q.right}` };
      }
      if (q.mode === 'bar_drag') {
        const v = a.val;
        const ok = v !== null && v !== undefined && near(v, q.ans, 0.03, 0.5);
        return { skill: q.skill, ok, mistake: ok ? null : 'quiz_bar_drag', msg: ok ? q.right : `Doubling stretch gives 4× energy: ${q.right}` };
      }
      const v = parseNum(a.value);
      const ptOk = q.mode === 'line_read' ? (a.clickedX !== undefined && near(a.clickedX, q.targetX, 0.01, 0.01)) : true;
      const twoPtsOk = (q.mode === 'line_slope' || q.mode === 'linear_slope') ? (a.p1 !== undefined && a.p2 !== undefined && a.p1 !== a.p2) : true;
      const areaOk = q.mode === 'fx_area' ? (a.clickedX !== undefined && near(a.clickedX, q.targetX, 0.01, 0.01)) : true;
      const valOk = v !== null && near(v, q.ans);
      if (q.calc && (!a.work || workProblem({ latex: a.work, nums: a.nums || [], fns: a.fns || [] }, {})) && !valOk) {
        return { skill: q.skill, ok: false, mistake: q.skill, msg: `Check your formula. ${q.right}` };
      }
      const ok = valOk && ptOk && twoPtsOk && areaOk;
      let msg = q.right;
      if (!ok) {
        if (!ptOk) msg = `Select x = ${fmt(q.targetX)} on the graph first. ${q.right}`;
        else if (!twoPtsOk) msg = `Click 2 points on the line first. ${q.right}`;
        else if (!areaOk) msg = `Click x = ${fmt(q.targetX)} m to shade the triangle. ${q.right}`;
        else msg = `Check the math/graph reading. ${q.right}`;
      }
      return { skill: q.skill, ok, mistake: ok ? null : q.skill, msg };
    });
    const correct = results.filter(r => r.ok).length;
    const skills = {};
    results.forEach(r => {
      skills[r.skill] = skills[r.skill] || { right: 0, total: 0 };
      skills[r.skill].total++;
      if (r.ok) skills[r.skill].right++;
    });
    const mistakes = results.filter(r => !r.ok).map(r => r.mistake).filter(Boolean);
    return { results, score: correct, total: items.length, percent: Math.round(100 * correct / items.length), skills, mistakes };
  }

  const PEP = {
    gEarth, WORLDS, GEN, QUIZ_SKILLS,
    pick, near, fmt, parseNum, shuffle, stack,
    workProblem, stepsOf, grade, buildQuiz, quizSpec, gradeQuiz
  };

  root.PEP = PEP;
  if (typeof module !== 'undefined' && module.exports) module.exports = PEP;
})(typeof window !== 'undefined' ? window : globalThis);
