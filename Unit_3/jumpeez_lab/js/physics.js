// Jumpeez Pop-Up Energy Lab — pure physics, hardware bounds, data audits, energy calculations, and sample data.
// Standard classroom gravity: g = 10 m/s².
// Streamlined for Thursday Observation: Screw + Washers (0–4) Calibration → Height vs. Mass Trendline → Mystery A, B, C Showdown.
(function (root) {
  const G = 10;

  const HW = {
    G,
    JUMPEE_MIN_G: 1,
    JUMPEE_MAX_G: 150,
    SCREW_MIN_G: 0.2,
    SCREW_MAX_G: 40,
    WASHER_MIN_G: 0.5,
    WASHER_MAX_G: 60,
    MASS_MIN_G: 2,
    MASS_MAX_G: 350,
    HEIGHT_MIN_CM: 5,
    HEIGHT_MAX_CM: 300,
    TRIALS: [
      { id: 1, washers: 0, label: '0 Washers (Jumpee + Screw)', short: '0 W' },
      { id: 2, washers: 1, label: '1 Washer',  short: '1 W' },
      { id: 3, washers: 2, label: '2 Washers', short: '2 W' },
      { id: 4, washers: 3, label: '3 Washers', short: '3 W' },
      { id: 5, washers: 4, label: '4 Washers', short: '4 W' }
    ],
    MYSTERIES: [
      { id: 'A', label: 'Mystery Object A', color: '#d97706' },
      { id: 'B', label: 'Mystery Object B', color: '#7c3aed' },
      { id: 'C', label: 'Mystery Object C', color: '#0284c7' }
    ]
  };

  function parseNum(raw) {
    if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;
    const s = String(raw === null || raw === undefined ? '' : raw).trim().replace(/,/g, '').replace(/−/g, '-');
    if (!s || !/^-?(\d+(\.\d*)?|\.\d+)$/.test(s)) return null;
    const n = Number(s);
    return Number.isFinite(n) ? n : null;
  }

  function fmt(n, digits = 3) {
    if (n === null || n === undefined || !Number.isFinite(Number(n))) return '';
    const v = Number(Number(n).toFixed(digits));
    return String(Object.is(v, -0) ? 0 : v);
  }

  function close(got, want, rel = 0.04, abs = 0.005) {
    if (!Number.isFinite(got) || !Number.isFinite(want)) return false;
    return Math.abs(got - want) <= Math.max(abs, Math.abs(want) * rel);
  }

  function stack(lines) {
    return `<div class="stack">${lines.map(l => `<div>${l}</div>`).join('')}</div>`;
  }

  // Core energy & inverse trendline equations (g = 10 m/s²)
  const peG = (m_kg, h_m) => m_kg * G * h_m;
  const predictHeight = (e_J, m_kg) => (m_kg > 0 ? e_J / (m_kg * G) : 0);
  const predictTotalMassKg = (e_J, h_m) => (h_m > 0 ? e_J / (G * h_m) : 0);
  const predictTotalMassG = (e_J, h_m) => predictTotalMassKg(e_J, h_m) * 1000;
  const attachedMassG = (m_total_g, base_g) => Math.max(0, m_total_g - base_g);
  const pctDiff = (pred, actual) => (actual > 0 ? (Math.abs(pred - actual) / actual) * 100 : 0);

  function avgEnergy(trials) {
    const valid = (trials || []).filter(t => t && t.m_kg > 0 && t.h_m > 0);
    if (!valid.length) return 0;
    const sum = valid.reduce((acc, t) => acc + peG(t.m_kg, t.h_m), 0);
    return sum / valid.length;
  }

  // Check Desmos calculator work (reject bare numbers without an operation)
  function workProblem(work, needs = {}) {
    if (!work || !Number.isFinite(work.value)) return 'Type a complete calculation into the calculator first.';
    const raw = String(work.latex || '');
    const hasOp = /[+\-*/×÷^]|\\frac|\\times|\\div|\\cdot|\\sqrt/.test(raw);
    if (needs.op !== false && !hasOp) return 'Show your calculation step in the calculator (not just a single number).';
    if (needs.sqrt && !/\\sqrt|\^\{?0\.5\}?|\^\(1\/2\)/.test(raw)) return 'Use the square root (√) button in the calculator for this calculation.';
    return null;
  }

  // Generic numeric grader
  function grade(q, raw) {
    const v = parseNum(raw);
    if (v === null) return { ok: false, mistake: 'blank', retry: true, msg: 'Enter a number first.' };
    const want = q.want;
    const rel = q.rel !== undefined ? q.rel : 0.04;
    const abs = q.abs !== undefined ? q.abs : 0.005;
    if (close(v, want, rel, abs)) return { ok: true, msg: q.okMsg || `Nice work — ${fmt(want)} ${q.unit || ''}.` };
    if (q.traps) {
      for (const tr of q.traps) {
        if (tr.test(v)) return { ok: false, mistake: tr.id, retry: !!tr.retry, msg: tr.msg };
      }
    }
    return { ok: false, mistake: q.mistake || 'calc', retry: !!q.retry, msg: q.badMsg || 'Check your numbers and formula, then try again.' };
  }

  // Audit Part 1 hardware setup: m_jumpee_g, m_screw_g, m_washer_g, m_base_g (= jumpee + screw)
  function auditSetup(inp) {
    const team = String(inp.team || '').trim();
    const mj = parseNum(inp.m_jumpee_g);
    const ms = parseNum(inp.m_screw_g);
    const mw = parseNum(inp.m_washer_g);
    const mb = parseNum(inp.m_base_g);
    if ([mj, ms, mw, mb].some(v => v === null)) {
      return { ok: false, mistake: 'blank', msg: 'Fill in every mass box first (Jumpee, screw, 1 washer, and base total).' };
    }
    if (mj < HW.JUMPEE_MIN_G || mj > HW.JUMPEE_MAX_G) {
      return { ok: false, mistake: 'm_range', msg: `Check your bare Jumpee mass (${fmt(mj)} g). It should be between ${HW.JUMPEE_MIN_G} and ${HW.JUMPEE_MAX_G} g.` };
    }
    if (ms < HW.SCREW_MIN_G || ms > HW.SCREW_MAX_G) {
      return { ok: false, mistake: 'm_range', msg: `Check your screw mass (${fmt(ms)} g). It should be between ${HW.SCREW_MIN_G} and ${HW.SCREW_MAX_G} g.` };
    }
    if (mw < HW.WASHER_MIN_G || mw > HW.WASHER_MAX_G) {
      return { ok: false, mistake: 'm_range', msg: `Check your single washer mass (${fmt(mw)} g). It should be between ${HW.WASHER_MIN_G} and ${HW.WASHER_MAX_G} g.` };
    }
    const wantBase = mj + ms;
    if (!close(mb, wantBase, 0.03, 0.25)) {
      return { ok: false, mistake: 'base_add', msg: `Base mass = Jumpee + Screw = ${fmt(mj)} + ${fmt(ms)} = ${fmt(wantBase, 2)} g. Re-check your addition.` };
    }
    return {
      ok: true,
      data: {
        team: team || 'Team',
        m_jumpee_g: Number(mj.toFixed(2)),
        m_screw_g: Number(ms.toFixed(2)),
        m_washer_g: Number(mw.toFixed(2)),
        m_base_g: Number(mb.toFixed(2))
      }
    };
  }

  // Audit one washer calibration trial (0–4 washers, 3 pops averaged)
  function auditTrial(inp, prevTrials = [], setup = null, washers = 0) {
    const m_g = parseNum(inp.m_g);
    const hasKgInp = inp.m_kg !== undefined && inp.m_kg !== null && String(inp.m_kg).trim() !== '';
    const m_kg = hasKgInp ? parseNum(inp.m_kg) : (m_g !== null ? m_g / 1000 : null);
    const h1 = parseNum(inp.h1_cm), h2 = parseNum(inp.h2_cm), h3 = parseNum(inp.h3_cm);
    const h_avg_cm = parseNum(inp.h_avg_cm), h_m = parseNum(inp.h_m);
    if ([m_g, m_kg, h1, h2, h3, h_avg_cm, h_m].some(v => v === null)) {
      return { ok: false, mistake: 'blank', msg: 'Fill in the mass (g), all 3 pop heights, the average (cm), and height (m).' };
    }
    if (m_g < HW.MASS_MIN_G || m_g > HW.MASS_MAX_G) {
      return { ok: false, mistake: 'm_range', msg: `Total mass (${fmt(m_g)} g) is outside expected lab range (${HW.MASS_MIN_G}–${HW.MASS_MAX_G} g). Check your addition.` };
    }
    if (setup && setup.m_base_g > 0 && setup.m_washer_g > 0) {
      const expG = setup.m_base_g + washers * setup.m_washer_g;
      if (!close(m_g, expG, 0.12, 1.5)) {
        return { ok: false, mistake: 'm_washer_sum', msg: `Expected about ${fmt(expG, 1)} g (${fmt(setup.m_base_g, 1)} g base + ${washers} × ${fmt(setup.m_washer_g, 1)} g). Re-check your total mass!` };
      }
    }
    if (hasKgInp) {
      if (close(m_kg, m_g, 0.05, 0.1) && m_g >= 1) {
        return { ok: false, mistake: 'g_not_kg', msg: `Did you forget to divide grams by 1,000? ${fmt(m_g)} g ÷ 1,000 = ${fmt(m_g / 1000, 4)} kg.` };
      }
      if (!close(m_kg, m_g / 1000, 0.03, 0.0005)) {
        return { ok: false, mistake: 'g_to_kg', msg: `Check your g → kg conversion: divide ${fmt(m_g)} g by 1,000.` };
      }
    }
    const prev = prevTrials.length ? prevTrials[prevTrials.length - 1] : null;
    if (prev && m_g <= prev.m_g + 0.2) {
      return { ok: false, mistake: 'm_not_inc', msg: `Adding another washer must make total mass greater than your previous trial (${fmt(prev.m_g)} g).` };
    }
    for (const [k, h] of [['Pop 1', h1], ['Pop 2', h2], ['Pop 3', h3]]) {
      if (h < HW.HEIGHT_MIN_CM || h > HW.HEIGHT_MAX_CM) {
        return { ok: false, mistake: 'h_range', msg: `${k} (${fmt(h)} cm) is outside realistic meter-stick range (${HW.HEIGHT_MIN_CM}–${HW.HEIGHT_MAX_CM} cm).` };
      }
    }
    const wantAvg = (h1 + h2 + h3) / 3;
    if (!close(h_avg_cm, wantAvg, 0.03, 1.0)) {
      return { ok: false, mistake: 'avg_err', msg: `Re-check your average: add (${fmt(h1)} + ${fmt(h2)} + ${fmt(h3)}) and divide by 3.` };
    }
    if (close(h_m, h_avg_cm, 0.05, 0.1) && h_avg_cm >= 4) {
      return { ok: false, mistake: 'cm_not_m', msg: `It looks like you entered centimeters (${fmt(h_m)}) in the meters box. Divide cm by 100!` };
    }
    if (!close(h_m, h_avg_cm / 100, 0.03, 0.01)) {
      return { ok: false, mistake: 'cm_to_m', msg: `Convert average height (${fmt(h_avg_cm)} cm) to meters by dividing by 100.` };
    }
    if (prev && h_m > prev.h_m * 1.18) {
      return { ok: false, mistake: 'h_increased', msg: `A heavier Jumpee (${fmt(m_g)} g) jumped much higher than a lighter one (${fmt(prev.m_g)} g). Re-check your meter stick readings!` };
    }
    const pe = peG(m_kg, h_m);
    return {
      ok: true,
      row: {
        washers,
        m_g: Number(m_g.toFixed(2)),
        m_kg: Number(m_kg.toFixed(4)),
        pops: [h1, h2, h3],
        h_avg_cm: Number(h_avg_cm.toFixed(1)),
        h_m: Number(h_m.toFixed(3)),
        pe_J: Number(pe.toFixed(4))
      }
    };
  }

  // Audit Mystery Object 3-pop height measurement
  function auditMysteryHeight(inp) {
    const h1 = parseNum(inp.h1_cm), h2 = parseNum(inp.h2_cm), h3 = parseNum(inp.h3_cm);
    const h_avg_cm = parseNum(inp.h_avg_cm), h_m = parseNum(inp.h_m);
    if ([h1, h2, h3, h_avg_cm, h_m].some(v => v === null)) {
      return { ok: false, mistake: 'blank', msg: 'Enter all 3 pop heights, their average (cm), and height in meters.' };
    }
    for (const [k, h] of [['Pop 1', h1], ['Pop 2', h2], ['Pop 3', h3]]) {
      if (h < HW.HEIGHT_MIN_CM || h > HW.HEIGHT_MAX_CM) {
        return { ok: false, mistake: 'h_range', msg: `${k} (${fmt(h)} cm) is outside realistic meter-stick range (${HW.HEIGHT_MIN_CM}–${HW.HEIGHT_MAX_CM} cm).` };
      }
    }
    const wantAvg = (h1 + h2 + h3) / 3;
    if (!close(h_avg_cm, wantAvg, 0.03, 1.0)) {
      return { ok: false, mistake: 'avg_err', msg: `Re-check your average: (${fmt(h1)} + ${fmt(h2)} + ${fmt(h3)}) ÷ 3.` };
    }
    if (close(h_m, h_avg_cm, 0.05, 0.1) && h_avg_cm >= 4) {
      return { ok: false, mistake: 'cm_not_m', msg: `It looks like you entered cm (${fmt(h_m)}) in the meters box. Divide by 100!` };
    }
    if (!close(h_m, h_avg_cm / 100, 0.03, 0.01)) {
      return { ok: false, mistake: 'cm_to_m', msg: `Convert ${fmt(h_avg_cm)} cm to meters by dividing by 100.` };
    }
    return {
      ok: true,
      data: {
        pops: [h1, h2, h3],
        h_avg_cm: Number(h_avg_cm.toFixed(1)),
        h_m: Number(h_m.toFixed(3))
      }
    };
  }

  // Realistic sample data for Teacher / Preview mode
  function sampleData() {
    return {
      setup: {
        safety: [true, true, true],
        team: 'Sample Squad',
        groupMembers: [
          { studentId: 'preview', name: 'Preview Student', isPrimary: true, rosterVerified: true },
          { name: 'Alex Rivera', isPrimary: false, rosterVerified: true }
        ],
        m_jumpee_g: 8.0,
        m_screw_g: 2.0,
        m_washer_g: 5.0,
        m_base_g: 10.0
      },
      trials: [
        { washers: 0, m_g: 10.0, m_kg: 0.010, pops: [118, 121, 121], h_avg_cm: 120.0, h_m: 1.20, pe_J: 0.120 },
        { washers: 1, m_g: 15.0, m_kg: 0.015, pops: [78, 81, 81],    h_avg_cm: 80.0,  h_m: 0.80, pe_J: 0.120 },
        { washers: 2, m_g: 20.0, m_kg: 0.020, pops: [58, 60, 62],    h_avg_cm: 60.0,  h_m: 0.60, pe_J: 0.120 },
        { washers: 3, m_g: 25.0, m_kg: 0.025, pops: [46, 48, 50],    h_avg_cm: 48.0,  h_m: 0.48, pe_J: 0.120 },
        { washers: 4, m_g: 30.0, m_kg: 0.030, pops: [39, 40, 41],    h_avg_cm: 40.0,  h_m: 0.40, pe_J: 0.120 }
      ],
      mysteries: {
        A: { pops: [74, 75, 76], h_avg_cm: 75.0, h_m: 0.75, m_total_g: 16.0, m_obj_g: 6.0, locked: true },
        B: { pops: [49, 50, 51], h_avg_cm: 50.0, h_m: 0.50, m_total_g: 24.0, m_obj_g: 14.0, locked: true },
        C: { pops: [34, 35, 36], h_avg_cm: 35.0, h_m: 0.35, m_total_g: 34.3, m_obj_g: 24.3, locked: true }
      }
    };
  }

  const JL = {
    G, HW, parseNum, fmt, close, stack,
    peG, predictHeight, predictTotalMassKg, predictTotalMassG, attachedMassG, pctDiff, avgEnergy,
    workProblem, grade, auditSetup, auditTrial, auditMysteryHeight, sampleData
  };

  root.JL = JL;
  if (typeof module !== 'undefined' && module.exports) module.exports = JL;
})(typeof window !== 'undefined' ? window : globalThis);
