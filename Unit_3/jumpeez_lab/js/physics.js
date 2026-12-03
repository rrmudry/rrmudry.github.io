// Jumpeez Pop-Up Energy Lab — pure physics, hardware bounds, data audits, energy calculations, and sample data.
// Standard classroom gravity: g = 10 m/s².
(function (root) {
  const G = 10;

  // Hardware configuration — tune these once we measure the actual classroom Jumpeez & added masses.
  const HW = {
    G,
    L0_MIN_CM: 3,
    L0_MAX_CM: 25,
    COMP_MIN_CM: 1,
    COMP_MAX_CM: 15,
    MASS_MIN_G: 2,
    MASS_MAX_G: 250,
    HEIGHT_MIN_CM: 5,
    HEIGHT_MAX_CM: 300,
    TRIALS: [
      { id: 1, label: 'Bare Jumpee', short: 'Bare' },
      { id: 2, label: '+1 Added Mass', short: '+1 Mass' },
      { id: 3, label: '+2 Added Masses', short: '+2 Masses' },
      { id: 4, label: '+3 Added Masses', short: '+3 Masses' }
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

  // Core energy equations (g = 10 m/s²)
  const peG = (m_kg, h_m) => m_kg * G * h_m;
  const springK = (pe_J, x_m) => (x_m > 0 ? (2 * pe_J) / (x_m * x_m) : 0);
  const launchSpeed = h_m => (h_m > 0 ? Math.sqrt(2 * G * h_m) : 0);
  const predictHeight = (e_J, m_kg) => (m_kg > 0 ? e_J / (m_kg * G) : 0);
  const pctDiff = (pred, actual) => (pred > 0 ? (Math.abs(actual - pred) / pred) * 100 : 0);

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
    if (needs.sqrt && !/\\sqrt|\^\{?0\.5\}?|\^\(1\/2\)/.test(raw)) return 'Use the square root (√) button in the calculator for this speed calculation.';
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

  // Audit Part 1 baseline measurements: L0 (cm), Lc (cm), x (cm -> m), m0 (g -> kg)
  function auditBaseline(inp) {
    const L0 = parseNum(inp.L0_cm), Lc = parseNum(inp.Lc_cm), x_cm = parseNum(inp.x_cm), x_m = parseNum(inp.x_m);
    const m0_g = parseNum(inp.m0_g), m0_kg = parseNum(inp.m0_kg);
    if ([L0, Lc, x_cm, x_m, m0_g, m0_kg].some(v => v === null)) {
      return { ok: false, mistake: 'blank', msg: 'Fill in every measurement box first.' };
    }
    if (L0 < HW.L0_MIN_CM || L0 > HW.L0_MAX_CM) {
      return { ok: false, mistake: 'L0_range', msg: `Check L_0 (${fmt(L0)} cm). A Jumpee resting height should be between ${HW.L0_MIN_CM} and ${HW.L0_MAX_CM} cm.` };
    }
    if (Lc <= 0 || Lc >= L0) {
      return { ok: false, mistake: 'Lc_ge_L0', msg: `Compressed height L_c (${fmt(Lc)} cm) must be smaller than resting height L_0 (${fmt(L0)} cm).` };
    }
    const wantXcm = L0 - Lc;
    if (!close(x_cm, wantXcm, 0.03, 0.15)) {
      return { ok: false, mistake: 'x_sub', msg: `Compression x = L_0 − L_c = ${fmt(L0)} − ${fmt(Lc)}. Re-check your subtraction.` };
    }
    if (x_cm < HW.COMP_MIN_CM || x_cm > HW.COMP_MAX_CM) {
      return { ok: false, mistake: 'x_range', msg: `Compression x (${fmt(x_cm)} cm) looks out of range (${HW.COMP_MIN_CM}–${HW.COMP_MAX_CM} cm). Re-measure with your ruler.` };
    }
    if (close(x_m, x_cm, 0.05, 0.05) && x_cm >= 1) {
      return { ok: false, mistake: 'cm_not_m', msg: `It looks like you entered centimeters (${fmt(x_m)}) in the meters box. Divide cm by 100 to get meters!` };
    }
    if (!close(x_m, x_cm / 100, 0.03, 0.002)) {
      return { ok: false, mistake: 'cm_to_m', msg: `Convert ${fmt(x_cm)} cm to meters by dividing by 100 (x ÷ 100).` };
    }
    if (m0_g < HW.MASS_MIN_G || m0_g > HW.MASS_MAX_G) {
      return { ok: false, mistake: 'm_range', msg: `Check your scale reading (${fmt(m0_g)} g). A bare Jumpee should be between ${HW.MASS_MIN_G} and ${HW.MASS_MAX_G} g.` };
    }
    if (close(m0_kg, m0_g, 0.05, 0.1) && m0_g >= 1) {
      return { ok: false, mistake: 'g_not_kg', msg: `It looks like you typed grams (${fmt(m0_kg)}) into the kg box. Divide grams by 1,000!` };
    }
    if (!close(m0_kg, m0_g / 1000, 0.03, 0.0005)) {
      return { ok: false, mistake: 'g_to_kg', msg: `Convert ${fmt(m0_g)} g to kilograms by dividing by 1,000.` };
    }
    return {
      ok: true,
      data: { L0_cm: L0, Lc_cm: Lc, x_cm: Number(x_cm.toFixed(2)), x_m: Number(x_m.toFixed(4)), m0_g: Number(m0_g.toFixed(2)), m0_kg: Number(m0_kg.toFixed(4)) }
    };
  }

  // Audit one added-mass trial (3 pops averaged)
  function auditTrial(inp, prevTrials = []) {
    const m_g = parseNum(inp.m_g), m_kg = parseNum(inp.m_kg);
    const h1 = parseNum(inp.h1_cm), h2 = parseNum(inp.h2_cm), h3 = parseNum(inp.h3_cm);
    const h_avg_cm = parseNum(inp.h_avg_cm), h_m = parseNum(inp.h_m);
    if ([m_g, m_kg, h1, h2, h3, h_avg_cm, h_m].some(v => v === null)) {
      return { ok: false, mistake: 'blank', msg: 'Fill in the mass, all 3 pop heights, the average (cm), and height (m).' };
    }
    if (m_g < HW.MASS_MIN_G || m_g > HW.MASS_MAX_G) {
      return { ok: false, mistake: 'm_range', msg: `Mass (${fmt(m_g)} g) is outside expected lab range (${HW.MASS_MIN_G}–${HW.MASS_MAX_G} g). Check your scale.` };
    }
    if (close(m_kg, m_g, 0.05, 0.1) && m_g >= 1) {
      return { ok: false, mistake: 'g_not_kg', msg: `Did you forget to divide grams by 1,000? ${fmt(m_g)} g ÷ 1,000 = ${fmt(m_g / 1000, 4)} kg.` };
    }
    if (!close(m_kg, m_g / 1000, 0.03, 0.0005)) {
      return { ok: false, mistake: 'g_to_kg', msg: `Check your g → kg conversion: divide ${fmt(m_g)} g by 1,000.` };
    }
    const prev = prevTrials.length ? prevTrials[prevTrials.length - 1] : null;
    if (prev && m_g <= prev.m_g + 0.2) {
      return { ok: false, mistake: 'm_not_inc', msg: `This trial adds more mass, so total mass must be greater than your previous trial (${fmt(prev.m_g)} g).` };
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
        m_g: Number(m_g.toFixed(2)),
        m_kg: Number(m_kg.toFixed(4)),
        pops: [h1, h2, h3],
        h_avg_cm: Number(h_avg_cm.toFixed(1)),
        h_m: Number(h_m.toFixed(3)),
        pe_J: Number(pe.toFixed(4))
      }
    };
  }

  // Realistic sample data for Teacher / Preview mode
  function sampleData() {
    return {
      setup: {
        safety: [true, true, true],
        L0_cm: 9.0,
        Lc_cm: 4.0,
        x_cm: 5.0,
        x_m: 0.05,
        m0_g: 10.0,
        m0_kg: 0.01
      },
      trials: [
        { m_g: 10.0, m_kg: 0.010, pops: [118, 121, 121], h_avg_cm: 120.0, h_m: 1.20, pe_J: 0.120 },
        { m_g: 15.0, m_kg: 0.015, pops: [78, 81, 81],    h_avg_cm: 80.0,  h_m: 0.80, pe_J: 0.120 },
        { m_g: 20.0, m_kg: 0.020, pops: [58, 60, 62],    h_avg_cm: 60.0,  h_m: 0.60, pe_J: 0.120 },
        { m_g: 25.0, m_kg: 0.025, pops: [46, 48, 50],    h_avg_cm: 48.0,  h_m: 0.48, pe_J: 0.120 }
      ],
      test: { m_g: 30.0, m_kg: 0.030, h_pred_m: 0.40, h_actual_m: 0.38 }
    };
  }

  const JL = {
    G, HW, parseNum, fmt, close, stack,
    peG, springK, launchSpeed, predictHeight, pctDiff, avgEnergy,
    workProblem, grade, auditBaseline, auditTrial, sampleData
  };

  root.JL = JL;
  if (typeof module !== 'undefined' && module.exports) module.exports = JL;
})(typeof window !== 'undefined' ? window : globalThis);
