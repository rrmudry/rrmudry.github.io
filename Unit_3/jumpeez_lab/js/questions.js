// Jumpeez Pop-Up Energy Lab — dynamic Mastery Check questions matching Washer Calibration & Mystery Mass Showdown.
(function (root) {
  const JL = root.JL || (typeof require === 'function' ? require('./physics') : null);
  const { fmt, close, parseNum } = JL;

  const QUIZ_SKILLS = {
    trendline: 'Reading total mass from a Height vs. Mass trendline',
    subtract:  'Subtracting Jumpee + screw mass to isolate attached object mass',
    scale:     'Predicting height when mass doubles or triples',
    energy:    'Calculating gravitational potential energy (PE_g = m · g · h)',
    loss:      'Explaining real-world energy losses'
  };

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  // Build 5 fresh Mastery Check items aligned directly with the observation lab
  function buildQuiz(tier = 'cp') {
    // Q1: Read total mass from an inverse Height vs. Mass trendline graph
    const E1 = pick([0.12, 0.16, 0.20, 0.24]);
    const h1 = pick([0.40, 0.50, 0.80]);
    const mKg1 = Number((E1 / (10 * h1)).toFixed(4));
    const mG1 = Number((mKg1 * 1000).toFixed(1));
    const sampleTrials = [10, 15, 20, 25, 30].map(mg => ({
      m_g: mg,
      m_kg: mg / 1000,
      h_m: Number((E1 / (10 * (mg / 1000))).toFixed(3))
    }));
    const q1 = {
      id: 'q_trendline', skill: 'trendline', type: 'graph',
      E: E1, hQuery: h1, trials: sampleTrials,
      ask: `Look at this calibration trendline (E<sub>total</sub> = ${fmt(E1, 2)} J). A mystery Jumpee jumped h = ${fmt(h1, 2)} m. Follow the dashed guide on the graph to find its TOTAL mass in grams.`,
      formula: 'Read Total Mass (g) straight off the horizontal axis',
      sym: 'm_total', unit: 'g', want: mG1, abs: 1.5, rel: 0.08, calc: false,
      needs: { op: false },
      explain: `Following the dashed line from h = ${fmt(h1, 2)} m to the curve and down to the horizontal axis gives m_total = ${fmt(mG1, 1)} g.`
    };

    // Q2: Subtract Jumpee + screw base mass to isolate attached mystery object mass
    const baseG2 = pick([9, 10, 12, 14]);
    const objG2 = pick([7, 11, 15, 18, 22]);
    const totG2 = baseG2 + objG2;
    const q2 = {
      id: 'q_subtract', skill: 'subtract', type: 'calc',
      baseG: baseG2, totG: totG2,
      ask: `A Jumpee + screw alone has a mass of ${baseG2} g. When a mystery object is screwed onto its head, the trendline shows a total mass of ${totG2} g. What is the mass of the attached mystery object alone?`,
      formula: 'm<sub>object</sub> = m<sub>total</sub> − m<sub>base</sub>',
      note: `Subtract Jumpee + screw (${baseG2} g) from total (${totG2} g)`,
      sym: 'm<sub>object</sub>', unit: 'g', want: objG2, abs: 0.2, rel: 0.02, calc: true,
      needs: { op: true },
      explain: `Subtract the Jumpee + screw base mass: ${totG2} g − ${baseG2} g = ${objG2} g.`
    };

    // Q3: Mass scaling prediction (doubling / tripling mass)
    const mult = pick([2, 3]);
    const hBase3 = mult === 2 ? pick([0.80, 1.00, 1.20, 1.40]) : pick([0.90, 1.20, 1.50]);
    const wantH3 = Number((hBase3 / mult).toFixed(2));
    const q3 = tier === 'conceptual'
      ? {
        id: 'q_scale', skill: 'scale', type: 'choice',
        hBase: hBase3, mult,
        ask: `A Jumpee jumps ${fmt(hBase3)} m high. You screw on washers until its total mass is ${mult}× heavier (same Jumpee, same push). How high will it jump now?`,
        options: [
          { id: 'same', label: `Still ${fmt(hBase3)} m (mass does not change height)` },
          { id: 'div',  label: `${fmt(wantH3)} m (${mult}× lower because the same energy lifts ${mult}× the mass)` },
          { id: 'mul',  label: `${fmt(hBase3 * mult)} m (${mult}× higher because it is heavier)` }
        ],
        wantChoice: 'div',
        explain: `The Jumpee stores the same elastic energy E_total. Lifting ${mult}× the mass means it reaches 1/${mult} the height (${fmt(wantH3)} m).`
      }
      : {
        id: 'q_scale', skill: 'scale', type: 'calc',
        hBase: hBase3, mult,
        ask: `A Jumpee reaches ${fmt(hBase3)} m high. If you attach washers so its total mass becomes ${mult}× larger (same stored energy), calculate its new ideal peak height.`,
        formula: 'h<sub>new</sub> = h<sub>original</sub> ÷ mass multiplier',
        note: 'Same stored energy → same m · g · h',
        sym: 'h<sub>new</sub>', unit: 'm', want: wantH3, abs: 0.02, rel: 0.04, calc: true,
        needs: { op: true },
        explain: `Because E_total = m · g · h stays constant, ${mult}× the mass gives h_new = ${fmt(hBase3)} ÷ ${mult} = ${fmt(wantH3)} m.`
      };

    // Q4: Calculate PE_g = m × g × h (with g → kg conversion)
    const mG4 = pick([20, 25, 40, 50]);
    const h4 = pick([0.40, 0.50, 0.60, 0.80]);
    const wantPE4 = Number(((mG4 / 1000) * 10 * h4).toFixed(3));
    const q4 = {
      id: 'q_energy', skill: 'energy', type: 'calc',
      mG: mG4, h: h4,
      ask: `A ${mG4} g Jumpee with washers reaches a peak height of ${fmt(h4, 2)} m (g = 10 m/s²). Convert grams to kg first, then calculate its peak gravitational potential energy (PE<sub>g</sub>).`,
      formula: 'PE<sub>g</sub> = (m ÷ 1,000) × 10 × h',
      note: `Convert ${mG4} g → kg first, then multiply by 10 × ${fmt(h4, 2)} m`,
      sym: 'PE<sub>g</sub>', unit: 'J', want: wantPE4, abs: 0.005, rel: 0.04, calc: true,
      needs: { op: true },
      explain: `${mG4} g = ${fmt(mG4 / 1000, 3)} kg, so PE_g = ${fmt(mG4 / 1000, 3)} × 10 × ${fmt(h4, 2)} = ${fmt(wantPE4, 3)} J.`
    };

    // Q5: Real-world energy loss / why pop heights vary slightly
    const q5 = {
      id: 'q_loss', skill: 'loss', type: 'choice',
      ask: 'In lab, a team predicted a mystery Jumpee would reach 0.60 m, but it only reached 0.54 m. What best explains why real jumps fall slightly short of ideal?',
      options: [
        { id: 'destroy', label: 'Energy was destroyed halfway up the jump.' },
        { id: 'loss',    label: 'Some stored mechanical energy transferred into air drag, sound, and bending friction in the mesh.' },
        { id: 'gravity', label: 'Gravity stopped acting before the Jumpee reached its peak.' }
      ],
      wantChoice: 'loss',
      explain: 'Energy is never destroyed—some mechanical energy leaves through air resistance, sound, and internal friction in the mesh.'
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
