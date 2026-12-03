// Jumpeez Pop-Up Energy Lab — dynamic data-driven questions and 5-question Mastery Check.
(function (root) {
  const JL = root.JL || (typeof require === 'function' ? require('./physics') : null);
  const { fmt, close, parseNum, peG, springK, launchSpeed } = JL;

  const QUIZ_SKILLS = {
    crossing: 'Reading a PE_g & KE vs. Height graph',
    mid:      'Calculating PE_g and KE mid-flight',
    scale:    'Predicting height when mass changes',
    spring:   'Elastic Potential Energy (PE_s = ½ · k · x²)',
    loss:     'Explaining real-world energy losses'
  };

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  // Build 5 fresh Mastery Check items (not recycled lab numbers)
  function buildQuiz(tier = 'cp') {
    // Q1: Read crossing X-graph (PEg & KE vs Height)
    const e1 = pick([12, 16, 20, 24, 30]);
    const h1 = pick([2, 4, 5]);
    const q1 = {
      id: 'q_cross', skill: 'crossing', type: 'graph',
      E: e1, hMax: h1, queryH: h1 / 2,
      ask: `Look at the PE_g & KE vs. Height graph (Total Energy = ${e1} J). What is the Kinetic Energy (KE) at the crossing point (h = ${fmt(h1 / 2)} m)?`,
      sym: 'KE', unit: 'J', want: e1 / 2, abs: 0.5, rel: 0.04, calc: false,
      explain: `At the crossing point (halfway up, h = ${fmt(h1 / 2)} m), energy splits 50/50: PE_g = ${e1 / 2} J and KE = ${e1 / 2} J.`
    };

    // Q2: Calculate PE_g and remaining KE mid-flight
    const m2 = pick([0.02, 0.04, 0.05]);
    const hMax2 = pick([1.0, 1.2, 1.6]);
    const hNow2 = Number((hMax2 * 0.25).toFixed(2));
    const eTot2 = Number((m2 * 10 * hMax2).toFixed(3));
    const peNow2 = Number((m2 * 10 * hNow2).toFixed(3));
    const keNow2 = Number((eTot2 - peNow2).toFixed(3));
    const q2 = {
      id: 'q_mid', skill: 'mid', type: 'calc',
      m: m2, hMax: hMax2, hNow: hNow2, eTot: eTot2,
      ask: `A ${fmt(m2)} kg popper launches with ${fmt(eTot2)} J of total energy. When it reaches h = ${fmt(hNow2)} m, find its Kinetic Energy (KE).`,
      formula: 'PE_g = m × g × h   then   KE = E_total − PE_g',
      note: 'Use g = 10 m/s²',
      sym: 'KE', unit: 'J', want: keNow2, abs: 0.005, rel: 0.04, calc: true,
      needs: { op: true },
      explain: `At h = ${fmt(hNow2)} m, PE_g = ${fmt(m2)} × 10 × ${fmt(hNow2)} = ${fmt(peNow2)} J, so KE = ${fmt(eTot2)} − ${fmt(peNow2)} = ${fmt(keNow2)} J.`
    };

    // Q3: Mass scaling prediction (doubling / tripling mass)
    const mult = pick([2, 3]);
    const hBase3 = mult === 2 ? pick([0.80, 1.00, 1.20, 1.40]) : pick([0.90, 1.20, 1.50]);
    const wantH3 = Number((hBase3 / mult).toFixed(2));
    const q3 = tier === 'conceptual'
      ? {
        id: 'q_scale', skill: 'scale', type: 'choice',
        hBase: hBase3, mult,
        ask: `A spring popper jumps ${fmt(hBase3)} m high. You tape on extra mass so its total mass is ${mult}× heavier (same spring, same compression). How high will it jump now?`,
        options: [
          { id: 'same', label: `Still ${fmt(hBase3)} m (mass does not change height)` },
          { id: 'div',  label: `${fmt(wantH3)} m (${mult}× lower because the same energy lifts ${mult}× the mass)` },
          { id: 'mul',  label: `${fmt(hBase3 * mult)} m (${mult}× higher because it is heavier)` }
        ],
        wantChoice: 'div',
        explain: `The compressed spring stores the same energy E_total. Lifting ${mult}× the mass means it reaches 1/${mult} the height (${fmt(wantH3)} m).`
      }
      : {
        id: 'q_scale', skill: 'scale', type: 'calc',
        hBase: hBase3, mult,
        ask: `A popper jumps ${fmt(hBase3)} m high. If you tape on washers so its total mass becomes ${mult}× larger (same stored energy), calculate its new ideal peak height.`,
        formula: 'h_new = h_original ÷ mass multiplier',
        note: 'Same PE_s → same m · g · h',
        sym: 'h_new', unit: 'm', want: wantH3, abs: 0.02, rel: 0.04, calc: true,
        needs: { op: true },
        explain: `Because E_total = m · g · h stays constant, ${mult}× the mass gives h_new = ${fmt(hBase3)} ÷ ${mult} = ${fmt(wantH3)} m.`
      };

    // Q4: Recall Hooke's Law / PE_s = ½ · k · x² from Day 7–8
    const k4 = pick([40, 80, 100, 200]);
    const x4 = pick([0.05, 0.10]);
    const wantPEs4 = Number((0.5 * k4 * x4 * x4).toFixed(3));
    const q4 = {
      id: 'q_spring', skill: 'spring', type: 'calc',
      k: k4, x: x4,
      ask: `Recall Day 8: A popper mesh has stiffness k = ${k4} N/m and is compressed x = ${fmt(x4)} m. Calculate its stored Elastic Potential Energy (PE_s).`,
      formula: 'PE_s = 0.5 × k × x²',
      note: 'Remember to square x!',
      sym: 'PE_s', unit: 'J', want: wantPEs4, abs: 0.005, rel: 0.04, calc: true,
      needs: { op: true },
      explain: `PE_s = 0.5 × ${k4} × (${fmt(x4)})² = ${fmt(wantPEs4)} J.`
    };

    // Q5: Real-world energy loss / conservation reasoning
    const q5 = {
      id: 'q_loss', skill: 'loss', type: 'choice',
      E: e1, hMax: h1,
      ask: 'In lab, a student predicted a Jumpee would reach 0.50 m, but it actually reached 0.44 m. What best explains the 0.06 m difference?',
      options: [
        { id: 'destroy', label: 'Energy was destroyed halfway up the jump.' },
        { id: 'loss',    label: 'Some stored mechanical energy was lost to air resistance, sound, and bending friction in the mesh.' },
        { id: 'gravity', label: 'Gravity turned off before the Jumpee reached the peak.' }
      ],
      wantChoice: 'loss',
      explain: 'Energy is never destroyed—some mechanical energy transfers out through air drag, sound, and internal friction in the plastic mesh.'
    };

    return [q1, q2, q3, q4, q5];
  }

  function quizQuestion(it) {
    return {
      ask: it.ask,
      formula: it.formula || '',
      note: it.note || '',
      sym: it.sym || '',
      unit: it.unit || '',
      calc: !!it.calc,
      needs: it.needs || {},
      options: it.options || []
    };
  }

  function gradeQuiz(items, answers) {
    const results = [], mistakes = [], skills = {};
    let score = 0;
    items.forEach((it, i) => {
      const a = answers[i] || {};
      let ok = false;
      if (it.type === 'choice') {
        ok = a.choice === it.wantChoice;
      } else {
        const v = parseNum(a.value);
        ok = v !== null && close(v, it.want, it.rel || 0.04, it.abs || 0.01);
      }
      if (ok) score++;
      else mistakes.push(`quiz_${it.skill}`);
      skills[it.skill] = ok;
      results.push({ ok, skill: it.skill, msg: it.explain });
    });
    const total = items.length;
    const percent = Math.round((score / total) * 100);
    return { score, total, percent, results, mistakes, skills };
  }

  const Q = { QUIZ_SKILLS, buildQuiz, quizQuestion, gradeQuiz };
  Object.assign(JL, Q);
  if (typeof module !== 'undefined' && module.exports) module.exports = Q;
})(typeof window !== 'undefined' ? window : globalThis);
